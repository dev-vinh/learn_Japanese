package com.nihongo.platform.modules.user.controller;

import com.nihongo.platform.common.exception.BusinessException;
import com.nihongo.platform.common.exception.ErrorCode;
import com.nihongo.platform.common.response.ApiResponse;
import com.nihongo.platform.modules.user.dto.UserProfileDto;
import com.nihongo.platform.modules.user.entity.User;
import com.nihongo.platform.modules.user.mapper.UserMapper;
import com.nihongo.platform.modules.user.repository.UserRepository;
import java.time.Instant;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/users")
@RequiredArgsConstructor
public class UserController {

    private final UserRepository userRepository;
    private final UserMapper userMapper;

    public record UpdatePreferencesRequest(
            Boolean showFurigana,
            Boolean showRomaji,
            String timezone,
            String currentJlptLevel) {}

    @GetMapping("/me")
    @Transactional
    public ApiResponse<UserProfileDto> getMyProfile(Authentication authentication) {
        Long userId = (Long) authentication.getPrincipal();
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new BusinessException(ErrorCode.USER_NOT_FOUND));
        user.refreshHearts(Instant.now());
        userRepository.save(user);
        return ApiResponse.ok(userMapper.toProfileDto(user));
    }

    @PatchMapping("/me/preferences")
    @Transactional
    public ApiResponse<UserProfileDto> updatePreferences(
            Authentication authentication,
            @RequestBody UpdatePreferencesRequest request) {
        Long userId = (Long) authentication.getPrincipal();
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new BusinessException(ErrorCode.USER_NOT_FOUND));
        if (request.showFurigana() != null) {
            user.setShowFurigana(request.showFurigana());
        }
        if (request.showRomaji() != null) {
            user.setShowRomaji(request.showRomaji());
        }
        if (request.timezone() != null && !request.timezone().isBlank()) {
            user.setTimezone(request.timezone());
        }
        if (request.currentJlptLevel() != null && !request.currentJlptLevel().isBlank()) {
            user.setCurrentJlptLevel(request.currentJlptLevel());
        }
        userRepository.save(user);
        return ApiResponse.ok(userMapper.toProfileDto(user), "Preferences updated");
    }
}
