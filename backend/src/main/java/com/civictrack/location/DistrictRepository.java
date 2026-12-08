package com.civictrack.location;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface DistrictRepository extends JpaRepository<District, Long> {
    List<District> findByActiveTrueOrderByNameAsc();
    boolean existsByNameIgnoreCaseOrCodeIgnoreCase(String name, String code);
}
