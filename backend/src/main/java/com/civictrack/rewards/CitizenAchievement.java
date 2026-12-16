package com.civictrack.rewards;

import com.civictrack.user.User;
import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "citizen_achievements")
public class CitizenAchievement {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "citizen_id", nullable = false)
    private User citizen;

    @Column(name = "achievement_name", nullable = false, length = 80)
    private String achievementName;

    @Column(name = "threshold_points", nullable = false)
    private int thresholdPoints;

    @Column(name = "achieved_at", nullable = false, updatable = false)
    private Instant achievedAt;

    @PrePersist
    void onCreate() {
        this.achievedAt = Instant.now();
    }

    public Long getId() { return id; }
    public User getCitizen() { return citizen; }
    public void setCitizen(User citizen) { this.citizen = citizen; }
    public String getAchievementName() { return achievementName; }
    public void setAchievementName(String achievementName) { this.achievementName = achievementName; }
    public int getThresholdPoints() { return thresholdPoints; }
    public void setThresholdPoints(int thresholdPoints) { this.thresholdPoints = thresholdPoints; }
    public Instant getAchievedAt() { return achievedAt; }
}
