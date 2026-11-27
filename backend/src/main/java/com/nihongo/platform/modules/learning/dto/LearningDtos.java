package com.nihongo.platform.modules.learning.dto;

import com.fasterxml.jackson.databind.JsonNode;
import jakarta.validation.constraints.Min;
import java.util.List;

public final class LearningDtos {

    private LearningDtos() {}

    public record ExerciseDto(
            Long id,
            Long vocabularyId,
            int exerciseOrder,
            String exerciseType,
            String prompt,
            JsonNode payload,
            String audioUrl,
            String imageUrl) {}

    public record StartSessionRequest(boolean legendary) {}

    public record StartSessionResponse(
            String sessionId,
            Long lessonId,
            String lessonTitle,
            int heartsRemaining,
            List<String> preloadAudioUrls,
            List<ExerciseDto> exercises) {}

    public record CompleteSessionRequest(
            @Min(0) int wrongAttempts,
            @Min(0) int maxCombo,
            List<Long> mistakenVocabularyIds) {}

    public record CompleteSessionResponse(
            int xpEarned,
            int comboBonus,
            boolean perfectBonus,
            int newStreak,
            int heartsRemaining,
            int gemsEarned,
            long totalXp) {}
}
