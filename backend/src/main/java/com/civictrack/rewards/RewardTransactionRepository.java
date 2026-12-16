package com.civictrack.rewards;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import java.util.List;

public interface RewardTransactionRepository extends JpaRepository<RewardTransaction, Long> {
    boolean existsByCitizenIdAndComplaintIdAndActionType(Long citizenId, Long complaintId, String actionType);
    List<RewardTransaction> findByCitizenIdOrderByCreatedAtDesc(Long citizenId);
    List<RewardTransaction> findTop20ByOrderByCreatedAtDesc();

    @Query("SELECT COALESCE(SUM(r.points), 0) FROM RewardTransaction r WHERE r.citizen.id = :citizenId")
    long sumPointsByCitizenId(Long citizenId);

    @Query("SELECT COUNT(DISTINCT r.complaint.id) FROM RewardTransaction r WHERE r.citizen.id = :citizenId AND r.points > 0")
    long countVerifiedComplaintsByCitizenId(Long citizenId);
}
