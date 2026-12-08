package com.civictrack.assignment;

import com.civictrack.common.ResourceNotFoundException;
import com.civictrack.complaint.Complaint;
import com.civictrack.complaint.ComplaintDtos.ComplaintSummaryDto;
import com.civictrack.complaint.ComplaintRepository;
import com.civictrack.complaint.ComplaintService;
import com.civictrack.complaint.ComplaintStateMachine;
import com.civictrack.complaint.ComplaintStatus;
import com.civictrack.officer.Officer;
import com.civictrack.officer.OfficerRepository;
import com.civictrack.user.Role;
import com.civictrack.user.User;
import com.civictrack.user.UserRepository;
import jakarta.validation.constraints.NotNull;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.temporal.ChronoUnit;

@Service
public class AssignmentService {

    private final AssignmentRepository assignmentRepository;
    private final ComplaintRepository complaintRepository;
    private final OfficerRepository officerRepository;
    private final UserRepository userRepository;
    private final ComplaintStateMachine stateMachine;
    private final ComplaintService complaintService;

    public AssignmentService(AssignmentRepository assignmentRepository,
                             ComplaintRepository complaintRepository,
                             OfficerRepository officerRepository,
                             UserRepository userRepository,
                             ComplaintStateMachine stateMachine,
                             ComplaintService complaintService) {
        this.assignmentRepository = assignmentRepository;
        this.complaintRepository = complaintRepository;
        this.officerRepository = officerRepository;
        this.userRepository = userRepository;
        this.stateMachine = stateMachine;
        this.complaintService = complaintService;
    }

    public record AssignComplaintRequest(
            @NotNull Long complaintId,
            @NotNull Long officerId,
            String notes
    ) {}

    @Transactional
    public ComplaintSummaryDto assignComplaint(Long adminUserId, AssignComplaintRequest req) {
        Complaint complaint = complaintRepository.findById(req.complaintId())
                .orElseThrow(() -> new ResourceNotFoundException("Complaint not found"));
        Officer officer = officerRepository.findById(req.officerId())
                .orElseThrow(() -> new ResourceNotFoundException("Officer not found"));
        User admin = userRepository.findById(adminUserId)
                .orElseThrow(() -> new ResourceNotFoundException("Admin user not found"));

        ComplaintStatus previousStatus = complaint.getStatus();
        if (previousStatus != ComplaintStatus.ASSIGNED) {
            stateMachine.validateTransition(previousStatus, ComplaintStatus.ASSIGNED, Role.ADMIN);
        }

        assignmentRepository.findByComplaintIdAndActiveTrue(complaint.getId())
                .ifPresent(existing -> {
                    existing.setActive(false);
                    assignmentRepository.save(existing);
                });

        Assignment assignment = new Assignment();
        assignment.setComplaint(complaint);
        assignment.setOfficer(officer);
        assignment.setAssignedBy(admin);
        assignment.setDueAt(Instant.now().plus(complaint.getCategory().getDefaultSlaHours(), ChronoUnit.HOURS));
        assignment.setNotes(req.notes());
        assignmentRepository.save(assignment);

        complaint.setStatus(ComplaintStatus.ASSIGNED);
        Complaint saved = complaintRepository.save(complaint);

        String remark = "Assigned to " + officer.getUser().getFullName() + " (" + officer.getEmployeeCode() + ")"
                + (req.notes() != null && !req.notes().isBlank() ? " — " + req.notes() : "");
        complaintService.recordHistory(saved, admin, previousStatus, ComplaintStatus.ASSIGNED, remark);

        return ComplaintSummaryDto.from(saved);
    }
}
