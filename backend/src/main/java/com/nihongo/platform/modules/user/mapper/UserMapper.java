package com.nihongo.platform.modules.user.mapper;

import com.nihongo.platform.modules.user.dto.UserProfileDto;
import com.nihongo.platform.modules.user.entity.User;
import java.time.Duration;
import java.time.Instant;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

@Mapper(componentModel = "spring")
public interface UserMapper {

    @Mapping(target = "nextHeartAt", expression = "java(computeNextHeartAt(user))")
    UserProfileDto toProfileDto(User user);

    default Instant computeNextHeartAt(User user) {
        if (user.getHeartsCount() >= User.MAX_HEARTS || user.getLastHeartUpdatedAt() == null) {
            return null;
        }
        return user.getLastHeartUpdatedAt().plus(Duration.ofHours(User.HEART_REGEN_HOURS));
    }
}
