package com.tourbooking.application.user.impl;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.Duration;
import java.time.Instant;
import java.time.LocalDateTime;
import java.util.HexFormat;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;

import java.util.List;
import java.util.Locale;

import com.tourbooking.infrastructure.persistence.jpa.JpaRolePermissionRepository;
import com.tourbooking.presentation.user.dto.response.ChangeEmailResponse;

import com.tourbooking.shared.exception.InvalidPasswordException;
import com.tourbooking.shared.exception.PasswordConfirmationMismatchException;
import com.tourbooking.shared.exception.SamePasswordException;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import com.tourbooking.application.notification.NotificationService;
import com.tourbooking.application.role.RoleService;
import com.tourbooking.application.storage.FileStorageService;
import com.tourbooking.application.storage.ImageMimeDetector;
import com.tourbooking.application.storage.ObjectKeyFactory;
import com.tourbooking.application.user.UserService;
import com.tourbooking.domain.authentication.RefreshToken;
import com.tourbooking.domain.role.Role;
import com.tourbooking.domain.role.RoleType;
import com.tourbooking.domain.user.PasswordChangeCode;
import com.tourbooking.domain.user.User;
import com.tourbooking.domain.user.VerificationToken;
import com.tourbooking.infrastructure.persistence.jpa.JpaPasswordChangeCodeRepository;
import com.tourbooking.infrastructure.persistence.jpa.JpaRefreshTokenRepository;
import com.tourbooking.infrastructure.persistence.jpa.JpaUserRepository;
import com.tourbooking.infrastructure.persistence.jpa.JpaVerificationTokenRepository;
import com.tourbooking.infrastructure.security.CustomUserDetail;
import com.tourbooking.infrastructure.security.JwtUtil;
import com.tourbooking.presentation.auth.dto.request.LoginRequest;
import com.tourbooking.presentation.auth.dto.request.RegisterRequest;
import com.tourbooking.presentation.auth.dto.response.LoginResponse;
import com.tourbooking.presentation.auth.dto.response.RegisterResponse;
import com.tourbooking.presentation.auth.dto.response.UserSummaryResponse;
import com.tourbooking.presentation.user.dto.request.ChangeEmailRequest;
import com.tourbooking.presentation.user.dto.request.ChangePasswordRequest;
import com.tourbooking.presentation.user.dto.request.UpdateAccountRequest;
import com.tourbooking.presentation.user.dto.response.AccountInfoResponse;
import com.tourbooking.presentation.user.dto.response.PasswordCodeSentResponse;
import com.tourbooking.shared.exception.EmailAlreadyExistsException;
import com.tourbooking.shared.exception.BusinessConflictException;
import com.tourbooking.shared.exception.InvalidCurrentPasswordException;
import com.tourbooking.shared.exception.InvalidImageException;
import com.tourbooking.shared.exception.InvalidVerificationCodeException;
import com.tourbooking.shared.exception.ResourceNotFoundException;
import com.tourbooking.shared.exception.VerificationCodeTooSoonException;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Service
@RequiredArgsConstructor
@Slf4j
public class UserServiceImpl implements UserService {

    private static final long MAX_IMAGE_BYTES = 2L * 1024 * 1024;
    private static final Map<String, String> ALLOWED_IMAGE_EXTENSIONS = Map.of(
            "image/jpeg", "jpg",
            "image/png", "png");
    private static final int PASSWORD_CODE_EXPIRY_MINUTES = 10;
    private static final int PASSWORD_CODE_RESEND_SECONDS = 60;

    @Value("${spring.app.jwt.refresh-token-expiration:604800000}")
    private long refreshTokenExpirationMs;

    @Value("${app.client.verify-email-url:http://localhost:3000/verify-email}")
    private String verifyEmailBaseUrl;

    @Value("${app.client.reset-password-url:http://localhost:3000/reset-password}")
    private String resetPasswordBaseUrl;

    private final JpaUserRepository userRepository;
    private final JpaVerificationTokenRepository tokenRepository;
    private final JpaPasswordChangeCodeRepository passwordChangeCodeRepository;
    private final RoleService roleService;
    private final NotificationService notificationService;
    private final FileStorageService fileStorageService;
    private final PasswordEncoder passwordEncoder;
    private final JpaRefreshTokenRepository refreshTokenRepository;
    private final JwtUtil jwtUtil;
    private final JpaRolePermissionRepository rolePermissionRepository;
    private final AuthenticationManager authenticationManager;

    @Override
    @Transactional
    public RegisterResponse register(RegisterRequest request) {
        String email = request.email().trim().toLowerCase(java.util.Locale.ROOT);
        if (userRepository.existsByEmail(email)) {
            throw new EmailAlreadyExistsException();
        }
        Role customerRole = roleService.getCustomerRole();
        User user = User.register(request.fullName().trim(), email,
                passwordEncoder.encode(request.password()), customerRole);
        user.setPhone(trimToNull(request.phone()));
        try {
            User savedUser = userRepository.save(user);
            // Sinh token và gửi email xác thực
            VerificationToken token = VerificationToken.create(savedUser, 24);
            tokenRepository.save(token);
            String link = verifyEmailBaseUrl + "?token=" + token.getToken();
            notificationService.sendVerificationEmail(savedUser.getEmail(), savedUser.getFullName(), link);

            return RegisterResponse.from(savedUser);
        } catch (DataIntegrityViolationException exception) {
            throw new EmailAlreadyExistsException();
        }
    }

    @Override
    @Transactional(readOnly = true)
    public AccountInfoResponse getAccountInfo(Integer userId) {
        User user = findUserOrThrow(userId);
        return AccountInfoResponse.from(user);
    }

    @Override
    @Transactional(readOnly = true)
    public AccountInfoResponse getAccountInfo(String authenticationEmail) {
        String email = authenticationEmail.trim().toLowerCase(Locale.ROOT);

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy tài khoản đăng nhập"));

        return AccountInfoResponse.from(user);
    }

    @Override
    @Transactional
    public AccountInfoResponse updateAccount(Integer userId, UpdateAccountRequest request) {
        User user = findUserOrThrow(userId);
        String personalId = trimToNull(request.personalId());
        if (personalId != null && userRepository.existsByPersonalIdAndIdNot(personalId, userId)) {
            throw new BusinessConflictException("PERSONAL_ID_ALREADY_EXISTS", "Số CCCD / Hộ chiếu này đã được sử dụng");
        }
        user.updateProfile(request.fullName().trim(), trimToNull(request.phone()), request.dateOfBirth(),
                request.gender(), personalId, trimToNull(request.address()));
        return AccountInfoResponse.from(userRepository.save(user));
    }

    @Override
    @Transactional
    public AccountInfoResponse updatePicture(Integer userId, MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new InvalidImageException("Vui lòng chọn tệp");
        }
        if (file.getSize() > MAX_IMAGE_BYTES) {
            throw new InvalidImageException("Ảnh không được vượt quá 2MB");
        }

        byte[] content;
        try {
            content = file.getBytes();
        } catch (IOException e) {
            throw new InvalidImageException("Không thể đọc tệp đã tải lên");
        }

        String mimeType = ImageMimeDetector.detect(content);
        String extension = ALLOWED_IMAGE_EXTENSIONS.get(mimeType);
        if (extension == null) {
            throw new InvalidImageException("Chỉ chấp nhận ảnh JPG hoặc PNG");
        }

        User user = findUserOrThrow(userId);
        String previousUrl = user.getPicture();

        String key = ObjectKeyFactory.userAvatar(userId, extension);
        String uploadedUrl = fileStorageService.upload(key, content, mimeType);

        User saved;
        try {
            user.changePicture(uploadedUrl);
            saved = userRepository.save(user);
        } catch (RuntimeException e) {
            fileStorageService.deleteByUrl(uploadedUrl);
            throw e;
        }

        if (previousUrl != null) {
            try {
                fileStorageService.deleteByUrl(previousUrl);
            } catch (RuntimeException e) {
                log.warn("Could not delete previous profile picture at {}", previousUrl, e);
            }
        }

        return AccountInfoResponse.from(saved);
    }

    @Override
    @Transactional
    public ChangeEmailResponse changeEmail(String authenticatedEmail, ChangeEmailRequest request) {
        String currentEmail = authenticatedEmail.trim().toLowerCase(Locale.ROOT);

        User user = userRepository.findByEmail(currentEmail)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy tài khoản đăng nhập"));

        if (!passwordEncoder.matches(request.password(), user.getPasswordHash())) {
            throw new InvalidCurrentPasswordException();
        }

        String email = request.email().trim().toLowerCase(Locale.ROOT);

        if (!email.equals(user.getEmail()) && userRepository.existsByEmail(email)) {
            throw new EmailAlreadyExistsException();
        }

        user.changeEmail(email);

        try {
            userRepository.save(user);
        } catch (DataIntegrityViolationException exception) {
            throw new EmailAlreadyExistsException();
        }

        return ChangeEmailResponse.builder()
                .id(user.getId())
                .email(user.getEmail())
                .build();
    }

    @Override
    @Transactional
    public LoginResponse changeEmail(Integer userId, ChangeEmailRequest request) {
        User user = findUserOrThrow(userId);
        if (!passwordEncoder.matches(request.password(), user.getPasswordHash())) {
            throw new InvalidCurrentPasswordException();
        }
        String email = request.email().trim().toLowerCase(java.util.Locale.ROOT);
        if (!email.equals(user.getEmail()) && userRepository.existsByEmail(email)) {
            throw new EmailAlreadyExistsException();
        }
        user.changeEmail(email);
        try {
            userRepository.save(user);
        } catch (DataIntegrityViolationException exception) {
            throw new EmailAlreadyExistsException();
        }
        return issueSession(user);
    }

    @Override
    @Transactional
    public void changePassword(String authenticatedEmail, ChangePasswordRequest request) {
        String currentEmail = authenticatedEmail.trim().toLowerCase(Locale.ROOT);

        User user = userRepository.findByEmail(currentEmail)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy tài khoản đăng nhập"));

        if (!passwordEncoder.matches(request.currentPassword(), user.getPasswordHash())) {
            throw new InvalidCurrentPasswordException();
        }

        if (!request.newPassword().equals(request.confirmNewPassword())) {
            throw new PasswordConfirmationMismatchException();
        }

        if (passwordEncoder.matches(request.newPassword(), user.getPasswordHash())) {
            throw new SamePasswordException();
        }

        user.changePassword(passwordEncoder.encode(request.newPassword()));
        userRepository.save(user);

        refreshTokenRepository.findByUser_Id(user.getId()).ifPresent(token -> {
            token.revoke(LocalDateTime.now());
            refreshTokenRepository.save(token);
        });
    }

    @Override
    @Transactional
    public PasswordCodeSentResponse sendPasswordChangeCode(Integer userId) {
        User user = findUserOrThrow(userId);

        passwordChangeCodeRepository.findTopByUser_IdOrderByCreatedAtDesc(userId).ifPresent(latest -> {
            Instant earliestNextSend = latest.getCreatedAt().plusSeconds(PASSWORD_CODE_RESEND_SECONDS);
            if (Instant.now().isBefore(earliestNextSend)) {
                throw new VerificationCodeTooSoonException();
            }
        });

        passwordChangeCodeRepository.deleteByUser_Id(userId);

        String code = generateSixDigitCode();
        PasswordChangeCode entity = PasswordChangeCode.create(user, hashToken(code), PASSWORD_CODE_EXPIRY_MINUTES);
        passwordChangeCodeRepository.save(entity);

        notificationService.sendPasswordChangeCode(user.getEmail(), user.getFullName(), code,
                PASSWORD_CODE_EXPIRY_MINUTES);

        return new PasswordCodeSentResponse(PASSWORD_CODE_EXPIRY_MINUTES * 60, PASSWORD_CODE_RESEND_SECONDS);
    }

    @Override
    @Transactional
    public void changePassword(Integer userId, ChangePasswordRequest request) {
        User user = findUserOrThrow(userId);

        PasswordChangeCode code = passwordChangeCodeRepository.findTopByUser_IdOrderByCreatedAtDesc(userId)
                .filter(PasswordChangeCode::isUsable)
                .orElseThrow(InvalidVerificationCodeException::new);

        if (!hashToken(request.verificationCode()).equals(code.getCodeHash())) {
            code.registerFailedAttempt();
            passwordChangeCodeRepository.save(code);
            throw new InvalidVerificationCodeException();
        }

        if (!passwordEncoder.matches(request.currentPassword(), user.getPasswordHash())) {
            throw new InvalidCurrentPasswordException();
        }
        if (passwordEncoder.matches(request.newPassword(), user.getPasswordHash())) {
            throw new IllegalArgumentException("Mật khẩu mới phải khác mật khẩu hiện tại");
        }

        user.changePassword(passwordEncoder.encode(request.newPassword()));
        userRepository.save(user);

        code.markAsUsed();
        passwordChangeCodeRepository.save(code);

        refreshTokenRepository.findByUser_Id(userId).ifPresent(token -> {
            token.revoke(LocalDateTime.now());
            refreshTokenRepository.save(token);
        });
    }

    @Override
    @Transactional
    public void logout(String refreshToken) {
        refreshTokenRepository.findByRefreshToken(refreshToken).ifPresent(token -> {
            if (token.getRevokedAt() == null) {
                token.revoke(LocalDateTime.now());
                refreshTokenRepository.save(token);
            }
        });
    }

    @Override
    public LoginResponse login(LoginRequest request) {
        Authentication authentication = this.authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.getEmail(), request.getPassword()));
        CustomUserDetail userDetail = (CustomUserDetail) authentication.getPrincipal();
        RoleType role = RoleType.valueOf(userDetail.getRole());
        String accessToken = this.jwtUtil.createAccessToken(userDetail.getEmail(), role);
        String refreshToken = this.jwtUtil.createRefreshToken(userDetail.getEmail(), role);

        User user = userRepository.findByEmail(userDetail.getEmail())
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy người dùng"));

        LocalDateTime now = LocalDateTime.now();
        LocalDateTime expiresAt = now.plus(Duration.ofMillis(refreshTokenExpirationMs));
        Integer userId = userDetail.getId();
        RefreshToken tokenEntity = refreshTokenRepository.findByUser_Id(userId)
                .orElseGet(RefreshToken::new);
        tokenEntity.setUser(user);
        tokenEntity.setRefreshToken(refreshToken);
        tokenEntity.setExpiresAt(expiresAt);
        tokenEntity.setRevokedAt(null);
        if (tokenEntity.getCreatedAt() == null) {
            tokenEntity.setCreatedAt(LocalDateTime.now());
        }

        refreshTokenRepository.save(tokenEntity);

        UserSummaryResponse response = UserSummaryResponse.builder()
            .id(userDetail.getId())
            .email(userDetail.getEmail())
            .fullName(userDetail.getFullName())
            .picture(user.getPicture())
            .role(RoleType.valueOf(userDetail.getRole()))
            .permissions(permissionNames(user.getRole()))
            .build();
        return LoginResponse.builder()
                .accessToken(accessToken)
                .refreshToken(refreshToken)
                .user(response)
                .build();
    }

    @Override
    public void forgotPassword(String email) {
        Optional<User> userOptional = userRepository.findByEmail(email);

        /*
         * Do not reveal whether the email exists.
         */
        if (userOptional.isEmpty()) {
            return;
        }

        User user = userOptional.get();

        /*
         * Generate a random reset token.
         */
        String rawToken = UUID.randomUUID().toString();

        /*
         * Store only the hashed token in the database.
         */
        String hashedToken = hashToken(rawToken);

        LocalDateTime now = LocalDateTime.now();
        LocalDateTime expiresAt = now.plusMinutes(15);

        Optional<RefreshToken> refreshTokenOptional = refreshTokenRepository.findByUser_Id(user.getId());

        RefreshToken refreshToken;

        if (refreshTokenOptional.isPresent()) {
            refreshToken = refreshTokenOptional.get();
        } else {
            refreshToken = new RefreshToken();
            refreshToken.setUser(user);
            refreshToken.setCreatedAt(now);
        }

        refreshToken.setRefreshToken(hashedToken);
        refreshToken.setExpiresAt(expiresAt);
        refreshToken.setRevokedAt(expiresAt);

        refreshTokenRepository.save(refreshToken);

    }

    @Override
    @Transactional
    public void resetPassword(String token, String newPassword) {
        String hashedToken = hashToken(token);

        Optional<RefreshToken> refreshTokenOptional = refreshTokenRepository.findByRefreshToken(hashedToken);

        if (refreshTokenOptional.isEmpty()) {
            throw new IllegalArgumentException("Liên kết đặt lại mật khẩu không hợp lệ hoặc đã hết hạn");
        }

        RefreshToken refreshToken = refreshTokenOptional.get();

        if (refreshToken.getExpiresAt().isBefore(LocalDateTime.now())) {
            throw new IllegalArgumentException("Liên kết đặt lại mật khẩu không hợp lệ hoặc đã hết hạn");
        }

        Optional<User> userOptional = userRepository.findById(refreshToken.getUserId());

        if (userOptional.isEmpty()) {
            throw new IllegalArgumentException("Không tìm thấy người dùng");
        }

        User user = userOptional.get();
        String hashedPassword = passwordEncoder.encode(newPassword);
        user.setPasswordHash(hashedPassword);
        userRepository.save(user);

        LocalDateTime now = LocalDateTime.now();
        refreshToken.setExpiresAt(now);
        refreshToken.setRevokedAt(now);

        refreshTokenRepository.save(refreshToken);
    }

    private User findUserOrThrow(Integer userId) {
        return userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy tài khoản đăng nhập"));
    }

    private List<String> permissionNames(Role role) {
        if (role == null || role.getId() == null) {
            return List.of();
        }

        return rolePermissionRepository.findAllByRole_Id(role.getId()).stream()
                .map(rolePermission -> rolePermission.getPermission().getName())
                .distinct()
                .toList();
    }

    /** Issues a fresh access/refresh token pair for the user and upserts their single refresh-token row. */
    private LoginResponse issueSession(User user) {
        RoleType role = user.getRole().getName();
        String accessToken = jwtUtil.createAccessToken(user.getEmail(), role);
        String refreshToken = jwtUtil.createRefreshToken(user.getEmail(), role);

        LocalDateTime now = LocalDateTime.now();
        LocalDateTime expiresAt = now.plus(Duration.ofMillis(refreshTokenExpirationMs));
        RefreshToken tokenEntity = refreshTokenRepository.findByUser_Id(user.getId())
                .orElseGet(RefreshToken::new);
        tokenEntity.setUser(user);
        tokenEntity.setRefreshToken(refreshToken);
        tokenEntity.setExpiresAt(expiresAt);
        tokenEntity.setRevokedAt(null);
        if (tokenEntity.getCreatedAt() == null) {
            tokenEntity.setCreatedAt(now);
        }
        refreshTokenRepository.save(tokenEntity);

        UserSummaryResponse summary = UserSummaryResponse.builder()
            .id(user.getId())
            .email(user.getEmail())
            .fullName(user.getFullName())
            .picture(user.getPicture())
            .role(role)
            .permissions(permissionNames(user.getRole()))
            .build();

        return LoginResponse.builder()
                .accessToken(accessToken)
                .refreshToken(refreshToken)
                .user(summary)
                .build();
    }

    private String generateSixDigitCode() {
        int number = new SecureRandom().nextInt(1_000_000);
        return "%06d".formatted(number);
    }

    private String hashToken(String token) {
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            byte[] hash = digest.digest(token.getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(hash);
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException("SHA-256 algorithm is not available", e);
        }
    }

    private String trimToNull(String value) {
        if (value == null) {
            return null;
        }
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }

    @Override
    @Transactional
    public LoginResponse verifyEmail(String token) {
        VerificationToken verificationToken = tokenRepository.findByToken(token)
                .orElseThrow(() -> new IllegalArgumentException("Token xác thực không hợp lệ."));
        if (verificationToken.isUsed()) {
            throw new IllegalStateException("Token xác thực này đã được sử dụng.");
        }
        if (verificationToken.isExpired()) {
            throw new IllegalStateException("Token xác thực đã hết hạn.");
        }
        User user = verificationToken.getUser();
        user.activate();
        userRepository.save(user);
        verificationToken.markAsUsed();
        tokenRepository.save(verificationToken);

        return issueSession(user);
    }

    @Override
    @Transactional
    public void resendVerificationEmail(String email) {
        String normalizedEmail = email.trim().toLowerCase(java.util.Locale.ROOT);
        User user = userRepository.findByEmail(normalizedEmail)
                .orElseThrow(
                        () -> new ResourceNotFoundException("Không tìm thấy người dùng với email: " + normalizedEmail));

        if (user.isActive()) {
            throw new IllegalStateException("Tài khoản này đã được kích hoạt trước đó.");
        }

        tokenRepository.deleteByUserId(user.getId());

        VerificationToken token = VerificationToken.create(user, 24);
        tokenRepository.save(token);

        String link = verifyEmailBaseUrl + "?token=" + token.getToken();
        notificationService.sendVerificationEmail(user.getEmail(), user.getFullName(), link);
    }

    @Override
    @Transactional
    public LoginResponse refreshToken(String refreshToken) {
        if (refreshToken == null || !jwtUtil.isRefreshToken(refreshToken)) {
            throw new IllegalArgumentException("Refresh token không hợp lệ.");
        }

        String username;
        try {
            username = jwtUtil.extractUsername(refreshToken);
        } catch (Exception e) {
            throw new IllegalArgumentException("Refresh token không hợp lệ hoặc đã hết hạn.");
        }

        User user = userRepository.findByEmail(username)
                .orElseThrow(() -> new ResourceNotFoundException("Người dùng không tồn tại"));

        if (!user.isActive()) {
            throw new IllegalStateException("Tài khoản chưa được kích hoạt hoặc đã bị khóa.");
        }

        RefreshToken tokenEntity = refreshTokenRepository.findByUser_Id(user.getId())
                .orElseThrow(() -> new IllegalArgumentException("Phiên đăng nhập không tồn tại hoặc đã hết hạn."));

        if (tokenEntity.getRevokedAt() != null || tokenEntity.getExpiresAt().isBefore(LocalDateTime.now())) {
            throw new IllegalArgumentException("Phiên đăng nhập đã hết hạn, vui lòng đăng nhập lại.");
        }

        return issueSession(user);
    }
}
