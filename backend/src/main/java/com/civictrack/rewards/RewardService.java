package com.civictrack.rewards;

import com.civictrack.common.ResourceNotFoundException;
import com.civictrack.complaint.Complaint;
import com.civictrack.complaint.ComplaintRepository;
import com.civictrack.user.Role;
import com.civictrack.user.User;
import com.civictrack.user.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.Comparator;
import java.util.List;

@Service
public class RewardService {

    private final RewardConfigurationRepository configRepo;
    private final RewardTransactionRepository txRepo;
    private final CitizenAchievementRepository achieveRepo;
    private final UserRepository userRepo;
    private final ComplaintRepository complaintRepo;

    public RewardService(RewardConfigurationRepository configRepo,
                         RewardTransactionRepository txRepo,
                         CitizenAchievementRepository achieveRepo,
                         UserRepository userRepo,
                         ComplaintRepository complaintRepo) {
        this.configRepo = configRepo;
        this.txRepo = txRepo;
        this.achieveRepo = achieveRepo;
        this.userRepo = userRepo;
        this.complaintRepo = complaintRepo;
    }

    public record RewardTxDto(
            Long id,
            String complaintNumber,
            String actionType,
            int points,
            String rewardReason,
            String verificationStatus,
            Instant createdAt
    ) {
        public static RewardTxDto from(RewardTransaction tx) {
            return new RewardTxDto(
                    tx.getId(),
                    tx.getComplaint().getComplaintNumber(),
                    tx.getActionType(),
                    tx.getPoints(),
                    tx.getRewardReason(),
                    tx.getVerificationStatus(),
                    tx.getCreatedAt()
            );
        }
    }

    public record AchievementDto(String name, int thresholdPoints, Instant achievedAt) {}

    public record CitizenRewardsSummaryDto(
            long totalPoints,
            String currentLevel,
            String nextLevel,
            long pointsToNextLevel,
            double progressPercent,
            long verifiedComplaintsCount,
            List<AchievementDto> badges,
            List<RewardTxDto> history
    ) {}

    public record LeaderboardEntryDto(
            String displayName,
            long totalPoints,
            long verifiedComplaintsCount,
            String achievementLevel
    ) {}

    @Transactional
    public void awardPoints(Long citizenId, Long complaintId, String actionType, String reason) {
        if (txRepo.existsByCitizenIdAndComplaintIdAndActionType(citizenId, complaintId, actionType)) {
            return;
        }
        RewardConfiguration config = configRepo.findByActionType(actionType).orElse(null);
        if (config == null || !config.isActive() || config.getPoints() <= 0) {
            return;
        }

        User citizen = userRepo.findById(citizenId).orElse(null);
        Complaint complaint = complaintRepo.findById(complaintId).orElse(null);
        if (citizen == null || complaint == null) return;

        RewardTransaction tx = new RewardTransaction();
        tx.setCitizen(citizen);
        tx.setComplaint(complaint);
        tx.setActionType(actionType);
        tx.setPoints(config.getPoints());
        tx.setRewardReason(reason != null ? reason : config.getDescription());
        tx.setVerificationStatus("VERIFIED");
        txRepo.save(tx);

        long total = txRepo.sumPointsByCitizenId(citizenId);
        checkAndUnlockAchievement(citizen, total, 100, "Active Citizen");
        checkAndUnlockAchievement(citizen, total, 300, "Community Helper");
        checkAndUnlockAchievement(citizen, total, 500, "Civic Champion");
        checkAndUnlockAchievement(citizen, total, 1000, "CivicTrack Star");
    }

    private void checkAndUnlockAchievement(User citizen, long totalPoints, int threshold, String name) {
        if (totalPoints >= threshold && !achieveRepo.existsByCitizenIdAndAchievementName(citizen.getId(), name)) {
            CitizenAchievement a = new CitizenAchievement();
            a.setCitizen(citizen);
            a.setAchievementName(name);
            a.setThresholdPoints(threshold);
            achieveRepo.save(a);
        }
    }

    @Transactional(readOnly = true)
    public CitizenRewardsSummaryDto getMyRewards(Long citizenId) {
        long total = txRepo.sumPointsByCitizenId(citizenId);
        long verifiedCount = txRepo.countVerifiedComplaintsByCitizenId(citizenId);
        List<AchievementDto> badges = achieveRepo.findByCitizenIdOrderByThresholdPointsAsc(citizenId)
                .stream().map(a -> new AchievementDto(a.getAchievementName(), a.getThresholdPoints(), a.getAchievedAt()))
                .toList();
        List<RewardTxDto> history = txRepo.findByCitizenIdOrderByCreatedAtDesc(citizenId)
                .stream().map(RewardTxDto::from).toList();

        String currentLevel = resolveLevel(total);
        String nextLevel = total < 100 ? "Active Citizen"
                : total < 300 ? "Community Helper"
                : total < 500 ? "Civic Champion"
                : total < 1000 ? "CivicTrack Star"
                : "Max Level Reached";
        long nextThreshold = total < 100 ? 100 : total < 300 ? 300 : total < 500 ? 500 : 1000;
        long pointsToNext = total >= 1000 ? 0 : Math.max(0, nextThreshold - total);
        double progress = total >= 1000 ? 100.0 : Math.min(100.0, Math.round((total * 1000.0 / nextThreshold)) / 10.0);

        return new CitizenRewardsSummaryDto(total, currentLevel, nextLevel, pointsToNext, progress, verifiedCount, badges, history);
    }

    @Transactional(readOnly = true)
    public List<LeaderboardEntryDto> getLeaderboard() {
        return userRepo.findByRoleOrderByCreatedAtDesc(Role.CITIZEN).stream()
                .map(u -> {
                    long pts = txRepo.sumPointsByCitizenId(u.getId());
                    long cnt = txRepo.countVerifiedComplaintsByCitizenId(u.getId());
                    return new LeaderboardEntryDto(u.getFullName(), pts, cnt, resolveLevel(pts));
                })
                .filter(e -> e.totalPoints() > 0)
                .sorted(Comparator.comparingLong(LeaderboardEntryDto::totalPoints).reversed())
                .limit(10)
                .toList();
    }

    public String resolveLevel(long total) {
        if (total >= 1000) return "CivicTrack Star";
        if (total >= 500) return "Civic Champion";
        if (total >= 300) return "Community Helper";
        if (total >= 100) return "Active Citizen";
        return "Starter";
    }

    public List<RewardConfiguration> getConfigurations() {
        return configRepo.findAll();
    }

    @Transactional
    public RewardConfiguration updateConfiguration(Long id, int points, boolean active) {
        RewardConfiguration cfg = configRepo.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Reward configuration not found"));
        cfg.setPoints(points);
        cfg.setActive(active);
        return configRepo.save(cfg);
    }

    @Transactional(readOnly = true)
    public List<RewardTxDto> getRecentTransactions() {
        return txRepo.findTop20ByOrderByCreatedAtDesc().stream().map(RewardTxDto::from).toList();
    }
}
