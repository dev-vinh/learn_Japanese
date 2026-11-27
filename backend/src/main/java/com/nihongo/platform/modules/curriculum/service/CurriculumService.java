package com.nihongo.platform.modules.curriculum.service;

import com.nihongo.platform.common.exception.BusinessException;
import com.nihongo.platform.common.exception.ErrorCode;
import com.nihongo.platform.modules.curriculum.dto.CurriculumDtos.JlptLevelSummary;
import com.nihongo.platform.modules.curriculum.dto.CurriculumDtos.LearningPathResponse;
import com.nihongo.platform.modules.curriculum.dto.CurriculumDtos.LessonNodeDto;
import com.nihongo.platform.modules.curriculum.dto.CurriculumDtos.UnitPathDto;
import com.nihongo.platform.modules.curriculum.entity.JlptLevel;
import com.nihongo.platform.modules.curriculum.entity.Lesson;
import com.nihongo.platform.modules.curriculum.entity.Unit;
import com.nihongo.platform.modules.curriculum.repository.JlptLevelRepository;
import com.nihongo.platform.modules.curriculum.repository.UnitRepository;
import com.nihongo.platform.modules.learning.entity.UserLessonProgress;
import com.nihongo.platform.modules.learning.entity.UserLessonProgress.NodeStatus;
import com.nihongo.platform.modules.learning.repository.UserLessonProgressRepository;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class CurriculumService {

    private final JlptLevelRepository jlptLevelRepository;
    private final UnitRepository unitRepository;
    private final UserLessonProgressRepository progressRepository;

    @Transactional(readOnly = true)
    public LearningPathResponse getLearningPath(String levelCode, Long userId) {
        JlptLevel level = jlptLevelRepository.findByCodeIgnoreCase(levelCode)
                .orElseThrow(() -> new BusinessException(ErrorCode.JLPT_LEVEL_NOT_FOUND));

        List<JlptLevelSummary> allLevels = jlptLevelRepository.findAllByOrderByDisplayOrderAsc()
                .stream()
                .map(this::toSummary)
                .toList();

        List<Unit> units = unitRepository.findByJlptLevelIdOrderByUnitNumberAsc(level.getId());

        Map<Long, UserLessonProgress> progressByLesson = userId == null
                ? Map.of()
                : progressRepository.findByUserId(userId).stream()
                        .collect(Collectors.toMap(
                                p -> p.getLesson().getId(),
                                Function.identity(),
                                (a, b) -> a));

        boolean foundFirstActive = false;
        List<UnitPathDto> unitDtos = new ArrayList<>();

        for (Unit unit : units) {
            List<LessonNodeDto> lessonDtos = new ArrayList<>();
            for (Lesson lesson : unit.getLessons()) {
                UserLessonProgress progress = progressByLesson.get(lesson.getId());
                NodeStatus status;
                if (progress != null) {
                    status = progress.getStatus();
                } else if (unit.getUnitNumber() == 1 || !foundFirstActive) {
                    status = NodeStatus.ACTIVE;
                    foundFirstActive = true;
                } else {
                    status = NodeStatus.LOCKED;
                }
                lessonDtos.add(new LessonNodeDto(
                        lesson.getId(),
                        lesson.getLessonOrder(),
                        lesson.getTitle(),
                        lesson.getLessonType().name(),
                        lesson.getXpReward(),
                        lesson.getLegendaryGemCost(),
                        status.name()));
            }
            unitDtos.add(new UnitPathDto(
                    unit.getId(),
                    unit.getUnitNumber(),
                    unit.getTitle(),
                    unit.getDescription(),
                    unit.getThemeColor(),
                    lessonDtos));
        }

        return new LearningPathResponse(toSummary(level), allLevels, unitDtos);
    }

    private JlptLevelSummary toSummary(JlptLevel l) {
        return new JlptLevelSummary(
                l.getCode(),
                l.getTitle(),
                l.getDescription(),
                l.isDefaultFurigana(),
                l.isDefaultRomaji());
    }
}
