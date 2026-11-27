package com.nihongo.platform.modules.gamification.controller;

import com.nihongo.platform.common.response.ApiResponse;
import com.nihongo.platform.modules.gamification.dto.GamificationDtos.CurrentLeagueResponse;
import com.nihongo.platform.modules.gamification.dto.GamificationDtos.PurchaseResponse;
import com.nihongo.platform.modules.gamification.dto.GamificationDtos.ShopItemDto;
import com.nihongo.platform.modules.gamification.service.GamificationService;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1")
@RequiredArgsConstructor
public class GamificationController {

    private final GamificationService gamificationService;

    @GetMapping("/shop/items")
    public ApiResponse<List<ShopItemDto>> listShopItems() {
        return ApiResponse.ok(gamificationService.listShopItems());
    }

    @PostMapping("/shop/items/{itemId}/purchase")
    public ApiResponse<PurchaseResponse> purchaseItem(
            Authentication authentication,
            @PathVariable Long itemId) {
        Long userId = (Long) authentication.getPrincipal();
        return ApiResponse.ok(
                gamificationService.purchaseItem(userId, itemId),
                "Item purchased successfully");
    }

    @GetMapping("/leagues/current")
    public ApiResponse<CurrentLeagueResponse> getCurrentLeague(Authentication authentication) {
        Long userId = (Long) authentication.getPrincipal();
        return ApiResponse.ok(gamificationService.getCurrentLeague(userId));
    }

    @GetMapping("/leagues/leaderboard")
    public ApiResponse<CurrentLeagueResponse> getPublicLeaderboard(Authentication authentication) {
        Long userId = authentication != null && authentication.getPrincipal() instanceof Long id ? id : null;
        return ApiResponse.ok(gamificationService.getPublicLeaderboard(userId));
    }
}
