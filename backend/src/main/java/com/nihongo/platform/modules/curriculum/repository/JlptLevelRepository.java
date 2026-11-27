package com.nihongo.platform.modules.curriculum.repository;

import com.nihongo.platform.modules.curriculum.entity.JlptLevel;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface JlptLevelRepository extends JpaRepository<JlptLevel, Long> {
    Optional<JlptLevel> findByCodeIgnoreCase(String code);
    List<JlptLevel> findAllByOrderByDisplayOrderAsc();
}
