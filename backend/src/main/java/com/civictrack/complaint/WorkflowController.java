package com.civictrack.complaint;

import com.civictrack.assignment.AssignmentRepository;
import com.civictrack.common.ResourceNotFoundException;
import com.civictrack.complaint.ComplaintDtos.ComplaintSummaryDto;
import com.civictrack.rewards.RewardService;
import com.civictrack.security.UserPrincipal;
import com.civictrack.user.Role;
import com.civictrack.user.User;
import com.civictrack.user.UserRepository;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.Instant;

@RestController
@RequestMapping("/api/complaints")
public class WorkflowController {

    private final ComplaintRepository complaintRepository;
    private final AssignmentRepository assignmentRepository;
    private final UserRepository userRepository;
    private final ComplaintStateMachine stateMachine;
    private final ComplaintService complaintService;
    private final RewardService rewardService;

    public WorkflowController(ComplaintRepository complaintRepository,
                              AssignmentRepository assignmentRepository,
                              UserRepository userRepository,
                              ComplaintStateMachine stateMachine,
                              ComplaintService complaintService,
                              RewardService rewardService) {
        this.complaintRepository = complaintRepository;
        this.assignmentRepository = assignmentRepository;
        this.userRepository = userRepository;
        this.stateMachine = stateMachine;
        this.complaintService = complaintService;
        this.rewardService = rewardService;
    }

    public record UpdateStatusRequest(
            @NotNull ComplaintStatus status,
            @NotBlank(message = "Remarks are required") String remarks
    ) {}

    public record ReopenRequest(
            @NotBlank(message = "Reason for reopening is required") String remarks
    ) {}

    @PatchMapping("/{id}/status")
    @PreAuthorize("hasAnyRole('OFFICER', 'ADMIN')")
    @Transactional
    public ComplaintSummaryDto updateStatus(
            @PathVariable Long id,
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody UpdateStatusRequest req) {
        Complaint complaint = complaintRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Complaint not found"));

        if (principal.getRole() == Role.OFFICER) {
            var activeAssignment = assignmentRepository.findByComplaintIdAndActiveTrue(id)
                    .orElseThrow(() -> new AccessDeniedException("Complaint is not assigned to you"));
            if (!activeAssignment.getOfficer().getUser().getId().equals(principal.getId())) {
                throw new AccessDeniedException("Complaint is not assigned to you");
            }
        }

        ComplaintStatus from = complaint.getStatus();
        stateMachine.validateTransition(from, req.status(), principal.getRole());

        complaint.setStatus(req.status());
        if (req.status() == ComplaintStatus.RESOLVED) {
            complaint.setResolvedAt(Instant.now());
        } else if (req.status() == ComplaintStatus.CLOSED) {
            complaint.setClosedAt(Instant.now());
        }

        User actor = userRepository.findById(principal.getId())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        Complaint saved = complaintRepository.save(complaint);
        complaintService.recordHistory(saved, actor, from, req.status(), req.remarks().trim());
        if (req.status() == ComplaintStatus.RESOLVED) {
            rewardService.awardPoints(
                    saved.getCitizen().getId(),
                    saved.getId(),
                    "OFFICER_VERIFIED",
                    "Complaint verified and resolved by officer"
            );
        }
        return ComplaintSummaryDto.from(saved);
    }

    @PostMapping("/{id}/confirm")
    @PreAuthorize("hasRole('CITIZEN')")
    @Transactional
    public ComplaintSummaryDto confirmResolution(
            @PathVariable Long id,
            @AuthenticationPrincipal UserPrincipal principal) {
        Complaint complaint = complaintRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Complaint not found"));
        if (!complaint.getCitizen().getId().equals(principal.getId())) {
            throw new AccessDeniedException("Only the submitting citizen can confirm resolution");
        }
        ComplaintStatus from = complaint.getStatus();
        stateMachine.validateTransition(from, ComplaintStatus.CLOSED, Role.CITIZEN);

        complaint.setStatus(ComplaintStatus.CLOSED);
        complaint.setClosedAt(Instant.now());
        User citizen = userRepository.findById(principal.getId()).orElseThrow();
        Complaint saved = complaintRepository.save(complaint);
        complaintService.recordHistory(saved, citizen, from, ComplaintStatus.CLOSED, "Resolution confirmed by citizen");
        rewardService.awardPoints(
                citizen.getId(),
                saved.getId(),
                "CITIZEN_CONFIRMED_REPAIR",
                "Citizen confirmed successful repair"
        );
        return ComplaintSummaryDto.from(saved);
    }

    @PostMapping("/{id}/reopen")
    @PreAuthorize("hasRole('CITIZEN')")
    @Transactional
    public ComplaintSummaryDto reopenComplaint(
            @PathVariable Long id,
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody ReopenRequest req) {
        Complaint complaint = complaintRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Complaint not found"));
        if (!complaint.getCitizen().getId().equals(principal.getId())) {
            throw new AccessDeniedException("Only the submitting citizen can reopen this complaint");
        }
        ComplaintStatus from = complaint.getStatus();
        stateMachine.validateTransition(from, ComplaintStatus.REOPENED, Role.CITIZEN);

        complaint.setStatus(ComplaintStatus.REOPENED);
        User citizen = userRepository.findById(principal.getId()).orElseThrow();
        Complaint saved = complaintRepository.save(complaint);
        complaintService.recordHistory(saved, citizen, from, ComplaintStatus.REOPENED, req.remarks().trim());
        return ComplaintSummaryDto.from(saved);
    }
}
