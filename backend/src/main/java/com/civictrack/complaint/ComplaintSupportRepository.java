package com.civictrack.complaint;

import org.springframework.data.jpa.repository.JpaRepository;

public interface ComplaintSupportRepository extends JpaRepository<ComplaintSupport, Long> {
    boolean existsByComplaintIdAndUserId(Long complaintId, Long userId);
}
