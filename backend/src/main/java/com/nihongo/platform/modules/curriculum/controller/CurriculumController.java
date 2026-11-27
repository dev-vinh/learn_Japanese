package com.nihongo.platform.modules.curriculum.controller;

import com.nihongo.platform.common.response.ApiResponse;
import com.nihongo.platform.modules.curriculum.dto.CurriculumDtos.LearningPathResponse;
import com.nihongo.platform.modules.curriculum.service.CurriculumService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/jlpt-levels")
@RequiredArgsConstructor
public class CurriculumController {

    private final CurriculumService curriculumService;

    @GetMapping("/{levelCode}/path")
    public ApiResponse<LearningPathResponse> getPath(
            @PathVariable String levelCode,
            Authentication authentication) {
        Long userId = authentication != null && authentication.getPrincipal() instanceof Long id ? id : null;
        return ApiResponse.ok(curriculumService.getLearningPath(levelCode, userId));
    }
}
