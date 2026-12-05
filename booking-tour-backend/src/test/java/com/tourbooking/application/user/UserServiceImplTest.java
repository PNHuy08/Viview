package com.tourbooking.application.user;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.time.LocalDateTime;
import java.util.HexFormat;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyInt;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.crypto.password.PasswordEncoder;

import com.tourbooking.application.notification.NotificationService;
import com.tourbooking.application.role.RoleService;
import com.tourbooking.application.storage.FileStorageService;
import com.tourbooking.application.user.impl.UserServiceImpl;
import com.tourbooking.domain.authentication.RefreshToken;
import com.tourbooking.domain.permission.Permission;
import com.tourbooking.domain.permission.RolePermission;
import com.tourbooking.domain.role.Role;
import com.tourbooking.domain.role.RoleType;
import com.tourbooking.domain.user.PasswordChangeCode;
import com.tourbooking.domain.user.User;
import com.tourbooking.domain.user.VerificationToken;
import com.tourbooking.infrastructure.persistence.jpa.JpaPasswordChangeCodeRepository;
import com.tourbooking.infrastructure.persistence.jpa.JpaRefreshTokenRepository;
import com.tourbooking.infrastructure.persistence.jpa.JpaRolePermissionRepository;
import com.tourbooking.infrastructure.persistence.jpa.JpaUserRepository;
import com.tourbooking.infrastructure.persistence.jpa.JpaVerificationTokenRepository;
import com.tourbooking.infrastructure.security.JwtUtil;
import com.tourbooking.presentation.auth.dto.request.LoginRequest;
import com.tourbooking.presentation.auth.dto.request.RegisterRequest;
import com.tourbooking.presentation.auth.dto.response.LoginResponse;
import com.tourbooking.presentation.auth.dto.response.RegisterResponse;
import com.tourbooking.presentation.user.dto.request.ChangeEmailRequest;
import com.tourbooking.presentation.user.dto.request.ChangePasswordRequest;
import com.tourbooking.presentation.user.dto.request.UpdateAccountRequest;
import com.tourbooking.presentation.user.dto.response.AccountInfoResponse;
import com.tourbooking.presentation.user.dto.response.ChangeEmailResponse;
import com.tourbooking.presentation.user.dto.response.PasswordCodeSentResponse;
import com.tourbooking.shared.exception.BusinessConflictException;
import com.tourbooking.shared.exception.EmailAlreadyExistsException;
import com.tourbooking.shared.exception.FileStorageException;
import com.tourbooking.shared.exception.InvalidCurrentPasswordException;
import com.tourbooking.shared.exception.InvalidImageException;
import com.tourbooking.shared.exception.InvalidVerificationCodeException;
import com.tourbooking.shared.exception.ResourceNotFoundException;
import com.tourbooking.shared.exception.SamePasswordException;
import com.tourbooking.shared.exception.VerificationCodeTooSoonException;
import com.tourbooking.shared.exception.PasswordConfirmationMismatchException;

@ExtendWith(MockitoExtension.class)
class UserServiceImplTest {

    private static final byte[] JPEG_BYTES = {
            (byte) 0xFF,
            (byte) 0xD8,
            (byte) 0xFF,
            (byte) 0xE0,
            0,
            0,
            0,
            0
    };

    private static final byte[] PNG_BYTES = {
            (byte) 0x89,
            'P',
            'N',
            'G',
            0x0D,
            0x0A,
            0x1A,
            0x0A
    };

    @Mock
    JpaUserRepository userRepository;

    @Mock
    JpaVerificationTokenRepository tokenRepository;

    @Mock
    JpaPasswordChangeCodeRepository passwordChangeCodeRepository;

    @Mock
    RoleService roleService;

    @Mock
    NotificationService notificationService;

    @Mock
    FileStorageService fileStorageService;

    @Mock
    PasswordEncoder passwordEncoder;

    @Mock
    JpaRefreshTokenRepository refreshTokenRepository;

    @Mock
    JwtUtil jwtUtil;

    @Mock
    JpaRolePermissionRepository rolePermissionRepository;

    @Mock
    AuthenticationManager authenticationManager;

    private UserService service;

    @BeforeEach
    void setUp() {
        service = new UserServiceImpl(
                userRepository,
                tokenRepository,
                passwordChangeCodeRepository,
                roleService,
                notificationService,
                fileStorageService,
                passwordEncoder,
                refreshTokenRepository,
                jwtUtil,
                rolePermissionRepository,
                authenticationManager
        );
    }

    private static String sha256(String value) {
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            byte[] hash = digest.digest(value.getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(hash);
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException(e);
        }
    }

    private RolePermission rolePermission(Role role, String name) {
        return new RolePermission(
                role,
                new Permission(1, name, name)
        );
    }

    // -------------------------------------------------------------------------
    // Register
    // -------------------------------------------------------------------------

    @Test
    void registersCustomerWithHashedPassword() {
        Role customer = new Role(RoleType.CUSTOMER);

        when(userRepository.existsByEmail("john@example.com")).thenReturn(false);
        when(roleService.getCustomerRole()).thenReturn(customer);
        when(passwordEncoder.encode("Password123")).thenReturn("hashed-pwd");
        when(userRepository.save(any(User.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        RegisterResponse response = service.register(
                new RegisterRequest(
                        "John Doe",
                        " JOHN@EXAMPLE.COM ",
                        "Password123",
                        null
                )
        );

        ArgumentCaptor<User> captor = ArgumentCaptor.forClass(User.class);
        verify(userRepository).save(captor.capture());

        User saved = captor.getValue();

        assertEquals("john@example.com", saved.getEmail());
        assertEquals("John Doe", saved.getFullName());
        assertEquals("hashed-pwd", saved.getPasswordHash());
        assertEquals(RoleType.CUSTOMER, response.role());
        assertEquals("John Doe", response.fullName());
        assertFalse(saved.isActive());

        verify(passwordEncoder).encode("Password123");
        verify(tokenRepository).save(any(VerificationToken.class));
        verify(notificationService).sendVerificationEmail(
                eq("john@example.com"),
                eq("John Doe"),
                anyString()
        );
    }

    @Test
    void registersCustomerWithPhone() {
        Role customer = new Role(RoleType.CUSTOMER);

        when(userRepository.existsByEmail("john@example.com")).thenReturn(false);
        when(roleService.getCustomerRole()).thenReturn(customer);
        when(passwordEncoder.encode("Password123")).thenReturn("hashed-pwd");
        when(userRepository.save(any(User.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        service.register(
                new RegisterRequest(
                        "John Doe",
                        "john@example.com",
                        "Password123",
                        " 0912345678 "
                )
        );

        ArgumentCaptor<User> captor = ArgumentCaptor.forClass(User.class);
        verify(userRepository).save(captor.capture());

        User saved = captor.getValue();
        assertEquals("0912345678", saved.getPhone());
    }

    @Test
    void rejectsDuplicateEmail() {
        when(userRepository.existsByEmail("john@example.com")).thenReturn(true);

        assertThrows(
                EmailAlreadyExistsException.class,
                () -> service.register(
                        new RegisterRequest(
                                "John Doe",
                                "john@example.com",
                                "Password123",
                                null
                        )
                )
        );
    }

    // -------------------------------------------------------------------------
    // Account information
    // -------------------------------------------------------------------------

    @Test
    void getAccountInfoByIdReturnsAuthenticatedUser() {
        User user = User.register(
                "John Doe",
                "john@example.com",
                "password-hash",
                new Role(RoleType.CUSTOMER)
        );
        user.setId(1);
        user.activate();

        when(userRepository.findById(1)).thenReturn(Optional.of(user));

        AccountInfoResponse response = service.getAccountInfo(1);

        assertEquals(1, response.id());
        assertEquals("John Doe", response.fullName());
        assertEquals("john@example.com", response.email());
        assertEquals(RoleType.CUSTOMER, response.role());
        assertTrue(response.verified());
    }

    @Test
    void getAccountInfoByEmailNormalizesEmail() {
        User user = User.register(
                "Jane Doe",
                "jane@example.com",
                "password-hash",
                new Role(RoleType.CUSTOMER)
        );
        user.setId(1);

        when(userRepository.findByEmail("jane@example.com"))
                .thenReturn(Optional.of(user));

        AccountInfoResponse response =
                service.getAccountInfo(" JANE@EXAMPLE.COM ");

        assertEquals("Jane Doe", response.fullName());
        assertEquals("jane@example.com", response.email());
        assertEquals(RoleType.CUSTOMER, response.role());

        verify(userRepository).findByEmail("jane@example.com");
    }

    @Test
    void getAccountInfoByIdThrowsWhenUserNotFound() {
        when(userRepository.findById(99)).thenReturn(Optional.empty());

        assertThrows(
                ResourceNotFoundException.class,
                () -> service.getAccountInfo(99)
        );
    }

    @Test
    void getAccountInfoByEmailThrowsWhenUserNotFound() {
        when(userRepository.findByEmail("notfound@example.com"))
                .thenReturn(Optional.empty());

        assertThrows(
                ResourceNotFoundException.class,
                () -> service.getAccountInfo("notfound@example.com")
        );
    }

    // -------------------------------------------------------------------------
    // Update account
    // -------------------------------------------------------------------------

    @Test
    void updatesAccountInformationWithoutChangingEmailOrRole() {
        User user = User.register(
                "John Doe",
                "john@example.com",
                "password-hash",
                new Role(RoleType.CUSTOMER)
        );
        user.setId(1);
        user.activate();

        when(userRepository.findById(1)).thenReturn(Optional.of(user));
        when(userRepository.existsByPersonalIdAndIdNot("079095012345", 1))
                .thenReturn(false);
        when(userRepository.save(any(User.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        UpdateAccountRequest request = new UpdateAccountRequest(
                " Jane Doe ",
                " 0123456789 ",
                null,
                null,
                "079095012345",
                " New address "
        );

        AccountInfoResponse response =
                service.updateAccount(1, request);

        assertEquals("Jane Doe", response.fullName());
        assertEquals("john@example.com", response.email());
        assertEquals("0123456789", response.phone());
        assertEquals("079095012345", response.personalId());
        assertEquals("New address", response.address());
        assertEquals(RoleType.CUSTOMER, response.role());
        assertTrue(response.verified());

        assertEquals("password-hash", user.getPasswordHash());
    }

    @Test
    void rejectsDuplicatePersonalIdWhenUpdatingAccount() {
        User user = User.register(
                "John Doe",
                "john@example.com",
                "password-hash",
                new Role(RoleType.CUSTOMER)
        );
        user.setId(1);

        when(userRepository.findById(1)).thenReturn(Optional.of(user));
        when(userRepository.existsByPersonalIdAndIdNot(
                "079095012345",
                1
        )).thenReturn(true);

        BusinessConflictException exception =
                assertThrows(
                        BusinessConflictException.class,
                        () -> service.updateAccount(
                                1,
                                new UpdateAccountRequest(
                                        "John Doe",
                                        "0123456789",
                                        null,
                                        null,
                                        "079095012345",
                                        null
                                )
                        )
                );

        assertEquals(
                "PERSONAL_ID_ALREADY_EXISTS",
                exception.getCode()
        );

        verify(userRepository, never()).save(any(User.class));
    }

    @Test
    void updateAccountThrowsWhenUserNotFound() {
        when(userRepository.findById(99))
                .thenReturn(Optional.empty());

        assertThrows(
                ResourceNotFoundException.class,
                () -> service.updateAccount(
                        99,
                        new UpdateAccountRequest(
                                "Jane Doe",
                                "0123456789",
                                null,
                                null,
                                null,
                                null
                        )
                )
        );
    }

    // -------------------------------------------------------------------------
    // Profile picture
    // -------------------------------------------------------------------------

    @Test
    void updatesPictureAndDeletesPreviousPicture() {
        User user = User.register(
                "John Doe",
                "john@example.com",
                "password-hash",
                new Role(RoleType.CUSTOMER)
        );
        user.setId(1);
        user.changePicture("https://cdn.example/old.jpg");

        when(userRepository.findById(1)).thenReturn(Optional.of(user));
        when(fileStorageService.upload(
                anyString(),
                any(byte[].class),
                eq("image/jpeg")
        )).thenReturn("https://cdn.example/new.jpg");
        when(userRepository.save(any(User.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        MockMultipartFile file = new MockMultipartFile(
                "file",
                "avatar.jpg",
                "image/jpeg",
                JPEG_BYTES
        );

        AccountInfoResponse response =
                service.updatePicture(1, file);

        assertEquals(
                "https://cdn.example/new.jpg",
                response.picture()
        );

        verify(fileStorageService)
                .deleteByUrl("https://cdn.example/old.jpg");
    }

    @Test
    void acceptsPngUploads() {
        User user = User.register(
                "John Doe",
                "john@example.com",
                "password-hash",
                new Role(RoleType.CUSTOMER)
        );
        user.setId(1);

        when(userRepository.findById(1)).thenReturn(Optional.of(user));
        when(fileStorageService.upload(
                anyString(),
                any(byte[].class),
                eq("image/png")
        )).thenReturn("https://cdn.example/new.png");
        when(userRepository.save(any(User.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        MockMultipartFile file = new MockMultipartFile(
                "file",
                "avatar.png",
                "image/png",
                PNG_BYTES
        );

        AccountInfoResponse response =
                service.updatePicture(1, file);

        assertEquals(
                "https://cdn.example/new.png",
                response.picture()
        );

        verify(fileStorageService, never())
                .deleteByUrl(anyString());
    }

    @Test
    void rejectsFileWhoseRealContentIsNotAnImage() {
        MockMultipartFile file = new MockMultipartFile(
                "file",
                "notes.jpg",
                "image/jpeg",
                "just plain text".getBytes(StandardCharsets.UTF_8)
        );

        assertThrows(
                InvalidImageException.class,
                () -> service.updatePicture(1, file)
        );

        verify(fileStorageService, never())
                .upload(anyString(), any(byte[].class), anyString());
    }

    @Test
    void rejectsRenamedFileClaimingToBeAnImage() {
        MockMultipartFile file = new MockMultipartFile(
                "file",
                "avatar.png",
                "image/png",
                "not actually a png".getBytes(StandardCharsets.UTF_8)
        );

        assertThrows(
                InvalidImageException.class,
                () -> service.updatePicture(1, file)
        );

        verify(userRepository, never()).findById(anyInt());
        verify(fileStorageService, never())
                .upload(anyString(), any(byte[].class), anyString());
    }

    @Test
    void rejectsOversizedImage() {
        byte[] tooLarge = new byte[3 * 1024 * 1024];

        MockMultipartFile file = new MockMultipartFile(
                "file",
                "avatar.jpg",
                "image/jpeg",
                tooLarge
        );

        assertThrows(
                InvalidImageException.class,
                () -> service.updatePicture(1, file)
        );

        verify(fileStorageService, never())
                .upload(anyString(), any(byte[].class), anyString());
    }

    @Test
    void rejectsMissingImageFile() {
        assertThrows(
                InvalidImageException.class,
                () -> service.updatePicture(1, null)
        );

        verify(userRepository, never()).findById(anyInt());
        verify(fileStorageService, never())
                .upload(anyString(), any(byte[].class), anyString());
    }

    @Test
    void leavesUserUnchangedWhenStorageUploadFails() {
        User user = User.register(
                "John Doe",
                "john@example.com",
                "password-hash",
                new Role(RoleType.CUSTOMER)
        );
        user.setId(1);

        when(userRepository.findById(1)).thenReturn(Optional.of(user));
        when(fileStorageService.upload(
                anyString(),
                any(byte[].class),
                eq("image/jpeg")
        )).thenThrow(new FileStorageException("R2 is down"));

        MockMultipartFile file = new MockMultipartFile(
                "file",
                "avatar.jpg",
                "image/jpeg",
                JPEG_BYTES
        );

        assertThrows(
                FileStorageException.class,
                () -> service.updatePicture(1, file)
        );

        verify(userRepository, never()).save(any(User.class));
    }

    // -------------------------------------------------------------------------
    // Change email
    // -------------------------------------------------------------------------

    @Test
    void changeEmailRejectsWrongPassword() {
        User user = User.register(
                "John Doe",
                "john@example.com",
                "password-hash",
                new Role(RoleType.CUSTOMER)
        );
        user.setId(1);

        when(userRepository.findById(1))
                .thenReturn(Optional.of(user));
        when(passwordEncoder.matches(
                "wrong",
                "password-hash"
        )).thenReturn(false);

        assertThrows(
                InvalidCurrentPasswordException.class,
                () -> service.changeEmail(
                        1,
                        new ChangeEmailRequest(
                                "new@example.com",
                                "wrong"
                        )
                )
        );

        verify(userRepository, never()).save(any(User.class));
    }

    @Test
    void changeEmailRejectsAlreadyTakenEmail() {
        User user = User.register(
                "John Doe",
                "john@example.com",
                "password-hash",
                new Role(RoleType.CUSTOMER)
        );
        user.setId(1);

        when(userRepository.findById(1))
                .thenReturn(Optional.of(user));
        when(passwordEncoder.matches(
                "correct",
                "password-hash"
        )).thenReturn(true);
        when(userRepository.existsByEmail("taken@example.com"))
                .thenReturn(true);

        assertThrows(
                EmailAlreadyExistsException.class,
                () -> service.changeEmail(
                        1,
                        new ChangeEmailRequest(
                                "taken@example.com",
                                "correct"
                        )
                )
        );

        verify(userRepository, never()).save(any(User.class));
    }

    @Test
    void changeEmailIssuesNewSessionOnSuccess() {
        User user = User.register(
                "John Doe",
                "john@example.com",
                "password-hash",
                new Role(RoleType.CUSTOMER)
        );
        user.setId(1);

        when(userRepository.findById(1))
                .thenReturn(Optional.of(user));
        when(passwordEncoder.matches(
                "correct",
                "password-hash"
        )).thenReturn(true);
        when(userRepository.existsByEmail("new@example.com"))
                .thenReturn(false);
        when(userRepository.save(any(User.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));
        when(refreshTokenRepository.findByUser_Id(1))
                .thenReturn(Optional.empty());
        when(jwtUtil.createAccessToken(
                eq("new@example.com"),
                eq(RoleType.CUSTOMER)
        )).thenReturn("access-token");
        when(jwtUtil.createRefreshToken(
                eq("new@example.com"),
                eq(RoleType.CUSTOMER)
        )).thenReturn("refresh-token");

        LoginResponse response =
                service.changeEmail(
                        1,
                        new ChangeEmailRequest(
                                "NEW@EXAMPLE.COM",
                                "correct"
                        )
                );

        assertEquals("new@example.com", user.getEmail());
        assertEquals("access-token", response.getAccessToken());
        assertEquals("refresh-token", response.getRefreshToken());
        assertEquals(
                "new@example.com",
                response.getUser().getEmail()
        );

        verify(refreshTokenRepository)
                .save(any(RefreshToken.class));
    }

    @Test
    void changeEmailByEmailUsesNormalizedEmailAndReturnsResponse() {
        User user = User.register(
                "John Doe",
                "john@example.com",
                "password-hash",
                new Role(RoleType.CUSTOMER)
        );
        user.setId(1);

        when(userRepository.findByEmail("john@example.com"))
                .thenReturn(Optional.of(user));
        when(passwordEncoder.matches(
                "Password123",
                "password-hash"
        )).thenReturn(true);
        when(userRepository.existsByEmail("new@example.com"))
                .thenReturn(false);
        when(userRepository.save(any(User.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        ChangeEmailResponse response =
                service.changeEmail(
                        " JOHN@EXAMPLE.COM ",
                        new ChangeEmailRequest(
                                " NEW@EXAMPLE.COM ",
                                "Password123"
                        )
                );

        assertEquals(1, response.getId());
        assertEquals("new@example.com", response.getEmail());
        assertEquals("new@example.com", user.getEmail());

        verify(userRepository)
                .save(user);
    }

    @Test
    void changeEmailByEmailRejectsWrongPassword() {
        User user = User.register(
                "John Doe",
                "john@example.com",
                "password-hash",
                new Role(RoleType.CUSTOMER)
        );

        when(userRepository.findByEmail("john@example.com"))
                .thenReturn(Optional.of(user));
        when(passwordEncoder.matches(
                "wrong",
                "password-hash"
        )).thenReturn(false);

        assertThrows(
                InvalidCurrentPasswordException.class,
                () -> service.changeEmail(
                        " JOHN@EXAMPLE.COM ",
                        new ChangeEmailRequest(
                                "new@example.com",
                                "wrong"
                        )
                )
        );

        verify(userRepository, never())
                .save(any(User.class));
    }

    // -------------------------------------------------------------------------
    // Legacy password change by authenticated email
    // -------------------------------------------------------------------------

    @Test
    void changesPasswordWithCorrectCurrentPassword() {
        User user = User.register(
                "John Doe",
                "john@example.com",
                "current-password-hash",
                new Role(RoleType.CUSTOMER)
        );
        user.setId(1);
        user.activate();

        when(userRepository.findByEmail("john@example.com"))
                .thenReturn(Optional.of(user));
        when(passwordEncoder.matches(
                "Password123",
                "current-password-hash"
        )).thenReturn(true);
        when(passwordEncoder.matches(
                "NewPassword123",
                "current-password-hash"
        )).thenReturn(false);
        when(passwordEncoder.encode("NewPassword123"))
                .thenReturn("new-password-hash");
        when(userRepository.save(any(User.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));
        when(refreshTokenRepository.findByUser_Id(1))
                .thenReturn(Optional.empty());

        service.changePassword(
                " JOHN@EXAMPLE.COM ",
                new ChangePasswordRequest(
                        "000000",
                        "Password123",
                        "NewPassword123",
                        "NewPassword123"
                )
        );

        assertEquals(
                "new-password-hash",
                user.getPasswordHash()
        );

        verify(userRepository).save(user);
    }

    @Test
    void rejectsIncorrectCurrentPasswordForLegacyPasswordChange() {
        User user = User.register(
                "John Doe",
                "john@example.com",
                "current-password-hash",
                new Role(RoleType.CUSTOMER)
        );

        when(userRepository.findByEmail("john@example.com"))
                .thenReturn(Optional.of(user));
        when(passwordEncoder.matches(
                "WrongPassword123",
                "current-password-hash"
        )).thenReturn(false);

        assertThrows(
                InvalidCurrentPasswordException.class,
                () -> service.changePassword(
                        "john@example.com",
                        new ChangePasswordRequest(
                                "000000",
                                "WrongPassword123",
                                "NewPassword123",
                                "NewPassword123"
                        )
                )
        );

        verify(userRepository, never())
                .save(any(User.class));
    }

    @Test
    void rejectsPasswordConfirmationMismatchForLegacyPasswordChange() {
        User user = User.register(
                "John Doe",
                "john@example.com",
                "current-password-hash",
                new Role(RoleType.CUSTOMER)
        );

        when(userRepository.findByEmail("john@example.com"))
                .thenReturn(Optional.of(user));
        when(passwordEncoder.matches(
                "Password123",
                "current-password-hash"
        )).thenReturn(true);

        assertThrows(
                PasswordConfirmationMismatchException.class,
                () -> service.changePassword(
                        "john@example.com",
                        new ChangePasswordRequest(
                                "000000",
                                "Password123",
                                "NewPassword123",
                                "DifferentPassword123"
                        )
                )
        );

        verify(userRepository, never())
                .save(any(User.class));
    }

    @Test
    void rejectsSamePasswordForLegacyPasswordChange() {
        User user = User.register(
                "John Doe",
                "john@example.com",
                "current-password-hash",
                new Role(RoleType.CUSTOMER)
        );

        when(userRepository.findByEmail("john@example.com"))
                .thenReturn(Optional.of(user));
        when(passwordEncoder.matches(
                "Password123",
                "current-password-hash"
        )).thenReturn(true);

        when(passwordEncoder.matches(
                "Password123",
                "current-password-hash"
        )).thenReturn(true);

        assertThrows(
                SamePasswordException.class,
                () -> service.changePassword(
                        "john@example.com",
                        new ChangePasswordRequest(
                                "000000",
                                "Password123",
                                "Password123",
                                "Password123"
                        )
                )
        );

        verify(userRepository, never())
                .save(any(User.class));
    }

    // -------------------------------------------------------------------------
    // Password change verification code
    // -------------------------------------------------------------------------

    @Test
    void sendPasswordChangeCodeEmailsCodeAndStoresOnlyItsHash() {
        User user = User.register(
                "John Doe",
                "john@example.com",
                "password-hash",
                new Role(RoleType.CUSTOMER)
        );
        user.setId(1);

        when(userRepository.findById(1))
                .thenReturn(Optional.of(user));
        when(passwordChangeCodeRepository
                .findTopByUser_IdOrderByCreatedAtDesc(1))
                .thenReturn(Optional.empty());

        PasswordCodeSentResponse response =
                service.sendPasswordChangeCode(1);

        assertEquals(600, response.expiresInSeconds());
        assertEquals(60, response.resendAfterSeconds());

        ArgumentCaptor<String> codeCaptor =
                ArgumentCaptor.forClass(String.class);

        verify(notificationService).sendPasswordChangeCode(
                eq("john@example.com"),
                eq("John Doe"),
                codeCaptor.capture(),
                eq(10)
        );

        String rawCode = codeCaptor.getValue();

        assertTrue(rawCode.matches("\\d{6}"));

        ArgumentCaptor<PasswordChangeCode> entityCaptor =
                ArgumentCaptor.forClass(PasswordChangeCode.class);

        verify(passwordChangeCodeRepository)
                .save(entityCaptor.capture());

        PasswordChangeCode savedCode =
                entityCaptor.getValue();

        assertEquals(
                sha256(rawCode),
                savedCode.getCodeHash()
        );

        verify(passwordChangeCodeRepository)
                .deleteByUser_Id(1);
    }

    @Test
    void sendPasswordChangeCodeRejectsResendWithinCooldown() {
        User user = User.register(
                "John Doe",
                "john@example.com",
                "password-hash",
                new Role(RoleType.CUSTOMER)
        );
        user.setId(1);

        PasswordChangeCode recentCode =
                PasswordChangeCode.create(
                        user,
                        sha256("111111"),
                        10
                );

        when(userRepository.findById(1))
                .thenReturn(Optional.of(user));
        when(passwordChangeCodeRepository
                .findTopByUser_IdOrderByCreatedAtDesc(1))
                .thenReturn(Optional.of(recentCode));

        assertThrows(
                VerificationCodeTooSoonException.class,
                () -> service.sendPasswordChangeCode(1)
        );

        verify(passwordChangeCodeRepository, never())
                .deleteByUser_Id(anyInt());

        verify(notificationService, never())
                .sendPasswordChangeCode(
                        anyString(),
                        anyString(),
                        anyString(),
                        anyInt()
                );
    }

    // -------------------------------------------------------------------------
    // Password change with verification code
    // -------------------------------------------------------------------------

    @Test
    void changePasswordRejectsWrongVerificationCodeAndCountsAttempt() {
        User user = User.register(
                "John Doe",
                "john@example.com",
                "old-hash",
                new Role(RoleType.CUSTOMER)
        );
        user.setId(1);

        PasswordChangeCode code =
                PasswordChangeCode.create(
                        user,
                        sha256("123456"),
                        10
                );

        when(userRepository.findById(1))
                .thenReturn(Optional.of(user));
        when(passwordChangeCodeRepository
                .findTopByUser_IdOrderByCreatedAtDesc(1))
                .thenReturn(Optional.of(code));

        assertThrows(
                InvalidVerificationCodeException.class,
                () -> service.changePassword(
                        1,
                        new ChangePasswordRequest(
                                "000000",
                                "old-pwd",
                                "NewPassword1",
                                "NewPassword1"
                        )
                )
        );

        assertEquals(1, code.getFailedAttempts());

        verify(passwordChangeCodeRepository)
                .save(code);

        verify(userRepository, never())
                .save(any(User.class));
    }

    @Test
    void changePasswordRejectsExpiredVerificationCode() {
        User user = User.register(
                "John Doe",
                "john@example.com",
                "old-hash",
                new Role(RoleType.CUSTOMER)
        );
        user.setId(1);

        PasswordChangeCode expired =
                PasswordChangeCode.create(
                        user,
                        sha256("123456"),
                        -1
                );

        when(userRepository.findById(1))
                .thenReturn(Optional.of(user));
        when(passwordChangeCodeRepository
                .findTopByUser_IdOrderByCreatedAtDesc(1))
                .thenReturn(Optional.of(expired));

        assertThrows(
                InvalidVerificationCodeException.class,
                () -> service.changePassword(
                        1,
                        new ChangePasswordRequest(
                                "123456",
                                "old-pwd",
                                "NewPassword1",
                                "NewPassword1"
                        )
                )
        );

        verify(userRepository, never())
                .save(any(User.class));
    }

    @Test
    void changePasswordRejectsVerificationCodeAfterFiveFailedAttempts() {
        User user = User.register(
                "John Doe",
                "john@example.com",
                "old-hash",
                new Role(RoleType.CUSTOMER)
        );
        user.setId(1);

        PasswordChangeCode code =
                PasswordChangeCode.create(
                        user,
                        sha256("123456"),
                        10
                );

        for (int i = 0; i < 5; i++) {
            code.registerFailedAttempt();
        }

        when(userRepository.findById(1))
                .thenReturn(Optional.of(user));
        when(passwordChangeCodeRepository
                .findTopByUser_IdOrderByCreatedAtDesc(1))
                .thenReturn(Optional.of(code));

        assertThrows(
                InvalidVerificationCodeException.class,
                () -> service.changePassword(
                        1,
                        new ChangePasswordRequest(
                                "123456",
                                "old-pwd",
                                "NewPassword1",
                                "NewPassword1"
                        )
                )
        );

        verify(userRepository, never())
                .save(any(User.class));
    }

    @Test
    void changePasswordRejectsWrongCurrentPasswordAfterValidCode() {
        User user = User.register(
                "John Doe",
                "john@example.com",
                "old-hash",
                new Role(RoleType.CUSTOMER)
        );
        user.setId(1);

        PasswordChangeCode code =
                PasswordChangeCode.create(
                        user,
                        sha256("123456"),
                        10
                );

        when(userRepository.findById(1))
                .thenReturn(Optional.of(user));
        when(passwordChangeCodeRepository
                .findTopByUser_IdOrderByCreatedAtDesc(1))
                .thenReturn(Optional.of(code));
        when(passwordEncoder.matches(
                "wrong-current",
                "old-hash"
        )).thenReturn(false);

        assertThrows(
                InvalidCurrentPasswordException.class,
                () -> service.changePassword(
                        1,
                        new ChangePasswordRequest(
                                "123456",
                                "wrong-current",
                                "NewPassword1",
                                "NewPassword1"
                        )
                )
        );

        verify(userRepository, never())
                .save(any(User.class));
    }

    @Test
    void changePasswordRejectsSameAsCurrentPassword() {
        User user = User.register(
                "John Doe",
                "john@example.com",
                "old-hash",
                new Role(RoleType.CUSTOMER)
        );
        user.setId(1);

        PasswordChangeCode code =
                PasswordChangeCode.create(
                        user,
                        sha256("123456"),
                        10
                );

        when(userRepository.findById(1))
                .thenReturn(Optional.of(user));
        when(passwordChangeCodeRepository
                .findTopByUser_IdOrderByCreatedAtDesc(1))
                .thenReturn(Optional.of(code));
        when(passwordEncoder.matches(
                "old-pwd",
                "old-hash"
        )).thenReturn(true);
        when(passwordEncoder.matches(
                "SamePassword1",
                "old-hash"
        )).thenReturn(true);

        assertThrows(
                IllegalArgumentException.class,
                () -> service.changePassword(
                        1,
                        new ChangePasswordRequest(
                                "123456",
                                "old-pwd",
                                "SamePassword1",
                                "SamePassword1"
                        )
                )
        );

        verify(userRepository, never())
                .save(any(User.class));
    }

    @Test
    void changePasswordSucceedsAndRevokesRefreshToken() {
        User user = User.register(
                "John Doe",
                "john@example.com",
                "old-hash",
                new Role(RoleType.CUSTOMER)
        );
        user.setId(1);

        PasswordChangeCode code =
                PasswordChangeCode.create(
                        user,
                        sha256("123456"),
                        10
                );

        RefreshToken existingToken = new RefreshToken();
        existingToken.setUser(user);
        existingToken.setRevokedAt(null);

        when(userRepository.findById(1))
                .thenReturn(Optional.of(user));
        when(passwordChangeCodeRepository
                .findTopByUser_IdOrderByCreatedAtDesc(1))
                .thenReturn(Optional.of(code));
        when(passwordEncoder.matches(
                "old-pwd",
                "old-hash"
        )).thenReturn(true);
        when(passwordEncoder.matches(
                "NewPassword1",
                "old-hash"
        )).thenReturn(false);
        when(passwordEncoder.encode("NewPassword1"))
                .thenReturn("new-hash");
        when(userRepository.save(any(User.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));
        when(passwordChangeCodeRepository.save(any(PasswordChangeCode.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));
        when(refreshTokenRepository.findByUser_Id(1))
                .thenReturn(Optional.of(existingToken));

        service.changePassword(
                1,
                new ChangePasswordRequest(
                        "123456",
                        "old-pwd",
                        "NewPassword1",
                        "NewPassword1"
                )
        );

        assertEquals(
                "new-hash",
                user.getPasswordHash()
        );

        assertTrue(code.isUsed());
        assertNotNull(existingToken.getRevokedAt());

        verify(userRepository).save(user);
        verify(passwordChangeCodeRepository).save(code);
        verify(refreshTokenRepository).save(existingToken);
    }

    // -------------------------------------------------------------------------
    // Logout
    // -------------------------------------------------------------------------

    @Test
    void logoutRevokesMatchingRefreshToken() {
        RefreshToken token = new RefreshToken();
        token.setRefreshToken("some-refresh-token");
        token.setRevokedAt(null);

        when(refreshTokenRepository.findByRefreshToken(
                "some-refresh-token"
        )).thenReturn(Optional.of(token));

        service.logout("some-refresh-token");

        assertNotNull(token.getRevokedAt());

        verify(refreshTokenRepository)
                .save(token);
    }

    @Test
    void logoutIsNoOpForUnknownToken() {
        when(refreshTokenRepository.findByRefreshToken("unknown"))
                .thenReturn(Optional.empty());

        service.logout("unknown");

        verify(refreshTokenRepository, never())
                .save(any(RefreshToken.class));
    }

    @Test
    void logoutDoesNotSaveAlreadyRevokedToken() {
        RefreshToken token = new RefreshToken();
        token.setRefreshToken("already-revoked");
        token.setRevokedAt(LocalDateTime.now().minusMinutes(1));

        when(refreshTokenRepository.findByRefreshToken(
                "already-revoked"
        )).thenReturn(Optional.of(token));

        service.logout("already-revoked");

        verify(refreshTokenRepository, never())
                .save(any(RefreshToken.class));
    }

    // -------------------------------------------------------------------------
    // Verification email
    // -------------------------------------------------------------------------

    @Test
    void resendVerificationEmailSuccessWhenUserInactive() {
        Role customer = new Role(RoleType.CUSTOMER);

        User user = User.register(
                "John Doe",
                "john@example.com",
                "hashed",
                customer
        );
        user.setId(1);

        when(userRepository.findByEmail("john@example.com"))
                .thenReturn(Optional.of(user));

        service.resendVerificationEmail(
                " john@example.com "
        );

        verify(tokenRepository)
                .deleteByUserId(1);

        verify(tokenRepository)
                .save(any(VerificationToken.class));

        verify(notificationService)
                .sendVerificationEmail(
                        eq("john@example.com"),
                        eq("John Doe"),
                        anyString()
                );
    }

    @Test
    void resendVerificationEmailThrowsWhenUserNotFound() {
        when(userRepository.findByEmail("notfound@example.com"))
                .thenReturn(Optional.empty());

        assertThrows(
                ResourceNotFoundException.class,
                () -> service.resendVerificationEmail(
                        "notfound@example.com"
                )
        );

        verify(tokenRepository, never())
                .save(any(VerificationToken.class));
    }

    @Test
    void resendVerificationEmailThrowsWhenUserAlreadyActive() {
        Role customer = new Role(RoleType.CUSTOMER);

        User user = User.register(
                "John Doe",
                "john@example.com",
                "hashed",
                customer
        );
        user.activate();

        when(userRepository.findByEmail("john@example.com"))
                .thenReturn(Optional.of(user));

        assertThrows(
                IllegalStateException.class,
                () -> service.resendVerificationEmail(
                        "john@example.com"
                )
        );

        verify(tokenRepository, never())
                .deleteByUserId(anyInt());

        verify(notificationService, never())
                .sendVerificationEmail(
                        anyString(),
                        anyString(),
                        anyString()
                );
    }

    @Test
    void verifyEmailSuccess() {
        Role customer = new Role(RoleType.CUSTOMER);

        User user = User.register(
                "John Doe",
                "john@example.com",
                "hashed",
                customer
        );
        user.setId(1);

        VerificationToken token =
                VerificationToken.create(user, 24);

        when(tokenRepository.findByToken("valid-token"))
                .thenReturn(Optional.of(token));
        when(jwtUtil.createAccessToken(
                eq("john@example.com"),
                eq(RoleType.CUSTOMER)
        )).thenReturn("access-token");
        when(jwtUtil.createRefreshToken(
                eq("john@example.com"),
                eq(RoleType.CUSTOMER)
        )).thenReturn("refresh-token");
        when(refreshTokenRepository.findByUser_Id(1))
                .thenReturn(Optional.empty());

        LoginResponse response =
                service.verifyEmail("valid-token");

        assertTrue(user.isActive());
        assertTrue(token.isUsed());

        assertEquals(
                "access-token",
                response.getAccessToken()
        );
        assertEquals(
                "refresh-token",
                response.getRefreshToken()
        );
        assertEquals(
                "john@example.com",
                response.getUser().getEmail()
        );
        assertEquals(
                RoleType.CUSTOMER,
                response.getUser().getRole()
        );

        verify(userRepository).save(user);
        verify(tokenRepository).save(token);
        verify(refreshTokenRepository)
                .save(any(RefreshToken.class));
    }

    @Test
    void verifyEmailSupportsAdminRole() {
        Role admin = new Role(RoleType.ADMIN);

        User user = User.register(
                "Admin User",
                "admin@example.com",
                "hashed",
                admin
        );
        user.setId(2);

        VerificationToken token =
                VerificationToken.create(user, 24);

        when(tokenRepository.findByToken("admin-token"))
                .thenReturn(Optional.of(token));
        when(jwtUtil.createAccessToken(
                eq("admin@example.com"),
                eq(RoleType.ADMIN)
        )).thenReturn("admin-access");
        when(jwtUtil.createRefreshToken(
                eq("admin@example.com"),
                eq(RoleType.ADMIN)
        )).thenReturn("admin-refresh");
        when(refreshTokenRepository.findByUser_Id(2))
                .thenReturn(Optional.empty());

        LoginResponse response =
                service.verifyEmail("admin-token");

        assertTrue(user.isActive());
        assertEquals(
                RoleType.ADMIN,
                response.getUser().getRole()
        );
        assertEquals(
                "admin-access",
                response.getAccessToken()
        );
    }

    @Test
    void verifyEmailSupportsTourManagerRole() {
        Role manager = new Role(RoleType.TOUR_MANAGER);

        User user = User.register(
                "Manager User",
                "manager@example.com",
                "hashed",
                manager
        );
        user.setId(3);

        VerificationToken token =
                VerificationToken.create(user, 24);

        when(tokenRepository.findByToken("manager-token"))
                .thenReturn(Optional.of(token));
        when(jwtUtil.createAccessToken(
                eq("manager@example.com"),
                eq(RoleType.TOUR_MANAGER)
        )).thenReturn("manager-access");
        when(jwtUtil.createRefreshToken(
                eq("manager@example.com"),
                eq(RoleType.TOUR_MANAGER)
        )).thenReturn("manager-refresh");
        when(refreshTokenRepository.findByUser_Id(3))
                .thenReturn(Optional.empty());

        LoginResponse response =
                service.verifyEmail("manager-token");

        assertTrue(user.isActive());
        assertEquals(
                RoleType.TOUR_MANAGER,
                response.getUser().getRole()
        );
    }

    @Test
    void verifyEmailSupportsTourGuideRole() {
        Role guide = new Role(RoleType.TOUR_GUIDE);

        User user = User.register(
                "Guide User",
                "guide@example.com",
                "hashed",
                guide
        );
        user.setId(4);

        VerificationToken token =
                VerificationToken.create(user, 24);

        when(tokenRepository.findByToken("guide-token"))
                .thenReturn(Optional.of(token));
        when(jwtUtil.createAccessToken(
                eq("guide@example.com"),
                eq(RoleType.TOUR_GUIDE)
        )).thenReturn("guide-access");
        when(jwtUtil.createRefreshToken(
                eq("guide@example.com"),
                eq(RoleType.TOUR_GUIDE)
        )).thenReturn("guide-refresh");
        when(refreshTokenRepository.findByUser_Id(4))
                .thenReturn(Optional.empty());

        LoginResponse response =
                service.verifyEmail("guide-token");

        assertTrue(user.isActive());
        assertEquals(
                RoleType.TOUR_GUIDE,
                response.getUser().getRole()
        );
    }

    @Test
    void verifyEmailThrowsWhenTokenNotFound() {
        when(tokenRepository.findByToken("invalid-token"))
                .thenReturn(Optional.empty());

        assertThrows(
                IllegalArgumentException.class,
                () -> service.verifyEmail("invalid-token")
        );
    }

    @Test
    void verifyEmailThrowsWhenTokenAlreadyUsed() {
        Role customer = new Role(RoleType.CUSTOMER);

        User user = User.register(
                "John Doe",
                "john@example.com",
                "hashed",
                customer
        );

        VerificationToken token =
                VerificationToken.create(user, 24);

        token.markAsUsed();

        when(tokenRepository.findByToken("used-token"))
                .thenReturn(Optional.of(token));

        assertThrows(
                IllegalStateException.class,
                () -> service.verifyEmail("used-token")
        );

        verify(userRepository, never())
                .save(any(User.class));
    }

    @Test
    void verifyEmailThrowsWhenTokenExpired() {
        Role customer = new Role(RoleType.CUSTOMER);

        User user = User.register(
                "John Doe",
                "john@example.com",
                "hashed",
                customer
        );

        VerificationToken token =
                VerificationToken.create(user, -1);

        when(tokenRepository.findByToken("expired-token"))
                .thenReturn(Optional.of(token));

        assertThrows(
                IllegalStateException.class,
                () -> service.verifyEmail("expired-token")
        );

        verify(userRepository, never())
                .save(any(User.class));
    }

    // -------------------------------------------------------------------------
    // Forgot password
    // -------------------------------------------------------------------------

    @Test
    void forgotPasswordSavesHashedResetTokenWhenUserExists() {
        User user = new User();
        user.setId(1);
        user.setEmail("test@example.com");

        when(userRepository.findByEmail("test@example.com"))
                .thenReturn(Optional.of(user));
        when(refreshTokenRepository.findByUser_Id(1))
                .thenReturn(Optional.empty());

        service.forgotPassword("test@example.com");

        verify(userRepository)
                .findByEmail("test@example.com");

        verify(refreshTokenRepository)
                .findByUser_Id(1);

        ArgumentCaptor<RefreshToken> captor =
                ArgumentCaptor.forClass(RefreshToken.class);

        verify(refreshTokenRepository)
                .save(captor.capture());

        RefreshToken savedToken = captor.getValue();

        assertEquals(
                user,
                savedToken.getUser()
        );
        assertNotNull(savedToken.getRefreshToken());
        assertNotNull(savedToken.getExpiresAt());
        assertNotNull(savedToken.getRevokedAt());
    }

    @Test
    void forgotPasswordDoesNothingWhenUserDoesNotExist() {
        when(userRepository.findByEmail("unknown@example.com"))
                .thenReturn(Optional.empty());

        service.forgotPassword("unknown@example.com");

        verify(userRepository)
                .findByEmail("unknown@example.com");

        verify(refreshTokenRepository, never())
                .save(any(RefreshToken.class));
    }

    // -------------------------------------------------------------------------
    // Reset password
    // -------------------------------------------------------------------------

    @Test
    void resetPasswordUpdatesPasswordWhenTokenIsValid() {
        User user = new User();
        user.setId(1);
        user.setEmail("test@example.com");

        RefreshToken refreshToken = new RefreshToken();
        refreshToken.setId(1);
        refreshToken.setUser(user);
        refreshToken.setRefreshToken(sha256("raw-token"));
        refreshToken.setExpiresAt(
                LocalDateTime.now().plusMinutes(15)
        );
        refreshToken.setRevokedAt(null);

        when(refreshTokenRepository.findByRefreshToken(
                sha256("raw-token")
        )).thenReturn(Optional.of(refreshToken));

        when(userRepository.findById(1))
                .thenReturn(Optional.of(user));

        when(passwordEncoder.encode("NewPassword123"))
                .thenReturn("new-password-hash");

        service.resetPassword(
                "raw-token",
                "NewPassword123"
        );

        assertEquals(
                "new-password-hash",
                user.getPasswordHash()
        );

        verify(passwordEncoder)
                .encode("NewPassword123");

        verify(userRepository)
                .save(user);

        verify(refreshTokenRepository)
                .save(refreshToken);

        assertNotNull(refreshToken.getRevokedAt());
    }

    @Test
    void resetPasswordThrowsWhenTokenDoesNotExist() {
        when(refreshTokenRepository.findByRefreshToken(
                sha256("invalid-token")
        )).thenReturn(Optional.empty());

        assertThrows(
                IllegalArgumentException.class,
                () -> service.resetPassword(
                        "invalid-token",
                        "NewPassword123"
                )
        );

        verify(userRepository, never())
                .save(any(User.class));
    }

    @Test
    void resetPasswordThrowsWhenTokenIsExpired() {
        User user = new User();
        user.setId(1);

        RefreshToken refreshToken = new RefreshToken();
        refreshToken.setUser(user);
        refreshToken.setRefreshToken(
                sha256("expired-token")
        );
        refreshToken.setExpiresAt(
                LocalDateTime.now().minusMinutes(1)
        );
        refreshToken.setRevokedAt(
                LocalDateTime.now().minusMinutes(2)
        );

        when(refreshTokenRepository.findByRefreshToken(
                sha256("expired-token")
        )).thenReturn(Optional.of(refreshToken));

        assertThrows(
                IllegalArgumentException.class,
                () -> service.resetPassword(
                        "expired-token",
                        "NewPassword123"
                )
        );

        verify(userRepository, never())
                .save(any(User.class));
    }

    @Test
    void resetPasswordThrowsWhenUserDoesNotExist() {
        User user = new User();
        user.setId(99);

        RefreshToken refreshToken = new RefreshToken();
        refreshToken.setUser(user);
        refreshToken.setRefreshToken(
                sha256("valid-token")
        );
        refreshToken.setExpiresAt(
                LocalDateTime.now().plusMinutes(15)
        );

        when(refreshTokenRepository.findByRefreshToken(
                sha256("valid-token")
        )).thenReturn(Optional.of(refreshToken));

        when(userRepository.findById(99))
                .thenReturn(Optional.empty());

        assertThrows(
                IllegalArgumentException.class,
                () -> service.resetPassword(
                        "valid-token",
                        "NewPassword123"
                )
        );

        verify(userRepository, never())
                .save(any(User.class));
    }

    // -------------------------------------------------------------------------
    // Refresh token
    // -------------------------------------------------------------------------

    @Test
    void refreshTokenSuccess() {
        User user = User.register(
                "John Doe",
                "john@example.com",
                "hashed",
                new Role(RoleType.CUSTOMER)
        );
        user.setId(1);
        user.getRole().setId(7);
        user.activate();

        RefreshToken refreshTokenEntity = new RefreshToken();
        refreshTokenEntity.setUser(user);
        refreshTokenEntity.setRefreshToken("valid-refresh-token");
        refreshTokenEntity.setExpiresAt(
                LocalDateTime.now().plusDays(7)
        );
        refreshTokenEntity.setRevokedAt(null);

        when(jwtUtil.isRefreshToken("valid-refresh-token"))
                .thenReturn(true);

        when(jwtUtil.extractUsername("valid-refresh-token"))
                .thenReturn("john@example.com");

        when(userRepository.findByEmail("john@example.com"))
                .thenReturn(Optional.of(user));

        when(refreshTokenRepository.findByUser_Id(1))
                .thenReturn(Optional.of(refreshTokenEntity));

        when(jwtUtil.createAccessToken(
                eq("john@example.com"),
                eq(RoleType.CUSTOMER)
        )).thenReturn("new-access-token");

        when(jwtUtil.createRefreshToken(
                eq("john@example.com"),
                eq(RoleType.CUSTOMER)
        )).thenReturn("new-refresh-token");

        when(rolePermissionRepository.findAllByRole_Id(7))
                .thenReturn(List.of(
                        rolePermission(
                                user.getRole(),
                                "REVIEW_VIEW"
                        ),
                        rolePermission(
                                user.getRole(),
                                "REVIEW_CREATE_OWN"
                        )
                ));

        LoginResponse response =
                service.refreshToken(
                        "valid-refresh-token"
                );

        assertEquals(
                "new-access-token",
                response.getAccessToken()
        );
        assertEquals(
                "new-refresh-token",
                response.getRefreshToken()
        );
        assertEquals(
                "john@example.com",
                response.getUser().getEmail()
        );
        assertEquals(
                List.of(
                        "REVIEW_VIEW",
                        "REVIEW_CREATE_OWN"
                ),
                response.getUser().getPermissions()
        );

        verify(refreshTokenRepository)
                .save(refreshTokenEntity);
    }

    @Test
    void refreshTokenRejectsNullToken() {
        assertThrows(
                IllegalArgumentException.class,
                () -> service.refreshToken(null)
        );

        verify(jwtUtil, never())
                .isRefreshToken(anyString());
    }

    @Test
    void refreshTokenRejectsNonRefreshToken() {
        when(jwtUtil.isRefreshToken("not-a-refresh-token"))
                .thenReturn(false);

        assertThrows(
                IllegalArgumentException.class,
                () -> service.refreshToken(
                        "not-a-refresh-token"
                )
        );

        verify(jwtUtil, never())
                .extractUsername(anyString());
    }

    @Test
    void refreshTokenRejectsWhenTokenUsernameCannotBeExtracted() {
        when(jwtUtil.isRefreshToken("broken-token"))
                .thenReturn(true);

        when(jwtUtil.extractUsername("broken-token"))
                .thenThrow(new RuntimeException("invalid jwt"));

        assertThrows(
                IllegalArgumentException.class,
                () -> service.refreshToken(
                        "broken-token"
                )
        );

        verify(userRepository, never())
                .findByEmail(anyString());
    }

    @Test
    void refreshTokenRejectsInactiveUser() {
        User user = User.register(
                "John Doe",
                "john@example.com",
                "hashed",
                new Role(RoleType.CUSTOMER)
        );
        user.setId(1);

        when(jwtUtil.isRefreshToken("valid-refresh-token"))
                .thenReturn(true);

        when(jwtUtil.extractUsername("valid-refresh-token"))
                .thenReturn("john@example.com");

        when(userRepository.findByEmail("john@example.com"))
                .thenReturn(Optional.of(user));

        assertThrows(
                IllegalStateException.class,
                () -> service.refreshToken(
                        "valid-refresh-token"
                )
        );

        verify(refreshTokenRepository, never())
                .findByUser_Id(anyInt());
    }

    @Test
    void refreshTokenRejectsWhenSessionDoesNotExist() {
        User user = User.register(
                "John Doe",
                "john@example.com",
                "hashed",
                new Role(RoleType.CUSTOMER)
        );
        user.setId(1);
        user.activate();

        when(jwtUtil.isRefreshToken("valid-refresh-token"))
                .thenReturn(true);

        when(jwtUtil.extractUsername("valid-refresh-token"))
                .thenReturn("john@example.com");

        when(userRepository.findByEmail("john@example.com"))
                .thenReturn(Optional.of(user));

        when(refreshTokenRepository.findByUser_Id(1))
                .thenReturn(Optional.empty());

        assertThrows(
                IllegalArgumentException.class,
                () -> service.refreshToken(
                        "valid-refresh-token"
                )
        );
    }

    @Test
    void refreshTokenRejectsRevokedSession() {
        User user = User.register(
                "John Doe",
                "john@example.com",
                "hashed",
                new Role(RoleType.CUSTOMER)
        );
        user.setId(1);
        user.activate();

        RefreshToken refreshTokenEntity = new RefreshToken();
        refreshTokenEntity.setUser(user);
        refreshTokenEntity.setExpiresAt(
                LocalDateTime.now().plusDays(7)
        );
        refreshTokenEntity.setRevokedAt(
                LocalDateTime.now().minusMinutes(1)
        );

        when(jwtUtil.isRefreshToken("valid-refresh-token"))
                .thenReturn(true);

        when(jwtUtil.extractUsername("valid-refresh-token"))
                .thenReturn("john@example.com");

        when(userRepository.findByEmail("john@example.com"))
                .thenReturn(Optional.of(user));

        when(refreshTokenRepository.findByUser_Id(1))
                .thenReturn(Optional.of(refreshTokenEntity));

        assertThrows(
                IllegalArgumentException.class,
                () -> service.refreshToken(
                        "valid-refresh-token"
                )
        );

        verify(refreshTokenRepository, never())
                .save(any(RefreshToken.class));
    }

    @Test
    void refreshTokenRejectsExpiredSession() {
        User user = User.register(
                "John Doe",
                "john@example.com",
                "hashed",
                new Role(RoleType.CUSTOMER)
        );
        user.setId(1);
        user.activate();

        RefreshToken refreshTokenEntity = new RefreshToken();
        refreshTokenEntity.setUser(user);
        refreshTokenEntity.setExpiresAt(
                LocalDateTime.now().minusMinutes(1)
        );
        refreshTokenEntity.setRevokedAt(null);

        when(jwtUtil.isRefreshToken("expired-refresh-token"))
                .thenReturn(true);

        when(jwtUtil.extractUsername("expired-refresh-token"))
                .thenReturn("john@example.com");

        when(userRepository.findByEmail("john@example.com"))
                .thenReturn(Optional.of(user));

        when(refreshTokenRepository.findByUser_Id(1))
                .thenReturn(Optional.of(refreshTokenEntity));

        assertThrows(
                IllegalArgumentException.class,
                () -> service.refreshToken(
                        "expired-refresh-token"
                )
        );

        verify(refreshTokenRepository, never())
                .save(any(RefreshToken.class));
    }
}