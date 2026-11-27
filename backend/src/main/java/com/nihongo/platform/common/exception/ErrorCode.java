package com.nihongo.platform.common.exception;

import lombok.Getter;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;

@Getter
@RequiredArgsConstructor
public enum ErrorCode {
    VALIDATION_ERROR(HttpStatus.BAD_REQUEST, "VALIDATION_ERROR", "Invalid request payload"),
    DUPLICATE_EMAIL(HttpStatus.CONFLICT, "DUPLICATE_EMAIL", "Email is already registered"),
    DUPLICATE_USERNAME(HttpStatus.CONFLICT, "DUPLICATE_USERNAME", "Username is already taken"),
    INVALID_CREDENTIALS(HttpStatus.UNAUTHORIZED, "INVALID_CREDENTIALS", "Invalid email or password"),
    INVALID_REFRESH_TOKEN(HttpStatus.UNAUTHORIZED, "INVALID_REFRESH_TOKEN", "Refresh token is invalid or expired"),
    UNAUTHORIZED(HttpStatus.UNAUTHORIZED, "UNAUTHORIZED", "Authentication required"),
    USER_NOT_FOUND(HttpStatus.NOT_FOUND, "USER_NOT_FOUND", "User not found"),
    JLPT_LEVEL_NOT_FOUND(HttpStatus.NOT_FOUND, "JLPT_LEVEL_NOT_FOUND", "JLPT level not found"),
    LESSON_NOT_FOUND(HttpStatus.NOT_FOUND, "LESSON_NOT_FOUND", "Lesson not found"),
    LESSON_LOCKED(HttpStatus.FORBIDDEN, "LESSON_LOCKED", "Lesson is currently locked"),
    INSUFFICIENT_HEARTS(HttpStatus.BAD_REQUEST, "INSUFFICIENT_HEARTS", "Not enough hearts to start lesson"),
    INSUFFICIENT_GEMS(HttpStatus.BAD_REQUEST, "INSUFFICIENT_GEMS", "Not enough gems for this purchase"),
    HEARTS_ALREADY_FULL(HttpStatus.BAD_REQUEST, "HEARTS_ALREADY_FULL", "Hearts are already full"),
    MAX_ITEM_LIMIT_REACHED(HttpStatus.BAD_REQUEST, "MAX_ITEM_LIMIT_REACHED", "Maximum item quantity reached"),
    SHOP_ITEM_NOT_FOUND(HttpStatus.NOT_FOUND, "SHOP_ITEM_NOT_FOUND", "Shop item not found"),
    SESSION_NOT_FOUND(HttpStatus.NOT_FOUND, "SESSION_NOT_FOUND", "Lesson session not found"),
    SESSION_ALREADY_COMPLETED(HttpStatus.CONFLICT, "SESSION_ALREADY_COMPLETED", "Lesson session already completed"),
    VOCABULARY_NOT_FOUND(HttpStatus.NOT_FOUND, "VOCABULARY_NOT_FOUND", "Vocabulary not found"),
    CONCURRENT_UPDATE(HttpStatus.CONFLICT, "CONCURRENT_UPDATE", "Concurrent modification detected, please retry"),
    INTERNAL_ERROR(HttpStatus.INTERNAL_SERVER_ERROR, "INTERNAL_ERROR", "An unexpected error occurred");

    private final HttpStatus status;
    private final String code;
    private final String defaultMessage;
}
