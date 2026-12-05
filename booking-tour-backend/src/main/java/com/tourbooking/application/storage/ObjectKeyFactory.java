package com.tourbooking.application.storage;

import java.util.UUID;

/**
 * Builds the storage key (path) for each kind of uploaded file. Centralizing this here keeps the
 * naming scheme independent of which {@link FileStorageService} implementation is behind it.
 */
public final class ObjectKeyFactory {

    private ObjectKeyFactory() {
    }

    public static String userAvatar(Integer userId, String extension) {
        return "users/%d/avatar/%s.%s".formatted(userId, UUID.randomUUID(), extension);
    }

    public static String tourImage(String extension) {
        return "tours/%s.%s".formatted(UUID.randomUUID(), extension);
    }

    public static String tourImage(Integer tourId, String extension) {
        if (tourId == null || tourId <= 0) {
            return tourImage(extension);
        }
        return "tours/%d/%s.%s".formatted(tourId, UUID.randomUUID(), extension);
    }

    public static String tourImage(String tourCodeOrId, String extension) {
        if (tourCodeOrId == null || tourCodeOrId.isBlank()) {
            return tourImage(extension);
        }
        try {
            int tourId = Integer.parseInt(tourCodeOrId.trim());
            return tourImage(tourId, extension);
        } catch (NumberFormatException e) {
            return tourImage(extension);
        }
    }

    public static String placeImage(String extension) {
        return "places/%s.%s".formatted(UUID.randomUUID(), extension);
    }

    public static String placeImage(Integer placeId, String extension) {
        if (placeId == null || placeId <= 0) {
            return placeImage(extension);
        }
        return "places/%d/%s.%s".formatted(placeId, UUID.randomUUID(), extension);
    }

    public static String mediaKey(String folder, String extension) {
        return mediaKey(folder, null, extension);
    }

    public static String mediaKey(String folder, String subFolder, String extension) {
        String cleanFolder = (folder == null || folder.isBlank()) ? "media" : folder.toLowerCase().trim().replaceAll("[^a-zA-Z0-9._-]", "-");
        if (subFolder != null && !subFolder.isBlank()) {
            String cleanSub = subFolder.trim().replaceAll("[^a-zA-Z0-9._-]", "-");
            return "%s/%s/%s.%s".formatted(cleanFolder, cleanSub, UUID.randomUUID(), extension);
        }
        return "%s/%s.%s".formatted(cleanFolder, UUID.randomUUID(), extension);
    }
}

