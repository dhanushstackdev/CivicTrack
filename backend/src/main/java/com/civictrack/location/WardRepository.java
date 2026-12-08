package com.civictrack.location;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface WardRepository extends JpaRepository<Ward, Long> {
    List<Ward> findByTownIdAndActiveTrueOrderByWardNumberAsc(Long townId);
}
