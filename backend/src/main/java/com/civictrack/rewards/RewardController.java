package com.civictrack.rewards;

import com.civictrack.common.ResourceNotFoundException;
import com.civictrack.complaint.Complaint;
import com.civictrack.complaint.ComplaintRepository;
import com.civictrack.rewards.RewardService.CitizenRewardsSummaryDto;
import com.civictrack.rewards.RewardService.LeaderboardEntryDto;
import com.civictrack.rewards.RewardService.RewardTxDto;
import com.civictrack.security.UserPrincipal;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
public class RewardController {

    private final RewardService rewardService;
    private final ComplaintRepository complaintRepository;

    public RewardController(RewardService rewardService, ComplaintRepository complaintRepository) {
        this.rewardService = rewardService;
        this.complaintRepository = complaintRepository;
    }

    public record UpdateConfigRequest(@Min(0) int points, boolean active) {}
    public record AwardEvidenceRequest(@NotNull Long complaintId, String reason) {}

    @GetMapping("/api/rewards/my")
    @PreAuthorize("hasRole('CITIZEN')")
    public CitizenRewardsSummaryDto myRewards(@AuthenticationPrincipal UserPrincipal principal) {
        return rewardService.getMyRewards(principal.getId());
    }

    @GetMapping("/api/rewards/leaderboard")
    public List<LeaderboardEntryDto> leaderboard() {
        return rewardService.getLeaderboard();
    }

    @GetMapping("/api/admin/rewards/configs")
    @PreAuthorize("hasRole('ADMIN')")
    public List<RewardConfiguration> configs() {
        return rewardService.getConfigurations();
    }

    @PatchMapping("/api/admin/rewards/configs/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public RewardConfiguration updateConfig(@PathVariable Long id, @Valid @RequestBody UpdateConfigRequest req) {
        return rewardService.updateConfiguration(id, req.points(), req.active());
    }

    @GetMapping("/api/admin/rewards/transactions")
    @PreAuthorize("hasRole('ADMIN')")
    public List<RewardTxDto> recentTransactions() {
        return rewardService.getRecentTransactions();
    }

    @PostMapping("/api/admin/rewards/award-evidence")
    @PreAuthorize("hasRole('ADMIN')")
    public void awardEvidence(@Valid @RequestBody AwardEvidenceRequest req) {
        Complaint c = complaintRepository.findById(req.complaintId())
                .orElseThrow(() -> new ResourceNotFoundException("Complaint not found"));
        rewardService.awardPoints(
                c.getCitizen().getId(),
                c.getId(),
                "ADMIN_EVIDENCE_ACCEPTED",
                req.reason() != null && !req.reason().isBlank() ? req.reason() : "Useful additional evidence accepted by Admin"
        );
    }
}
