package com.nihongo.platform.modules.srs.service;

import com.nihongo.platform.common.exception.BusinessException;
import com.nihongo.platform.common.exception.ErrorCode;
import com.nihongo.platform.modules.curriculum.entity.Vocabulary;
import com.nihongo.platform.modules.curriculum.repository.VocabularyRepository;
import com.nihongo.platform.modules.srs.dto.SrsDtos.DueReviewDto;
import com.nihongo.platform.modules.srs.dto.SrsDtos.ReviewResultDto;
import com.nihongo.platform.modules.srs.entity.UserVocabSrs;
import com.nihongo.platform.modules.srs.repository.UserVocabSrsRepository;
import com.nihongo.platform.modules.user.entity.User;
import com.nihongo.platform.modules.user.repository.UserRepository;
import java.time.Instant;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class SrsService {

    private final UserVocabSrsRepository srsRepository;
    private final UserRepository userRepository;
    private final VocabularyRepository vocabularyRepository;

    @Transactional(readOnly = true)
    public List<DueReviewDto> getDueReviews(Long userId) {
        return srsRepository
                .findTop20ByUserIdAndNextReviewAtLessThanEqualOrderByNextReviewAtAsc(userId, Instant.now())
                .stream()
                .map(s -> {
                    Vocabulary v = s.getVocabulary();
                    return new DueReviewDto(
                            v.getId(),
                            v.getWord(),
                            v.getReading(),
                            v.getFuriganaMarkup(),
                            v.getRomaji(),
                            v.getMeaningVi(),
                            v.getMeaningEn(),
                            v.getAudioUrl(),
                            v.getExampleSentenceJp(),
                            v.getExampleSentenceVi(),
                            s.getIntervalDays(),
                            s.getLapses(),
                            s.getNextReviewAt());
                })
                .toList();
    }

    @Transactional
    public ReviewResultDto submitReview(Long userId, Long vocabularyId, int quality) {
        Instant now = Instant.now();
        UserVocabSrs card = srsRepository.findByUserIdAndVocabularyId(userId, vocabularyId)
                .orElseGet(() -> createNewCard(userId, vocabularyId));
        card.applyReview(quality, now);
        srsRepository.save(card);
        return new ReviewResultDto(vocabularyId, card.getIntervalDays(), card.getNextReviewAt());
    }

    @Transactional
    public void recordMistake(User user, Long vocabularyId) {
        if (vocabularyId == null) {
            return;
        }
        vocabularyRepository.findById(vocabularyId).ifPresent(vocab -> {
            UserVocabSrs card = srsRepository.findByUserIdAndVocabularyId(user.getId(), vocabularyId)
                    .orElseGet(() -> UserVocabSrs.builder()
                            .user(user)
                            .vocabulary(vocab)
                            .build());
            card.applyReview(1, Instant.now());
            srsRepository.save(card);
        });
    }

    private UserVocabSrs createNewCard(Long userId, Long vocabularyId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new BusinessException(ErrorCode.USER_NOT_FOUND));
        Vocabulary vocab = vocabularyRepository.findById(vocabularyId)
                .orElseThrow(() -> new BusinessException(ErrorCode.VOCABULARY_NOT_FOUND));
        return UserVocabSrs.builder().user(user).vocabulary(vocab).build();
    }
}
