package com.nihongo.platform.modules.curriculum.controller;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.nihongo.platform.common.exception.BusinessException;
import com.nihongo.platform.common.exception.ErrorCode;
import com.nihongo.platform.common.response.ApiResponse;
import com.nihongo.platform.modules.curriculum.dto.CurriculumDtos.LearningPathResponse;
import com.nihongo.platform.modules.curriculum.entity.Exercise;
import com.nihongo.platform.modules.curriculum.entity.Lesson;
import com.nihongo.platform.modules.curriculum.repository.ExerciseRepository;
import com.nihongo.platform.modules.curriculum.repository.LessonRepository;
import com.nihongo.platform.modules.curriculum.repository.VocabularyRepository;
import com.nihongo.platform.modules.curriculum.service.CurriculumService;
import com.nihongo.platform.modules.learning.dto.LearningDtos.ExerciseDto;
import com.nihongo.platform.modules.learning.dto.LearningDtos.StartSessionResponse;
import java.util.List;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.security.core.Authentication;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1")
@RequiredArgsConstructor
public class CurriculumController {

    private final CurriculumService curriculumService;
    private final LessonRepository lessonRepository;
    private final ExerciseRepository exerciseRepository;
    private final VocabularyRepository vocabularyRepository;
    private final ObjectMapper objectMapper;

    public record VocabCardDto(
            Long id,
            String jlptLevel,
            String word,
            String reading,
            String furiganaMarkup,
            String romaji,
            String meaningEn,
            String meaningVi,
            String audioUrl,
            String exampleSentenceJp,
            String exampleSentenceVi) {}

    @GetMapping("/jlpt-levels/{levelCode}/path")
    public ApiResponse<LearningPathResponse> getPath(
            @PathVariable String levelCode,
            Authentication authentication) {
        Long userId = authentication != null && authentication.getPrincipal() instanceof Long id ? id : null;
        return ApiResponse.ok(curriculumService.getLearningPath(levelCode, userId));
    }

    @GetMapping("/jlpt-levels/{levelCode}/vocabularies")
    @Transactional(readOnly = true)
    public ApiResponse<List<VocabCardDto>> getVocabulariesByLevel(
            @PathVariable String levelCode,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "25") int size) {
        int safeSize = Math.max(1, Math.min(size, 100));
        List<VocabCardDto> items = vocabularyRepository
                .findByJlptLevelOrderByIdAsc(levelCode.toUpperCase(), PageRequest.of(page, safeSize))
                .stream()
                .map(v -> new VocabCardDto(
                        v.getId(),
                        v.getJlptLevel(),
                        v.getWord(),
                        v.getReading(),
                        v.getFuriganaMarkup(),
                        v.getRomaji(),
                        v.getMeaningEn(),
                        v.getMeaningVi(),
                        v.getAudioUrl(),
                        v.getExampleSentenceJp(),
                        v.getExampleSentenceVi()))
                .toList();
        return ApiResponse.ok(items);
    }

    @GetMapping("/lessons/{lessonId}/exercises")
    @Transactional(readOnly = true)
    public ApiResponse<StartSessionResponse> getLessonExercises(@PathVariable Long lessonId) {
        Lesson lesson = lessonRepository.findById(lessonId)
                .orElseThrow(() -> new BusinessException(ErrorCode.LESSON_NOT_FOUND));
        List<Exercise> exercises = exerciseRepository.findByLessonIdOrderByExerciseOrderAsc(lessonId);
        List<String> audioUrls = exercises.stream()
                .map(ex -> ex.getVocabulary() != null ? ex.getVocabulary().getAudioUrl() : null)
                .filter(url -> url != null && !url.isBlank())
                .toList();
        List<ExerciseDto> dtos = exercises.stream()
                .map(ex -> new ExerciseDto(
                        ex.getId(),
                        ex.getVocabulary() != null ? ex.getVocabulary().getId() : null,
                        ex.getExerciseOrder(),
                        ex.getExerciseType().name(),
                        ex.getPrompt(),
                        parsePayload(ex.getPayload()),
                        ex.getVocabulary() != null ? ex.getVocabulary().getAudioUrl() : null,
                        ex.getVocabulary() != null ? ex.getVocabulary().getImageUrl() : null))
                .toList();
        return ApiResponse.ok(new StartSessionResponse(
                "guest-" + UUID.randomUUID(),
                lesson.getId(),
                lesson.getTitle(),
                5,
                audioUrls,
                dtos));
    }

    private JsonNode parsePayload(String raw) {
        try {
            return objectMapper.readTree(raw);
        } catch (JsonProcessingException e) {
            return objectMapper.createObjectNode();
        }
    }
}
