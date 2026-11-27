package com.nihongo.platform.modules.learning.controller;

import com.nihongo.platform.common.response.ApiResponse;
import com.nihongo.platform.modules.learning.dto.LearningDtos.CompleteSessionRequest;
import com.nihongo.platform.modules.learning.dto.LearningDtos.CompleteSessionResponse;
import com.nihongo.platform.modules.learning.dto.LearningDtos.StartSessionRequest;
import com.nihongo.platform.modules.learning.dto.LearningDtos.StartSessionResponse;
import com.nihongo.platform.modules.learning.service.LearningService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1")
@RequiredArgsConstructor
public class LearningController {

    private final LearningService learningService;

    @PostMapping("/lessons/{lessonId}/sessions")
    public ApiResponse<StartSessionResponse> startSession(
            Authentication authentication,
            @PathVariable Long lessonId,
            @RequestBody(required = false) StartSessionRequest request) {
        Long userId = (Long) authentication.getPrincipal();
        boolean legendary = request != null && request.legendary();
        return ApiResponse.ok(
                learningService.startSession(userId, lessonId, legendary),
                "Lesson session started");
    }

    @PostMapping("/lesson-sessions/{sessionId}/complete")
    public ApiResponse<CompleteSessionResponse> completeSession(
            Authentication authentication,
            @PathVariable String sessionId,
            @Valid @RequestBody CompleteSessionRequest request) {
        Long userId = (Long) authentication.getPrincipal();
        return ApiResponse.ok(
                learningService.completeSession(userId, sessionId, request),
                "Lesson completed successfully");
    }
}
