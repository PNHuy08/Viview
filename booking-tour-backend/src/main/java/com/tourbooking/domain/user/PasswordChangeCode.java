package com.tourbooking.domain.user;

import java.time.Instant;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

@Entity
@Table(name = "password_change_codes")
public class PasswordChangeCode {

    private static final int MAX_FAILED_ATTEMPTS = 5;

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(name = "code_hash", nullable = false, length = 64)
    private String codeHash;

    @Column(name = "expires_at", nullable = false)
    private Instant expiresAt;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @Column(name = "failed_attempts", nullable = false)
    private int failedAttempts;

    @Column(name = "is_used", nullable = false)
    private boolean used;

    protected PasswordChangeCode() {
    }

    private PasswordChangeCode(User user, String codeHash, Instant expiresAt) {
        this.user = user;
        this.codeHash = codeHash;
        this.expiresAt = expiresAt;
        this.createdAt = Instant.now();
        this.failedAttempts = 0;
        this.used = false;
    }

    public static PasswordChangeCode create(User user, String codeHash, long expiryMinutes) {
        return new PasswordChangeCode(user, codeHash, Instant.now().plusSeconds(expiryMinutes * 60));
    }

    public boolean isExpired() {
        return Instant.now().isAfter(this.expiresAt);
    }

    public boolean isLocked() {
        return this.failedAttempts >= MAX_FAILED_ATTEMPTS;
    }

    /** True only when this code can still be checked against a user-submitted code. */
    public boolean isUsable() {
        return !this.used && !isExpired() && !isLocked();
    }

    public void registerFailedAttempt() {
        this.failedAttempts++;
    }

    public void markAsUsed() {
        this.used = true;
    }

    public Integer getId() {
        return id;
    }

    public User getUser() {
        return user;
    }

    public String getCodeHash() {
        return codeHash;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }

    public int getFailedAttempts() {
        return failedAttempts;
    }

    public boolean isUsed() {
        return used;
    }
}
