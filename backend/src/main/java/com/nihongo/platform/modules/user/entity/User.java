package com.nihongo.platform.modules.user.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import jakarta.persistence.Version;
import java.time.Duration;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "users")
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class User {

    public static final int MAX_HEARTS = 5;
    public static final long HEART_REGEN_HOURS = 4;

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String email;

    @Column(nullable = false, unique = true, length = 64)
    private String username;

    @Column(name = "password_hash", nullable = false)
    private String passwordHash;

    @Column(name = "display_name", nullable = false, length = 100)
    private String displayName;

    @Column(name = "avatar_url", length = 500)
    private String avatarUrl;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, columnDefinition = "ENUM('USER','ADMIN')")
    @Builder.Default
    private Role role = Role.USER;

    @Column(nullable = false, length = 64)
    @Builder.Default
    private String timezone = "Asia/Ho_Chi_Minh";

    @Column(name = "current_jlpt_level", nullable = false, columnDefinition = "ENUM('N5','N4','N3','N2','N1')")
    @Builder.Default
    private String currentJlptLevel = "N5";

    @Column(name = "show_furigana", nullable = false)
    @Builder.Default
    private boolean showFurigana = true;

    @Column(name = "show_romaji", nullable = false)
    @Builder.Default
    private boolean showRomaji = true;

    @Column(name = "hearts_count", nullable = false)
    @Builder.Default
    private int heartsCount = MAX_HEARTS;

    @Column(name = "last_heart_updated_at", nullable = false)
    @Builder.Default
    private Instant lastHeartUpdatedAt = Instant.now();

    @Column(name = "current_streak", nullable = false)
    @Builder.Default
    private int currentStreak = 0;

    @Column(name = "longest_streak", nullable = false)
    @Builder.Default
    private int longestStreak = 0;

    @Column(name = "last_study_date")
    private LocalDate lastStudyDate;

    @Column(name = "streak_freeze_count", nullable = false)
    @Builder.Default
    private int streakFreezeCount = 0;

    @Column(nullable = false)
    @Builder.Default
    private int gems = 100;

    @Column(name = "total_xp", nullable = false)
    @Builder.Default
    private long totalXp = 0L;

    @Column(name = "weekly_xp", nullable = false)
    @Builder.Default
    private int weeklyXp = 0;

    @Version
    private Long version;

    @Column(name = "created_at", nullable = false, updatable = false)
    @Builder.Default
    private Instant createdAt = Instant.now();

    @Column(name = "updated_at", nullable = false)
    @Builder.Default
    private Instant updatedAt = Instant.now();

    public enum Role {
        USER,
        ADMIN
    }

    /**
     * Lazy Calculation for heart regeneration: +1 heart every 4 hours up to MAX_HEARTS (5).
     */
    public void refreshHearts(Instant now) {
        if (this.heartsCount >= MAX_HEARTS) {
            this.heartsCount = MAX_HEARTS;
            this.lastHeartUpdatedAt = now;
            return;
        }
        long elapsedHours = Duration.between(this.lastHeartUpdatedAt, now).toHours();
        int regenerated = (int) (elapsedHours / HEART_REGEN_HOURS);
        if (regenerated > 0) {
            this.heartsCount = Math.min(MAX_HEARTS, this.heartsCount + regenerated);
            if (this.heartsCount >= MAX_HEARTS) {
                this.lastHeartUpdatedAt = now;
            } else {
                this.lastHeartUpdatedAt = this.lastHeartUpdatedAt.plus(Duration.ofHours(regenerated * HEART_REGEN_HOURS));
            }
        }
    }

    /**
     * Updates streak using the user's configured IANA timezone (e.g., Asia/Ho_Chi_Minh).
     */
    public void recordDailyStudy(Instant now) {
        ZoneId zoneId;
        try {
            zoneId = ZoneId.of(this.timezone);
        } catch (Exception ignored) {
            zoneId = ZoneId.of("UTC");
        }
        LocalDate today = now.atZone(zoneId).toLocalDate();

        if (this.lastStudyDate == null) {
            this.currentStreak = 1;
        } else if (this.lastStudyDate.equals(today)) {
            return;
        } else if (this.lastStudyDate.equals(today.minusDays(1))) {
            this.currentStreak += 1;
        } else if (this.lastStudyDate.equals(today.minusDays(2)) && this.streakFreezeCount > 0) {
            this.streakFreezeCount -= 1;
            this.currentStreak += 1;
        } else {
            this.currentStreak = 1;
        }

        this.lastStudyDate = today;
        if (this.currentStreak > this.longestStreak) {
            this.longestStreak = this.currentStreak;
        }
    }
}
