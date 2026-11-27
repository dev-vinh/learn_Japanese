package com.nihongo.platform.modules.learning.entity;

import com.nihongo.platform.modules.curriculum.entity.Lesson;
import com.nihongo.platform.modules.user.entity.User;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import java.time.Instant;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "lesson_sessions")
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class LessonSession {

    @Id
    @Column(columnDefinition = "CHAR(36)")
    private String id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "lesson_id", nullable = false)
    private Lesson lesson;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, columnDefinition = "ENUM('IN_PROGRESS','COMPLETED','FAILED','ABANDONED')")
    @Builder.Default
    private Status status = Status.IN_PROGRESS;

    @Column(name = "is_legendary", nullable = false)
    @Builder.Default
    private boolean legendary = false;

    @Column(name = "total_questions", nullable = false)
    private int totalQuestions;

    @Column(name = "wrong_attempts", nullable = false)
    @Builder.Default
    private int wrongAttempts = 0;

    @Column(name = "max_combo", nullable = false)
    @Builder.Default
    private int maxCombo = 0;

    @Column(name = "xp_earned", nullable = false)
    @Builder.Default
    private int xpEarned = 0;

    @Column(name = "started_at", nullable = false, updatable = false)
    @Builder.Default
    private Instant startedAt = Instant.now();

    @Column(name = "completed_at")
    private Instant completedAt;

    public enum Status {
        IN_PROGRESS,
        COMPLETED,
        FAILED,
        ABANDONED
    }
}
