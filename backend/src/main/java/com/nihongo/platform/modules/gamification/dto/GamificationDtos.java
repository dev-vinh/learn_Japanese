package com.nihongo.platform.modules.gamification.dto;

import java.time.LocalDate;
import java.util.List;

public final class GamificationDtos {

    private GamificationDtos() {}

    public record ShopItemDto(
            Long id,
            String code,
            String name,
            String description,
            int gemCost,
            int maxQuantity) {}

    public record PurchaseResponse(
            String itemCode,
            int remainingGems,
            int heartsCount,
            int streakFreezeCount) {}

    public record LeagueStandingDto(
            int rank,
            Long userId,
            String username,
            String displayName,
            int weeklyXp,
            boolean currentUser,
            String zone) {}

    public record CurrentLeagueResponse(
            Long roomId,
            String tier,
            LocalDate weekStartDate,
            List<LeagueStandingDto> standings) {}
}
