package com.civictrack.officer;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface OfficerRepository extends JpaRepository<Officer, Long> {
    Optional<Officer> findByUserId(Long userId);
    List<Officer> findByActiveTrueOrderByUserFullNameAsc();
    List<Officer> findByDistrictIdAndActiveTrue(Long districtId);
    boolean existsByEmployeeCodeIgnoreCase(String employeeCode);
}
