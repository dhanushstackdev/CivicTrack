package com.civictrack.complaint;

import com.civictrack.complaint.ComplaintDtos.*;
import com.civictrack.security.UserPrincipal;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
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
@RequestMapping("/api/complaints")
public class ComplaintController {

    private final ComplaintService complaintService;

    public ComplaintController(ComplaintService complaintService) {
        this.complaintService = complaintService;
    }

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize("hasRole('CITIZEN')")
    public ResponseEntity<ComplaintSummaryDto> create(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestPart("data") CreateComplaintRequest data,
            @RequestPart(value = "files", required = false) List<MultipartFile> files) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(complaintService.createComplaint(principal.getId(), data, files));
    }

    @GetMapping("/my")
    @PreAuthorize("hasRole('CITIZEN')")
    public Page<ComplaintSummaryDto> myComplaints(
            @AuthenticationPrincipal UserPrincipal principal,
            @PageableDefault(size = 10) Pageable pageable) {
        return complaintService.getMyComplaints(principal.getId(), pageable);
    }

    @GetMapping("/community")
    @PreAuthorize("hasRole('CITIZEN')")
    public Page<ComplaintSummaryDto> communityComplaints(
            @RequestParam(required = false) Long districtId,
            @PageableDefault(size = 10) Pageable pageable) {
        return complaintService.getCommunityComplaints(districtId, pageable);
    }

    @GetMapping("/{id}")
    public ComplaintDetailDto getDetail(
            @PathVariable Long id,
            @AuthenticationPrincipal UserPrincipal principal) {
        return complaintService.getComplaintDetail(id, principal.getId(), principal.getRole());
    }

    @GetMapping("/track/{complaintNumber}")
    public PublicTrackDto track(@PathVariable String complaintNumber) {
        return complaintService.trackByComplaintNumber(complaintNumber);
    }

    @PostMapping("/{id}/support")
    @PreAuthorize("hasRole('CITIZEN')")
    public ComplaintSummaryDto support(
            @PathVariable Long id,
            @AuthenticationPrincipal UserPrincipal principal) {
        return complaintService.supportComplaint(id, principal.getId());
    }
}
