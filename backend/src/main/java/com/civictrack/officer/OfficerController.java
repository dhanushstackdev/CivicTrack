package com.civictrack.officer;

import com.civictrack.assignment.Assignment;
import com.civictrack.assignment.AssignmentRepository;
import com.civictrack.common.BadRequestException;
import com.civictrack.common.ResourceNotFoundException;
import com.civictrack.complaint.Complaint;
import com.civictrack.complaint.ComplaintDtos.ComplaintMediaDto;
import com.civictrack.complaint.ComplaintDtos.ComplaintSummaryDto;
import com.civictrack.complaint.ComplaintRepository;
import com.civictrack.complaint.ComplaintStatus;
import com.civictrack.complaint.PriorityLevel;
import com.civictrack.media.ComplaintMedia;
import com.civictrack.media.ComplaintMediaRepository;
import com.civictrack.media.FileStorageService;
import com.civictrack.media.MediaStage;
import com.civictrack.security.UserPrincipal;
import com.civictrack.user.User;
import com.civictrack.user.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/api/officer")
@PreAuthorize("hasRole('OFFICER')")
public class OfficerController {

    private final OfficerRepository officerRepository;
    private final AssignmentRepository assignmentRepository;
    private final ComplaintRepository complaintRepository;
    private final ComplaintMediaRepository mediaRepository;
    private final UserRepository userRepository;
    private final FileStorageService fileStorageService;

    public OfficerController(OfficerRepository officerRepository,
                             AssignmentRepository assignmentRepository,
                             ComplaintRepository complaintRepository,
                             ComplaintMediaRepository mediaRepository,
                             UserRepository userRepository,
                             FileStorageService fileStorageService) {
        this.officerRepository = officerRepository;
        this.assignmentRepository = assignmentRepository;
        this.complaintRepository = complaintRepository;
        this.mediaRepository = mediaRepository;
        this.userRepository = userRepository;
        this.fileStorageService = fileStorageService;
    }

    @GetMapping("/complaints")
    @Transactional(readOnly = true)
    public List<ComplaintSummaryDto> assignedComplaints(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestParam(required = false) Long categoryId,
            @RequestParam(required = false) Long districtId,
            @RequestParam(required = false) PriorityLevel priority,
            @RequestParam(required = false) ComplaintStatus status) {
        Officer officer = officerRepository.findByUserId(principal.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Officer profile not found"));

        return assignmentRepository.findByOfficerIdAndActiveTrueOrderByAssignedAtDesc(officer.getId())
                .stream()
                .map(Assignment::getComplaint)
                .filter(c -> categoryId == null || c.getCategory().getId().equals(categoryId))
                .filter(c -> districtId == null || c.getDistrict().getId().equals(districtId))
                .filter(c -> priority == null || c.getPriority() == priority)
                .filter(c -> status == null || c.getStatus() == status)
                .map(ComplaintSummaryDto::from)
                .toList();
    }

    @PostMapping(value = "/complaints/{id}/media", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @Transactional
    public ResponseEntity<ComplaintMediaDto> uploadRepairMedia(
            @PathVariable Long id,
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestParam MediaStage stage,
            @RequestPart("file") MultipartFile file) {
        if (stage != MediaStage.BEFORE_REPAIR && stage != MediaStage.AFTER_REPAIR) {
            throw new BadRequestException("Officers can only upload BEFORE_REPAIR or AFTER_REPAIR media");
        }
        Assignment assignment = assignmentRepository.findByComplaintIdAndActiveTrue(id)
                .orElseThrow(() -> new AccessDeniedException("Complaint is not assigned to you"));
        if (!assignment.getOfficer().getUser().getId().equals(principal.getId())) {
            throw new AccessDeniedException("Complaint is not assigned to you");
        }

        Complaint complaint = complaintRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Complaint not found"));
        User officerUser = userRepository.findById(principal.getId()).orElseThrow();

        String path = fileStorageService.storeImage(file, "repairs");
        ComplaintMedia media = new ComplaintMedia();
        media.setComplaint(complaint);
        media.setUploadedBy(officerUser);
        media.setMediaStage(stage);
        media.setFileName(file.getOriginalFilename() != null ? file.getOriginalFilename() : "repair.jpg");
        media.setFilePath(path);
        media.setContentType(file.getContentType());
        media.setFileSizeBytes(file.getSize());

        return ResponseEntity.status(HttpStatus.CREATED).body(ComplaintMediaDto.from(mediaRepository.save(media)));
    }
}
