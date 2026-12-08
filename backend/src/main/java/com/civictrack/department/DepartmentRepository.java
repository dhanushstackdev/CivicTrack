package com.civictrack.department;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface DepartmentRepository extends JpaRepository<Department, Long> {
    List<Department> findByActiveTrueOrderByNameAsc();
    boolean existsByNameIgnoreCaseOrCodeIgnoreCase(String name, String code);
}
