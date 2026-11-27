package com.nihongo.platform.modules.gamification.service;

import com.nihongo.platform.common.exception.BusinessException;
import com.nihongo.platform.common.exception.ErrorCode;
import com.nihongo.platform.modules.gamification.dto.GamificationDtos.CurrentLeagueResponse;
import com.nihongo.platform.modules.gamification.dto.GamificationDtos.LeagueStandingDto;
import com.nihongo.platform.modules.gamification.dto.GamificationDtos.PurchaseResponse;
import com.nihongo.platform.modules.gamification.dto.GamificationDtos.ShopItemDto;
import com.nihongo.platform.modules.gamification.entity.LeagueMember;
import com.nihongo.platform.modules.gamification.entity.LeagueRoom;
import com.nihongo.platform.modules.gamification.entity.ShopItem;
import com.nihongo.platform.modules.gamification.repository.LeagueMemberRepository;
import com.nihongo.platform.modules.gamification.repository.LeagueRoomRepository;
import com.nihongo.platform.modules.gamification.repository.ShopItemRepository;
import com.nihongo.platform.modules.user.entity.User;
import com.nihongo.platform.modules.user.repository.UserRepository;
import java.time.DayOfWeek;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneOffset;
import java.time.temporal.TemporalAdjusters;
import java.util.ArrayList;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class GamificationService {

    private static final int MAX_ROOM_SIZE = 30;
    private static final int PROMOTION_CUTOFF = 10;
    private static final int DEMOTION_COUNT = 5;

    private final ShopItemRepository shopItemRepository;
    private final UserRepository userRepository;
    private final LeagueRoomRepository leagueRoomRepository;
    private final LeagueMemberRepository leagueMemberRepository;

    @Transactional(readOnly = true)
    public List<ShopItemDto> listShopItems() {
        return shopItemRepository.findByActiveTrueOrderByIdAsc().stream()
                .map(i -> new ShopItemDto(
                        i.getId(), i.getCode(), i.getName(), i.getDescription(), i.getGemCost(), i.getMaxQuantity()))
                .toList();
    }

    /**
     * Protected by @Transactional + Optimistic Locking (@Version on User) to prevent double-spend.
     */
    @Transactional
    public PurchaseResponse purchaseItem(Long userId, Long itemId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new BusinessException(ErrorCode.USER_NOT_FOUND));
        ShopItem item = shopItemRepository.findById(itemId)
                .filter(ShopItem::isActive)
                .orElseThrow(() -> new BusinessException(ErrorCode.SHOP_ITEM_NOT_FOUND));

        Instant now = Instant.now();
        user.refreshHearts(now);

        if (user.getGems() < item.getGemCost()) {
            throw new BusinessException(ErrorCode.INSUFFICIENT_GEMS);
        }

        switch (item.getCode()) {
            case "STREAK_FREEZE" -> {
                if (user.getStreakFreezeCount() >= item.getMaxQuantity()) {
                    throw new BusinessException(ErrorCode.MAX_ITEM_LIMIT_REACHED);
                }
                user.setStreakFreezeCount(user.getStreakFreezeCount() + 1);
            }
            case "REFILL_HEARTS" -> {
                if (user.getHeartsCount() >= User.MAX_HEARTS) {
                    throw new BusinessException(ErrorCode.HEARTS_ALREADY_FULL);
                }
                user.setHeartsCount(User.MAX_HEARTS);
                user.setLastHeartUpdatedAt(now);
            }
            default -> throw new BusinessException(ErrorCode.SHOP_ITEM_NOT_FOUND);
        }

        user.setGems(user.getGems() - item.getGemCost());
        userRepository.save(user);

        return new PurchaseResponse(
                item.getCode(),
                user.getGems(),
                user.getHeartsCount(),
                user.getStreakFreezeCount());
    }

    @Transactional
    public CurrentLeagueResponse getCurrentLeague(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new BusinessException(ErrorCode.USER_NOT_FOUND));

        LeagueMember membership = leagueMemberRepository.findFirstByUserIdAndRoomClosedFalse(userId)
                .orElseGet(() -> assignToRoom(user));

        if (membership.getWeeklyXp() != user.getWeeklyXp()) {
            membership.setWeeklyXp(user.getWeeklyXp());
            leagueMemberRepository.save(membership);
        }

        LeagueRoom room = membership.getRoom();
        List<LeagueMember> members = leagueMemberRepository.findByRoomIdOrderByWeeklyXpDesc(room.getId());
        int total = members.size();
        List<LeagueStandingDto> standings = new ArrayList<>();

        for (int i = 0; i < total; i++) {
            LeagueMember m = members.get(i);
            int rank = i + 1;
            String zone = "SAFE";
            if (rank <= PROMOTION_CUTOFF) {
                zone = "PROMOTION";
            } else if (total > PROMOTION_CUTOFF + DEMOTION_COUNT && rank > total - DEMOTION_COUNT) {
                zone = "DEMOTION";
            }
            standings.add(new LeagueStandingDto(
                    rank,
                    m.getUser().getId(),
                    m.getUser().getUsername(),
                    m.getUser().getDisplayName(),
                    m.getWeeklyXp(),
                    m.getUser().getId().equals(userId),
                    zone));
        }

        return new CurrentLeagueResponse(
                room.getId(),
                room.getTier().name(),
                room.getWeekStartDate(),
                standings);
    }

    @Transactional(readOnly = true)
    public CurrentLeagueResponse getPublicLeaderboard(Long currentUserId) {
        LocalDate weekStart = LocalDate.now(ZoneOffset.UTC)
                .with(TemporalAdjusters.previousOrSame(DayOfWeek.MONDAY));
        List<User> topUsers = userRepository.findTop30ByOrderByWeeklyXpDesc();
        int total = topUsers.size();
        List<LeagueStandingDto> standings = new ArrayList<>();
        for (int i = 0; i < total; i++) {
            User u = topUsers.get(i);
            int rank = i + 1;
            String zone = rank <= PROMOTION_CUTOFF ? "PROMOTION" : "SAFE";
            standings.add(new LeagueStandingDto(
                    rank,
                    u.getId(),
                    u.getUsername(),
                    u.getDisplayName(),
                    u.getWeeklyXp(),
                    currentUserId != null && u.getId().equals(currentUserId),
                    zone));
        }
        return new CurrentLeagueResponse(0L, LeagueRoom.Tier.BRONZE.name(), weekStart, standings);
    }

    private LeagueMember assignToRoom(User user) {
        LocalDate weekStart = LocalDate.now(ZoneOffset.UTC)
                .with(TemporalAdjusters.previousOrSame(DayOfWeek.MONDAY));

        List<LeagueRoom> openRooms = leagueRoomRepository
                .findByWeekStartDateAndTierAndClosedFalse(weekStart, LeagueRoom.Tier.BRONZE);

        LeagueRoom targetRoom = openRooms.stream()
                .filter(r -> leagueMemberRepository.countByRoomId(r.getId()) < MAX_ROOM_SIZE)
                .findFirst()
                .orElseGet(() -> leagueRoomRepository.save(LeagueRoom.builder()
                        .tier(LeagueRoom.Tier.BRONZE)
                        .weekStartDate(weekStart)
                        .build()));

        return leagueMemberRepository.save(LeagueMember.builder()
                .room(targetRoom)
                .user(user)
                .weeklyXp(user.getWeeklyXp())
                .build());
    }
}
