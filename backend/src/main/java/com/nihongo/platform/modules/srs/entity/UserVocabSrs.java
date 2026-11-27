package com.nihongo.platform.modules.srs.entity;

import com.nihongo.platform.modules.curriculum.entity.Vocabulary;
import com.nihongo.platform.modules.user.entity.User;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "user_vocab_srs")
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UserVocabSrs {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "vocabulary_id", nullable = false)
    private Vocabulary vocabulary;

    @Column(name = "ease_factor", nullable = false, precision = 4, scale = 2)
    @Builder.Default
    private BigDecimal easeFactor = new BigDecimal("2.50");

    @Column(name = "interval_days", nullable = false)
    @Builder.Default
    private int intervalDays = 1;

    @Column(nullable = false)
    @Builder.Default
    private int repetitions = 0;

    @Column(nullable = false)
    @Builder.Default
    private int lapses = 0;

    @Column(name = "next_review_at", nullable = false)
    @Builder.Default
    private Instant nextReviewAt = Instant.now();

    @Column(name = "last_reviewed_at")
    private Instant lastReviewedAt;

    /**
     * SM-2 spaced repetition algorithm.
     * quality: 0-5 (0-2 = fail/lapse, 3 = hard, 4 = good, 5 = easy).
     */
    public void applyReview(int quality, Instant now) {
        int q = Math.max(0, Math.min(5, quality));
        double ef = this.easeFactor.doubleValue();

        if (q < 3) {
            this.repetitions = 0;
            this.intervalDays = 1;
            this.lapses += 1;
        } else {
            if (this.repetitions == 0) {
                this.intervalDays = 1;
            } else if (this.repetitions == 1) {
                this.intervalDays = 6;
            } else {
                this.intervalDays = (int) Math.round(this.intervalDays * ef);
            }
            this.repetitions += 1;
        }

        double newEf = ef + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02));
        this.easeFactor = BigDecimal.valueOf(Math.max(1.30, newEf)).setScale(2, RoundingMode.HALF_UP);
        this.lastReviewedAt = now;
        this.nextReviewAt = now.plus(this.intervalDays, ChronoUnit.DAYS);
    }
}
