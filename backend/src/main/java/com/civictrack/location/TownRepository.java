package com.civictrack.location;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface TownRepository extends JpaRepository<Town, Long> {
    List<Town> findByDistrictIdAndActiveTrueOrderByNameAsc(Long districtId);
    List<Town> findAllByOrderByNameAsc();
}
