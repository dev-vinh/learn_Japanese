package com.nihongo.platform.modules.gamification.scheduler;

import com.nihongo.platform.modules.gamification.entity.LeagueMember;
import com.nihongo.platform.modules.gamification.entity.LeagueMember.Outcome;
import com.nihongo.platform.modules.gamification.entity.LeagueRoom;
import com.nihongo.platform.modules.gamification.repository.LeagueMemberRepository;
import com.nihongo.platform.modules.gamification.repository.LeagueRoomRepository;
import com.nihongo.platform.modules.user.entity.User;
import com.nihongo.platform.modules.user.repository.UserRepository;
import java.util.List;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Slf4j
@Component
@RequiredArgsConstructor
public class LeagueScheduler {

    private final LeagueRoomRepository leagueRoomRepository;
    private final LeagueMemberRepository leagueMemberRepository;
    private final UserRepository userRepository;

    /**
     * Weekly league settlement every Monday at 00:00 UTC.
     * Top 10 promoted + Gems reward, Bottom 5 demoted, reset weekly_xp = 0.
     */
    @Scheduled(cron = "0 0 0 * * MON", zone = "UTC")
    @Transactional
    public void settleWeeklyLeagues() {
        List<LeagueRoom> openRooms = leagueRoomRepository.findByClosedFalse();
        log.info("Settling {} active league rooms", openRooms.size());

        for (LeagueRoom room : openRooms) {
            List<LeagueMember> members = leagueMemberRepository.findByRoomIdOrderByWeeklyXpDesc(room.getId());
            int total = members.size();

            for (int i = 0; i < total; i++) {
                LeagueMember member = members.get(i);
                int rank = i + 1;
                member.setFinalRank(rank);

                User user = member.getUser();
                if (rank <= 10) {
                    member.setOutcome(Outcome.PROMOTED);
                    int gemBonus = rank == 1 ? 150 : (rank <= 3 ? 100 : 50);
                    user.setGems(user.getGems() + gemBonus);
                } else if (total > 15 && rank > total - 5) {
                    member.setOutcome(Outcome.DEMOTED);
                } else {
                    member.setOutcome(Outcome.STAYED);
                }
                user.setWeeklyXp(0);
                userRepository.save(user);
            }

            leagueMemberRepository.saveAll(members);
            room.setClosed(true);
            leagueRoomRepository.save(room);
        }
    }
}
