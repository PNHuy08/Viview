package com.tourbooking.presentation.media;

import com.tourbooking.application.storage.FileStorageService;
import com.tourbooking.application.storage.ImageMimeDetector;
import com.tourbooking.application.storage.ObjectKeyFactory;
import com.tourbooking.shared.api.ApiResponse;
import com.tourbooking.shared.exception.InvalidImageException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.Map;

@Slf4j
@RestController
@RequestMapping("/api/media")
@RequiredArgsConstructor
public class MediaUploadController {

    private static final long MAX_IMAGE_BYTES = 5L * 1024L * 1024L; // 5MB
    private static final Map<String, String> ALLOWED_IMAGE_EXTENSIONS = Map.of(
            "image/jpeg", "jpg",
            "image/png", "png",
            "image/webp", "webp",
            "image/gif", "gif"
    );

    private final FileStorageService fileStorageService;
    private final com.tourbooking.infrastructure.persistence.jpa.JpaTourRepository tourRepository;

    @PostMapping("/upload")
    public ResponseEntity<ApiResponse<Map<String, Object>>> uploadFile(
            @RequestParam("file") MultipartFile file,
            @RequestParam(value = "folder", defaultValue = "tours") String folder,
            @RequestParam(value = "subFolder", required = false) String subFolder,
            @RequestParam(value = "tourId", required = false) Integer tourId,
            @RequestParam(value = "tourCode", required = false) String tourCode
    ) {
        if (file == null || file.isEmpty()) {
            throw new InvalidImageException("File upload không được để trống");
        }
        if (file.getSize() > MAX_IMAGE_BYTES) {
            throw new InvalidImageException("Dung lượng ảnh vượt quá giới hạn cho phép (tối đa 5MB)");
        }

        byte[] content;
        try {
            content = file.getBytes();
        } catch (IOException e) {
            throw new InvalidImageException("Không thể đọc nội dung file tải lên");
        }

        String mimeType = ImageMimeDetector.detect(content);
        String extension = ALLOWED_IMAGE_EXTENSIONS.get(mimeType);
        if (extension == null) {
            throw new InvalidImageException("Định dạng file không được hỗ trợ (Chỉ chấp nhận JPG, PNG, WEBP, GIF)");
        }

        String targetFolder = folder;
        String targetSubFolder = subFolder;
        if (tourId != null && tourId > 0) {
            targetFolder = "tours";
            targetSubFolder = String.valueOf(tourId);
        } else if (tourCode != null && !tourCode.isBlank()) {
            targetFolder = "tours";
            java.util.Optional<com.tourbooking.domain.tour.Tour> found = tourRepository.findByTourCode(tourCode.trim());
            targetSubFolder = found.map(t -> String.valueOf(t.getId())).orElse(null);
        }

        String key = ObjectKeyFactory.mediaKey(targetFolder, targetSubFolder, extension);
        String publicUrl = fileStorageService.upload(key, content, mimeType);

        log.info("Uploaded file successfully to R2: key={}, url={}", key, publicUrl);

        java.util.Map<String, Object> data = new java.util.HashMap<>();
        data.put("url", publicUrl);
        data.put("key", key);
        data.put("folder", targetFolder);
        if (targetSubFolder != null) {
            data.put("subFolder", targetSubFolder);
        }
        data.put("size", file.getSize());
        data.put("contentType", mimeType);

        return ResponseEntity.ok(ApiResponse.success(200, "UPLOAD_SUCCESS", "Tải ảnh lên Cloudflare R2 thành công", data));
    }
}
