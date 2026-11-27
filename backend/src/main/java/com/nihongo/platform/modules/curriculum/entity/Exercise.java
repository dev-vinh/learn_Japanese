package com.nihongo.platform.modules.curriculum.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "exercises")
@Getter
@Setter
@NoArgsConstructor
public class Exercise {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "lesson_id", nullable = false)
    private Lesson lesson;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "vocabulary_id")
    private Vocabulary vocabulary;

    @Column(name = "exercise_order", nullable = false)
    private int exerciseOrder;

    @Enumerated(EnumType.STRING)
    @Column(name = "exercise_type", nullable = false, columnDefinition = "ENUM('WORD_BANK','MATCH_PAIRS','LISTENING','FILL_BLANK','MULTIPLE_CHOICE','SPEAKING')")
    private ExerciseType exerciseType;

    @Column(nullable = false, length = 500)
    private String prompt;

    @Column(nullable = false, columnDefinition = "JSON")
    private String payload;

    public enum ExerciseType {
        WORD_BANK,
        MATCH_PAIRS,
        LISTENING,
        FILL_BLANK,
        MULTIPLE_CHOICE,
        SPEAKING
    }
}
