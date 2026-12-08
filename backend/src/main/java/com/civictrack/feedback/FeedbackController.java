package com.civictrack.feedback;

import com.civictrack.common.BadRequestException;
import com.civictrack.common.ResourceNotFoundException;
import com.civictrack.complaint.Complaint;
import com.civictrack.complaint.ComplaintRepository;
import com.civictrack.complaint.ComplaintStatus;
import com.civictrack.security.UserPrincipal;
import com.civictrack.user.User;
import com.civictrack.user.UserRepository;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.Instant;

@RestController
@RequestMapping("/api/complaints")
public class FeedbackController {

    private final FeedbackRepository feedbackRepository;
    private final ComplaintRepository complaintRepository;
    private final UserRepository userRepository;

    public FeedbackController(FeedbackRepository feedbackRepository,
                              ComplaintRepository complaintRepository,
                              UserRepository userRepository) {
        this.feedbackRepository = feedbackRepository;
        this.complaintRepository = complaintRepository;
        this.userRepository = userRepository;
    }

    public record CreateFeedbackRequest(
            @Min(1) @Max(5) int rating,
            String comments
    ) {}

    public record FeedbackDto(Long id, int rating, String comments, Instant createdAt) {
        public static FeedbackDto from(Feedback f) {
            return new FeedbackDto(f.getId(), f.getRating(), f.getComments(), f.getCreatedAt());
        }
    }

    @PostMapping("/{id}/feedback")
    @PreAuthorize("hasRole('CITIZEN')")
    @Transactional
    public ResponseEntity<FeedbackDto> submitFeedback(
            @PathVariable Long id,
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody CreateFeedbackRequest req) {
        Complaint complaint = complaintRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Complaint not found"));
        if (!complaint.getCitizen().getId().equals(principal.getId())) {
            throw new AccessDeniedException("Only the submitting citizen can provide feedback");
        }
        if (complaint.getStatus() != ComplaintStatus.RESOLVED && complaint.getStatus() != ComplaintStatus.CLOSED) {
            throw new BadRequestException("Feedback can only be submitted after complaint is RESOLVED or CLOSED");
        }
        if (feedbackRepository.existsByComplaintId(id)) {
            throw new BadRequestException("Feedback has already been submitted for this complaint");
        }

        User citizen = userRepository.findById(principal.getId()).orElseThrow();
        Feedback feedback = new Feedback();
        feedback.setComplaint(complaint);
        feedback.setCitizen(citizen);
        feedback.setRating(req.rating());
        feedback.setComments(req.comments());

        return ResponseEntity.status(HttpStatus.CREATED).body(FeedbackDto.from(feedbackRepository.save(feedback)));
    }
}
