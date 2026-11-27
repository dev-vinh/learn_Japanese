package com.nihongo.platform.modules.learning.repository;

import com.nihongo.platform.modules.learning.entity.LessonSession;
import java.util.Optional;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

public interface LessonSessionRepository extends JpaRepository<LessonSession, String> {

    @EntityGraph(attributePaths = {"user", "lesson"})
    Optional<LessonSession> findByIdAndUserId(String id, Long userId);
}
