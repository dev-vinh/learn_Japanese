package com.nihongo.platform.modules.srs.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import java.time.Instant;

public final class SrsDtos {

    private SrsDtos() {}

    public record DueReviewDto(
            Long vocabularyId,
            String word,
            String reading,
            String furiganaMarkup,
            String romaji,
            String meaningVi,
            String meaningEn,
            String audioUrl,
            String exampleSentenceJp,
            String exampleSentenceVi,
            int intervalDays,
            int lapses,
            Instant nextReviewAt) {}

    public record ReviewRequest(@Min(0) @Max(5) int quality) {}

    public record ReviewResultDto(
            Long vocabularyId,
            int nextIntervalDays,
            Instant nextReviewAt) {}
}
