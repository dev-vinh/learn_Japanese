package com.nihongo.platform.modules.user.dto;

import java.time.Instant;
import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class UserProfileDto {
    private Long id;
    private String email;
    private String username;
    private String displayName;
    private String avatarUrl;
    private String timezone;
    private String currentJlptLevel;
    private boolean showFurigana;
    private boolean showRomaji;
    private int heartsCount;
    private Instant nextHeartAt;
    private int currentStreak;
    private int longestStreak;
    private int streakFreezeCount;
    private int gems;
    private long totalXp;
    private int weeklyXp;
}
