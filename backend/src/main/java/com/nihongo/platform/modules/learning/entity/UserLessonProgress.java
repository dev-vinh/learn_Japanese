package com.nihongo.platform.modules.learning.entity;

import com.nihongo.platform.modules.curriculum.entity.Lesson;
import com.nihongo.platform.modules.user.entity.User;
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
import java.math.BigDecimal;
import java.time.Instant;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "user_lesson_progress")
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UserLessonProgress {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "lesson_id", nullable = false)
    private Lesson lesson;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, columnDefinition = "ENUM('LOCKED','ACTIVE','COMPLETED','LEGENDARY')")
    @Builder.Default
    private NodeStatus status = NodeStatus.ACTIVE;

    @Column(name = "completed_count", nullable = false)
    @Builder.Default
    private int completedCount = 0;

    @Column(name = "best_accuracy", nullable = false, precision = 5, scale = 2)
    @Builder.Default
    private BigDecimal bestAccuracy = BigDecimal.ZERO;

    @Column(name = "last_completed_at")
    private Instant lastCompletedAt;

    public enum NodeStatus {
        LOCKED,
        ACTIVE,
        COMPLETED,
        LEGENDARY
    }
}
