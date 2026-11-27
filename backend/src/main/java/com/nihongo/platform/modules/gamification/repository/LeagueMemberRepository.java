package com.nihongo.platform.modules.gamification.repository;

import com.nihongo.platform.modules.gamification.entity.LeagueMember;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

public interface LeagueMemberRepository extends JpaRepository<LeagueMember, Long> {

    @EntityGraph(attributePaths = {"user"})
    List<LeagueMember> findByRoomIdOrderByWeeklyXpDesc(Long roomId);

    @EntityGraph(attributePaths = {"room"})
    Optional<LeagueMember> findFirstByUserIdAndRoomClosedFalse(Long userId);

    long countByRoomId(Long roomId);
}
