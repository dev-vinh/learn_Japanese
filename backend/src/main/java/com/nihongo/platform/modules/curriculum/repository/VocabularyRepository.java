package com.nihongo.platform.modules.curriculum.repository;

import com.nihongo.platform.modules.curriculum.entity.Vocabulary;
import java.util.List;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

public interface VocabularyRepository extends JpaRepository<Vocabulary, Long> {
    List<Vocabulary> findByJlptLevelOrderByIdAsc(String jlptLevel);
    List<Vocabulary> findByJlptLevelOrderByIdAsc(String jlptLevel, Pageable pageable);
}
