package com.civictrack.heatmap;

import com.civictrack.assignment.Assignment;
import com.civictrack.assignment.AssignmentRepository;
import com.civictrack.common.ResourceNotFoundException;
import com.civictrack.complaint.Complaint;
import com.civictrack.complaint.ComplaintRepository;
import com.civictrack.complaint.ComplaintStatus;
import com.civictrack.complaint.PriorityLevel;
import com.civictrack.officer.Officer;
import com.civictrack.officer.OfficerRepository;
import com.civictrack.security.UserPrincipal;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneOffset;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/heatmap")
public class HeatmapController {

    private final ComplaintRepository complaintRepository;
    private final OfficerRepository officerRepository;
    private final AssignmentRepository assignmentRepository;

    public HeatmapController(ComplaintRepository complaintRepository,
                               OfficerRepository officerRepository,
                               AssignmentRepository assignmentRepository) {
        this.complaintRepository = complaintRepository;
        this.officerRepository = officerRepository;
        this.assignmentRepository = assignmentRepository;
    }

    public record HeatmapPointDto(
            Long id,
            String complaintNumber,
            String title,
            String categoryName,
            String districtName,
            String townName,
            String wardLabel,
            ComplaintStatus status,
            PriorityLevel priority,
            BigDecimal latitude,
            BigDecimal longitude,
            Instant createdAt
    ) {
        public static HeatmapPointDto from(Complaint c) {
            return new HeatmapPointDto(
                    c.getId(),
                    c.getComplaintNumber(),
                    c.getTitle(),
                    c.getCategory().getName(),
                    c.getDistrict().getName(),
                    c.getTown().getName(),
                    "Ward " + c.getWard().getWardNumber() + " - " + c.getWard().getWardName(),
                    c.getStatus(),
                    c.getPriority(),
                    c.getLatitude(),
                    c.getLongitude(),
                    c.getCreatedAt()
            );
        }
    }

    public record AdminHeatmapResponse(
            long totalComplaints,
            long pendingComplaints,
            long highDensityAreas,
            long resolvedComplaints,
            List<HeatmapPointDto> points
    ) {}

    @GetMapping("/public")
    @Transactional(readOnly = true)
    public List<HeatmapPointDto> publicHeatmap(
            @RequestParam(required = false) Long districtId,
            @RequestParam(required = false) Long townId,
            @RequestParam(required = false) Long wardId,
            @RequestParam(required = false) Long categoryId,
            @RequestParam(required = false) ComplaintStatus status,
            @RequestParam(required = false) LocalDate fromDate,
            @RequestParam(required = false) LocalDate toDate) {
        return filterComplaints(complaintRepository.findAll(), districtId, townId, wardId, categoryId, status, fromDate, toDate)
                .stream()
                .filter(c -> c.getStatus() != ComplaintStatus.REJECTED)
                .map(HeatmapPointDto::from)
                .toList();
    }

    @GetMapping("/officer")
    @PreAuthorize("hasRole('OFFICER')")
    @Transactional(readOnly = true)
    public List<HeatmapPointDto> officerHeatmap(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestParam(required = false) Long categoryId,
            @RequestParam(required = false) ComplaintStatus status,
            @RequestParam(required = false) LocalDate fromDate,
            @RequestParam(required = false) LocalDate toDate) {
        Officer officer = officerRepository.findByUserId(principal.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Officer profile not found"));

        List<Complaint> assigned = assignmentRepository.findByOfficerIdAndActiveTrueOrderByAssignedAtDesc(officer.getId())
                .stream().map(Assignment::getComplaint).toList();

        return filterComplaints(assigned, null, null, null, categoryId, status, fromDate, toDate)
                .stream().map(HeatmapPointDto::from).toList();
    }

    @GetMapping("/admin")
    @PreAuthorize("hasRole('ADMIN')")
    @Transactional(readOnly = true)
    public AdminHeatmapResponse adminHeatmap(
            @RequestParam(required = false) Long districtId,
            @RequestParam(required = false) Long townId,
            @RequestParam(required = false) Long wardId,
            @RequestParam(required = false) Long categoryId,
            @RequestParam(required = false) ComplaintStatus status,
            @RequestParam(required = false) LocalDate fromDate,
            @RequestParam(required = false) LocalDate toDate) {
        List<Complaint> filtered = filterComplaints(
                complaintRepository.findAll(), districtId, townId, wardId, categoryId, status, fromDate, toDate);

        long total = filtered.size();
        long resolved = filtered.stream()
                .filter(c -> c.getStatus() == ComplaintStatus.RESOLVED || c.getStatus() == ComplaintStatus.CLOSED)
                .count();
        long pending = filtered.stream()
                .filter(c -> c.getStatus() == ComplaintStatus.SUBMITTED
                        || c.getStatus() == ComplaintStatus.UNDER_REVIEW
                        || c.getStatus() == ComplaintStatus.ASSIGNED
                        || c.getStatus() == ComplaintStatus.IN_PROGRESS
                        || c.getStatus() == ComplaintStatus.REOPENED)
                .count();

        Map<Long, Long> byWard = filtered.stream()
                .collect(Collectors.groupingBy(c -> c.getWard().getId(), Collectors.counting()));
        long highDensity = byWard.values().stream().filter(cnt -> cnt >= 3).count();

        return new AdminHeatmapResponse(
                total,
                pending,
                highDensity,
                resolved,
                filtered.stream().map(HeatmapPointDto::from).toList()
        );
    }

    private List<Complaint> filterComplaints(List<Complaint> source,
                                             Long districtId,
                                             Long townId,
                                             Long wardId,
                                             Long categoryId,
                                             ComplaintStatus status,
                                             LocalDate fromDate,
                                             LocalDate toDate) {
        Instant fromInstant = fromDate != null ? fromDate.atStartOfDay().toInstant(ZoneOffset.UTC) : null;
        Instant toInstant = toDate != null ? toDate.plusDays(1).atStartOfDay().toInstant(ZoneOffset.UTC) : null;

        return source.stream()
                .filter(c -> isValidCoordinate(c.getLatitude(), c.getLongitude()))
                .filter(c -> districtId == null || c.getDistrict().getId().equals(districtId))
                .filter(c -> townId == null || c.getTown().getId().equals(townId))
                .filter(c -> wardId == null || c.getWard().getId().equals(wardId))
                .filter(c -> categoryId == null || c.getCategory().getId().equals(categoryId))
                .filter(c -> status == null || c.getStatus() == status)
                .filter(c -> fromInstant == null || !c.getCreatedAt().isBefore(fromInstant))
                .filter(c -> toInstant == null || c.getCreatedAt().isBefore(toInstant))
                .toList();
    }

    private boolean isValidCoordinate(BigDecimal lat, BigDecimal lon) {
        if (lat == null || lon == null) return false;
        double dLat = lat.doubleValue();
        double dLon = lon.doubleValue();
        if (dLat == 0.0 && dLon == 0.0) return false;
        return dLat >= -90.0 && dLat <= 90.0 && dLon >= -180.0 && dLon <= 180.0;
    }
}
