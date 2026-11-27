package com.nihongo.platform.modules.gamification.entity;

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
import java.time.Instant;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "league_members")
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class LeagueMember {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "room_id", nullable = false)
    private LeagueRoom room;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(name = "weekly_xp", nullable = false)
    @Builder.Default
    private int weeklyXp = 0;

    @Column(name = "final_rank")
    private Integer finalRank;

    @Enumerated(EnumType.STRING)
    @Column(columnDefinition = "ENUM('PROMOTED','STAYED','DEMOTED')")
    private Outcome outcome;

    @Column(name = "joined_at", nullable = false, updatable = false)
    @Builder.Default
    private Instant joinedAt = Instant.now();

    public enum Outcome {
        PROMOTED,
        STAYED,
        DEMOTED
    }
}
