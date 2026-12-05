package com.tourbooking.application.storage;

public interface FileStorageService {

    /**
     * Stores the given file content under the given key and returns a public URL it can be
     * downloaded from. The key is a relative path, e.g. "users/12/avatar-<uuid>.jpg".
     */
    String upload(String key, byte[] content, String contentType);

    /**
     * Deletes the file previously returned by {@link #upload}, identified by its public URL.
     * Deleting a URL that doesn't map to an existing file is not an error.
     */
    void deleteByUrl(String url);
}
