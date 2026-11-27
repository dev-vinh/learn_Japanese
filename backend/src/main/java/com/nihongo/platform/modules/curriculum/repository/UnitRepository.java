package com.nihongo.platform.modules.curriculum.repository;

import com.nihongo.platform.modules.curriculum.entity.Unit;
import java.util.List;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

public interface UnitRepository extends JpaRepository<Unit, Long> {

    @EntityGraph(attributePaths = {"lessons"})
    List<Unit> findByJlptLevelIdOrderByUnitNumberAsc(Long jlptLevelId);
}
