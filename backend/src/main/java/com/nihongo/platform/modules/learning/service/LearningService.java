package com.nihongo.platform.modules.learning.service;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.nihongo.platform.common.exception.BusinessException;
import com.nihongo.platform.common.exception.ErrorCode;
import com.nihongo.platform.modules.curriculum.entity.Exercise;
import com.nihongo.platform.modules.curriculum.entity.Lesson;
import com.nihongo.platform.modules.curriculum.repository.ExerciseRepository;
import com.nihongo.platform.modules.curriculum.repository.LessonRepository;
import com.nihongo.platform.modules.learning.dto.LearningDtos.CompleteSessionRequest;
import com.nihongo.platform.modules.learning.dto.LearningDtos.CompleteSessionResponse;
import com.nihongo.platform.modules.learning.dto.LearningDtos.ExerciseDto;
import com.nihongo.platform.modules.learning.dto.LearningDtos.StartSessionResponse;
import com.nihongo.platform.modules.learning.entity.LessonSession;
import com.nihongo.platform.modules.learning.entity.LessonSession.Status;
import com.nihongo.platform.modules.learning.entity.UserLessonProgress;
import com.nihongo.platform.modules.learning.entity.UserLessonProgress.NodeStatus;
import com.nihongo.platform.modules.learning.repository.LessonSessionRepository;
import com.nihongo.platform.modules.learning.repository.UserLessonProgressRepository;
import com.nihongo.platform.modules.srs.service.SrsService;
import com.nihongo.platform.modules.user.entity.User;
import com.nihongo.platform.modules.user.repository.UserRepository;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Slf4j
@Service
@RequiredArgsConstructor
public class LearningService {

    private final UserRepository userRepository;
    private final LessonRepository lessonRepository;
    private final ExerciseRepository exerciseRepository;
    private final LessonSessionRepository sessionRepository;
    private final UserLessonProgressRepository progressRepository;
    private final SrsService srsService;
    private final ObjectMapper objectMapper;

    @Transactional
    public StartSessionResponse startSession(Long userId, Long lessonId, boolean legendary) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new BusinessException(ErrorCode.USER_NOT_FOUND));
        Instant now = Instant.now();
        user.refreshHearts(now);

        if (user.getHeartsCount() <= 0) {
            throw new BusinessException(ErrorCode.INSUFFICIENT_HEARTS);
        }

        Lesson lesson = lessonRepository.findById(lessonId)
                .orElseThrow(() -> new BusinessException(ErrorCode.LESSON_NOT_FOUND));

        if (legendary) {
            if (user.getGems() < lesson.getLegendaryGemCost()) {
                throw new BusinessException(ErrorCode.INSUFFICIENT_GEMS);
            }
            user.setGems(user.getGems() - lesson.getLegendaryGemCost());
        }
        userRepository.save(user);

        List<Exercise> exercises = exerciseRepository.findByLessonIdOrderByExerciseOrderAsc(lessonId);
        List<String> audioUrls = new ArrayList<>();
        List<ExerciseDto> exerciseDtos = exercises.stream()
                .map(ex -> {
                    String audioUrl = ex.getVocabulary() != null ? ex.getVocabulary().getAudioUrl() : null;
                    String imageUrl = ex.getVocabulary() != null ? ex.getVocabulary().getImageUrl() : null;
                    if (audioUrl != null && !audioUrl.isBlank()) {
                        audioUrls.add(audioUrl);
                    }
                    return new ExerciseDto(
                            ex.getId(),
                            ex.getVocabulary() != null ? ex.getVocabulary().getId() : null,
                            ex.getExerciseOrder(),
                            ex.getExerciseType().name(),
                            ex.getPrompt(),
                            parsePayload(ex.getPayload()),
                            audioUrl,
                            imageUrl);
                })
                .toList();

        LessonSession session = LessonSession.builder()
                .id(UUID.randomUUID().toString())
                .user(user)
                .lesson(lesson)
                .legendary(legendary)
                .totalQuestions(exercises.size())
                .startedAt(now)
                .build();
        sessionRepository.save(session);

        return new StartSessionResponse(
                session.getId(),
                lesson.getId(),
                lesson.getTitle(),
                user.getHeartsCount(),
                audioUrls,
                exerciseDtos);
    }

    /**
     * Anti-cheat completion handler: Backend validates session ownership, calculates XP, combo,
     * heart deductions, timezone-aware streak, and schedules mistaken vocab into SRS.
     */
    @Transactional
    public CompleteSessionResponse completeSession(
            Long userId,
            String sessionId,
            CompleteSessionRequest request) {
        LessonSession session = sessionRepository.findByIdAndUserId(sessionId, userId)
                .orElseThrow(() -> new BusinessException(ErrorCode.SESSION_NOT_FOUND));

        if (session.getStatus() != Status.IN_PROGRESS) {
            throw new BusinessException(ErrorCode.SESSION_ALREADY_COMPLETED);
        }

        Instant now = Instant.now();
        User user = session.getUser();
        user.refreshHearts(now);

        int wrongAttempts = Math.max(0, request.wrongAttempts());
        int remainingHearts = Math.max(0, user.getHeartsCount() - wrongAttempts);
        if (wrongAttempts > 0 && user.getHeartsCount() == User.MAX_HEARTS) {
            user.setLastHeartUpdatedAt(now);
        }
        user.setHeartsCount(remainingHearts);

        int baseXp = session.getLesson().getXpReward();
        int comboBonus = request.maxCombo() >= 5 ? 5 : 0;
        boolean perfect = wrongAttempts == 0;
        int perfectBonus = perfect ? 5 : 0;
        int totalXpEarned = baseXp + comboBonus + perfectBonus;
        int gemsEarned = session.isLegendary() ? 25 : (perfect ? 10 : 5);

        user.setTotalXp(user.getTotalXp() + totalXpEarned);
        user.setWeeklyXp(user.getWeeklyXp() + totalXpEarned);
        user.setGems(user.getGems() + gemsEarned);
        user.recordDailyStudy(now);
        userRepository.save(user);

        session.setStatus(Status.COMPLETED);
        session.setWrongAttempts(wrongAttempts);
        session.setMaxCombo(request.maxCombo());
        session.setXpEarned(totalXpEarned);
        session.setCompletedAt(now);
        sessionRepository.save(session);

        int totalAttempts = Math.max(1, session.getTotalQuestions() + wrongAttempts);
        BigDecimal accuracy = BigDecimal.valueOf(session.getTotalQuestions() * 100.0 / totalAttempts)
                .setScale(2, RoundingMode.HALF_UP);

        UserLessonProgress progress = progressRepository
                .findByUserIdAndLessonId(userId, session.getLesson().getId())
                .orElseGet(() -> UserLessonProgress.builder()
                        .user(user)
                        .lesson(session.getLesson())
                        .build());

        progress.setCompletedCount(progress.getCompletedCount() + 1);
        progress.setStatus(session.isLegendary() ? NodeStatus.LEGENDARY : NodeStatus.COMPLETED);
        if (accuracy.compareTo(progress.getBestAccuracy()) > 0) {
            progress.setBestAccuracy(accuracy);
        }
        progress.setLastCompletedAt(now);
        progressRepository.save(progress);

        if (request.mistakenVocabularyIds() != null) {
            request.mistakenVocabularyIds().stream()
                    .distinct()
                    .forEach(vocabId -> srsService.recordMistake(user, vocabId));
        }

        return new CompleteSessionResponse(
                totalXpEarned,
                comboBonus,
                perfect,
                user.getCurrentStreak(),
                user.getHeartsCount(),
                gemsEarned,
                user.getTotalXp());
    }

    private JsonNode parsePayload(String raw) {
        try {
            return objectMapper.readTree(raw);
        } catch (JsonProcessingException e) {
            log.error("Failed to parse exercise payload JSON", e);
            return objectMapper.createObjectNode();
        }
    }
}
