package com.civictrack.assignment;

import com.civictrack.assignment.AssignmentService.AssignComplaintRequest;
import com.civictrack.complaint.ComplaintDtos.ComplaintSummaryDto;
import com.civictrack.security.UserPrincipal;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/admin/assignments")
@PreAuthorize("hasRole('ADMIN')")
public class AdminAssignmentController {

    private final AssignmentService assignmentService;

    public AdminAssignmentController(AssignmentService assignmentService) {
        this.assignmentService = assignmentService;
    }

    @PostMapping
    public ResponseEntity<ComplaintSummaryDto> assign(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody AssignComplaintRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(assignmentService.assignComplaint(principal.getId(), request));
    }
}
