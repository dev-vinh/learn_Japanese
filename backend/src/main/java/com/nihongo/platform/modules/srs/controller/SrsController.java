package com.nihongo.platform.modules.srs.controller;

import com.nihongo.platform.common.response.ApiResponse;
import com.nihongo.platform.modules.srs.dto.SrsDtos.DueReviewDto;
import com.nihongo.platform.modules.srs.dto.SrsDtos.ReviewRequest;
import com.nihongo.platform.modules.srs.dto.SrsDtos.ReviewResultDto;
import com.nihongo.platform.modules.srs.service.SrsService;
import jakarta.validation.Valid;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/srs")
@RequiredArgsConstructor
public class SrsController {

    private final SrsService srsService;

    @GetMapping("/due-reviews")
    public ApiResponse<List<DueReviewDto>> getDueReviews(Authentication authentication) {
        Long userId = (Long) authentication.getPrincipal();
        return ApiResponse.ok(srsService.getDueReviews(userId));
    }

    @PostMapping("/{vocabularyId}/review")
    public ApiResponse<ReviewResultDto> submitReview(
            Authentication authentication,
            @PathVariable Long vocabularyId,
            @Valid @RequestBody ReviewRequest request) {
        Long userId = (Long) authentication.getPrincipal();
        return ApiResponse.ok(
                srsService.submitReview(userId, vocabularyId, request.quality()),
                "SRS review recorded");
    }
}
