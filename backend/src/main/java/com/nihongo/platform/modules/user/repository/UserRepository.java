package com.nihongo.platform.modules.user.repository;

import com.nihongo.platform.modules.user.entity.User;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByEmail(String email);
    boolean existsByEmail(String email);
    boolean existsByUsername(String username);
    List<User> findTop30ByOrderByWeeklyXpDesc();
}
