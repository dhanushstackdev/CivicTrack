package com.civictrack.dashboard;

import com.civictrack.assignment.Assignment;
import com.civictrack.assignment.AssignmentRepository;
import com.civictrack.common.ResourceNotFoundException;
import com.civictrack.complaint.Complaint;
import com.civictrack.complaint.ComplaintDtos.ComplaintSummaryDto;
import com.civictrack.complaint.ComplaintRepository;
import com.civictrack.complaint.ComplaintStatus;
import com.civictrack.location.District;
import com.civictrack.location.DistrictRepository;
import com.civictrack.officer.Officer;
import com.civictrack.officer.OfficerRepository;
import com.civictrack.security.UserPrincipal;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.EnumMap;
import java.util.List;
import java.util.Map;

@RestController
public class DashboardController {

    private final ComplaintRepository complaintRepository;
    private final DistrictRepository districtRepository;
    private final OfficerRepository officerRepository;
    private final AssignmentRepository assignmentRepository;

    public DashboardController(ComplaintRepository complaintRepository,
                               DistrictRepository districtRepository,
                               OfficerRepository officerRepository,
                               AssignmentRepository assignmentRepository) {
        this.complaintRepository = complaintRepository;
        this.districtRepository = districtRepository;
        this.officerRepository = officerRepository;
        this.assignmentRepository = assignmentRepository;
    }

    public record CitizenDashboardDto(
            long totalSubmitted,
            long inProgressCount,
            long resolvedCount,
            long closedCount
    ) {}

    public record OfficerDashboardDto(
            String fullName,
            String employeeCode,
            String departmentName,
            String designation,
            String districtName,
            long totalAssigned,
            long pendingCount,
            long inProgressCount,
            long resolvedCount
    ) {}

    public record DistrictReportDto(
            Long districtId,
            String districtName,
            String districtCode,
            long totalComplaints,
            long unresolvedCount,
            long resolvedOrClosedCount
    ) {}

    public record AdminDashboardDto(
            long totalComplaints,
            long unresolvedComplaints,
            long resolvedOrClosedComplaints,
            Map<ComplaintStatus, Long> statusBreakdown,
            List<ComplaintSummaryDto> recentComplaints
    ) {}

    @GetMapping("/api/citizen/dashboard")
    @PreAuthorize("hasRole('CITIZEN')")
    public CitizenDashboardDto citizenDashboard(@AuthenticationPrincipal UserPrincipal principal) {
        Long id = principal.getId();
        return new CitizenDashboardDto(
                complaintRepository.countByCitizenId(id),
                complaintRepository.countByCitizenIdAndStatus(id, ComplaintStatus.IN_PROGRESS)
                        + complaintRepository.countByCitizenIdAndStatus(id, ComplaintStatus.ASSIGNED),
                complaintRepository.countByCitizenIdAndStatus(id, ComplaintStatus.RESOLVED),
                complaintRepository.countByCitizenIdAndStatus(id, ComplaintStatus.CLOSED)
        );
    }

    @GetMapping("/api/officer/dashboard")
    @PreAuthorize("hasRole('OFFICER')")
    @Transactional(readOnly = true)
    public OfficerDashboardDto officerDashboard(@AuthenticationPrincipal UserPrincipal principal) {
        Officer officer = officerRepository.findByUserId(principal.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Officer profile not found"));
        List<Complaint> assigned = assignmentRepository.findByOfficerIdAndActiveTrueOrderByAssignedAtDesc(officer.getId())
                .stream().map(Assignment::getComplaint).toList();
        long pending = assigned.stream().filter(c ->
                c.getStatus() == ComplaintStatus.ASSIGNED
                        || c.getStatus() == ComplaintStatus.UNDER_REVIEW
                        || c.getStatus() == ComplaintStatus.REOPENED).count();
        long inProgress = assigned.stream().filter(c -> c.getStatus() == ComplaintStatus.IN_PROGRESS).count();
        long resolved = assigned.stream().filter(c -> c.getStatus() == ComplaintStatus.RESOLVED || c.getStatus() == ComplaintStatus.CLOSED).count();
        return new OfficerDashboardDto(
                officer.getUser().getFullName(),
                officer.getEmployeeCode(),
                officer.getDepartment().getName(),
                officer.getDesignation(),
                officer.getDistrict().getName(),
                assigned.size(),
                pending,
                inProgress,
                resolved
        );
    }

    @GetMapping("/api/admin/dashboard")
    @PreAuthorize("hasRole('ADMIN')")
    @Transactional(readOnly = true)
    public AdminDashboardDto adminDashboard() {
        long total = complaintRepository.count();
        long resolved = complaintRepository.countByStatus(ComplaintStatus.RESOLVED)
                + complaintRepository.countByStatus(ComplaintStatus.CLOSED);
        long rejected = complaintRepository.countByStatus(ComplaintStatus.REJECTED);
        long unresolved = Math.max(0, total - resolved - rejected);

        Map<ComplaintStatus, Long> breakdown = new EnumMap<>(ComplaintStatus.class);
        for (ComplaintStatus s : ComplaintStatus.values()) {
            breakdown.put(s, complaintRepository.countByStatus(s));
        }
        List<ComplaintSummaryDto> recent = complaintRepository.findTop10ByOrderByCreatedAtDesc()
                .stream().map(ComplaintSummaryDto::from).toList();

        return new AdminDashboardDto(total, unresolved, resolved, breakdown, recent);
    }

    @GetMapping("/api/admin/reports/districts")
    @PreAuthorize("hasRole('ADMIN')")
    @Transactional(readOnly = true)
    public List<DistrictReportDto> districtReports() {
        List<Complaint> all = complaintRepository.findAll();
        List<District> districts = districtRepository.findByActiveTrueOrderByNameAsc();

        return districts.stream().map(d -> {
            List<Complaint> dc = all.stream().filter(c -> c.getDistrict().getId().equals(d.getId())).toList();
            long resolved = dc.stream()
                    .filter(c -> c.getStatus() == ComplaintStatus.RESOLVED || c.getStatus() == ComplaintStatus.CLOSED)
                    .count();
            long rejected = dc.stream().filter(c -> c.getStatus() == ComplaintStatus.REJECTED).count();
            long unresolved = Math.max(0, dc.size() - resolved - rejected);
            return new DistrictReportDto(d.getId(), d.getName(), d.getCode(), dc.size(), unresolved, resolved);
        }).toList();
    }
}
