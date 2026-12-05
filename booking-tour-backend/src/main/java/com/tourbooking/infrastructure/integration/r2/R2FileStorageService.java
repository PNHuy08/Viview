package com.tourbooking.infrastructure.integration.r2;

import org.springframework.stereotype.Service;

import com.tourbooking.application.storage.FileStorageService;
import com.tourbooking.infrastructure.config.R2Properties;
import com.tourbooking.shared.exception.FileStorageException;

import lombok.RequiredArgsConstructor;

import software.amazon.awssdk.core.exception.SdkClientException;
import software.amazon.awssdk.core.sync.RequestBody;
import software.amazon.awssdk.services.s3.S3Client;
import software.amazon.awssdk.services.s3.model.DeleteObjectRequest;
import software.amazon.awssdk.services.s3.model.PutObjectRequest;
import software.amazon.awssdk.services.s3.model.S3Exception;

@Service
@RequiredArgsConstructor
public class R2FileStorageService implements FileStorageService {

    private final S3Client s3Client;
    private final R2Properties props;

    @Override
    public String upload(String key, byte[] content, String contentType) {
        try {
            PutObjectRequest request = PutObjectRequest.builder()
                    .bucket(props.getBucket())
                    .key(key)
                    .contentType(contentType)
                    .build();
            s3Client.putObject(request, RequestBody.fromBytes(content));
            return trimTrailingSlash(props.getPublicBaseUrl()) + "/" + key;
        } catch (S3Exception | SdkClientException e) {
            throw new FileStorageException("Không thể tải tệp lên kho lưu trữ", e);
        }
    }

    @Override
    public void deleteByUrl(String url) {
        String prefix = trimTrailingSlash(props.getPublicBaseUrl()) + "/";
        if (url == null || !url.startsWith(prefix)) {
            return;
        }
        String key = url.substring(prefix.length());
        try {
            // S3-compatible delete is idempotent: deleting a key that's already gone is not an error.
            DeleteObjectRequest request = DeleteObjectRequest.builder()
                    .bucket(props.getBucket())
                    .key(key)
                    .build();
            s3Client.deleteObject(request);
        } catch (S3Exception | SdkClientException e) {
            throw new FileStorageException("Không thể xóa tệp khỏi kho lưu trữ", e);
        }
    }

    private String trimTrailingSlash(String value) {
        return value.endsWith("/") ? value.substring(0, value.length() - 1) : value;
    }
}
