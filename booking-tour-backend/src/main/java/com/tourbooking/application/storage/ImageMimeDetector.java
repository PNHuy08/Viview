package com.tourbooking.application.storage;

import java.io.ByteArrayInputStream;

import org.apache.tika.Tika;

/**
 * Detects a file's real MIME type from its content, ignoring any claimed content type or filename
 * extension the client sent — so a renamed .txt cannot pass itself off as a .png.
 */
public final class ImageMimeDetector {

    private static final Tika TIKA = new Tika();

    private ImageMimeDetector() {
    }

    public static String detect(byte[] content) {
        try {
            return TIKA.detect(new ByteArrayInputStream(content));
        } catch (Exception e) {
            throw new IllegalArgumentException("Không thể đọc nội dung tệp", e);
        }
    }
}
