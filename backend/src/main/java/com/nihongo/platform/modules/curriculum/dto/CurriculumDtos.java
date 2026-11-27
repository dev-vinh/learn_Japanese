package com.nihongo.platform.modules.curriculum.dto;

import java.util.List;

public final class CurriculumDtos {

    private CurriculumDtos() {}

    public record JlptLevelSummary(
            String code,
            String title,
            String description,
            boolean defaultFurigana,
            boolean defaultRomaji) {}

    public record LessonNodeDto(
            Long id,
            int lessonOrder,
            String title,
            String lessonType,
            int xpReward,
            int legendaryGemCost,
            String status) {}

    public record UnitPathDto(
            Long id,
            int unitNumber,
            String title,
            String description,
            String themeColor,
            List<LessonNodeDto> lessons) {}

    public record LearningPathResponse(
            JlptLevelSummary level,
            List<JlptLevelSummary> allLevels,
            List<UnitPathDto> units) {}
}
