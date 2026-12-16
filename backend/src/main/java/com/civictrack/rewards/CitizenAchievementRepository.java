package com.civictrack.rewards;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface CitizenAchievementRepository extends JpaRepository<CitizenAchievement, Long> {
    List<CitizenAchievement> findByCitizenIdOrderByThresholdPointsAsc(Long citizenId);
    boolean existsByCitizenIdAndAchievementName(Long citizenId, String achievementName);
}
