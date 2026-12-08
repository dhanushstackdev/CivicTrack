package com.civictrack.complaint;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

import java.util.List;
import java.util.Optional;

public interface ComplaintRepository extends JpaRepository<Complaint, Long>, JpaSpecificationExecutor<Complaint> {
    Optional<Complaint> findByComplaintNumberIgnoreCase(String complaintNumber);
    Page<Complaint> findByCitizenIdOrderByCreatedAtDesc(Long citizenId, Pageable pageable);
    Page<Complaint> findByDistrictIdOrderBySupportCountDescCreatedAtDesc(Long districtId, Pageable pageable);
    Page<Complaint> findAllByOrderByCreatedAtDesc(Pageable pageable);
    long countByCitizenId(Long citizenId);
    long countByCitizenIdAndStatus(Long citizenId, ComplaintStatus status);
    long countByStatus(ComplaintStatus status);
    List<Complaint> findTop10ByOrderByCreatedAtDesc();
}
