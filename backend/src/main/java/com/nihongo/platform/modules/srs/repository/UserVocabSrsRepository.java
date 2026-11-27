package com.nihongo.platform.modules.srs.repository;

import com.nihongo.platform.modules.srs.entity.UserVocabSrs;
import java.time.Instant;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

public interface UserVocabSrsRepository extends JpaRepository<UserVocabSrs, Long> {

    @EntityGraph(attributePaths = {"vocabulary"})
    List<UserVocabSrs> findTop20ByUserIdAndNextReviewAtLessThanEqualOrderByNextReviewAtAsc(
            Long userId, Instant now);

    Optional<UserVocabSrs> findByUserIdAndVocabularyId(Long userId, Long vocabularyId);
}
