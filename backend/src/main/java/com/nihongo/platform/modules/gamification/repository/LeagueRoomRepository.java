package com.nihongo.platform.modules.gamification.repository;

import com.nihongo.platform.modules.gamification.entity.LeagueRoom;
import java.time.LocalDate;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface LeagueRoomRepository extends JpaRepository<LeagueRoom, Long> {
    List<LeagueRoom> findByClosedFalse();
    List<LeagueRoom> findByWeekStartDateAndTierAndClosedFalse(LocalDate weekStartDate, LeagueRoom.Tier tier);
}
