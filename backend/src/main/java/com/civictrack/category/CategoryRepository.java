package com.civictrack.category;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface CategoryRepository extends JpaRepository<Category, Long> {
    List<Category> findByActiveTrueOrderByNameAsc();
    Optional<Category> findByCodeIgnoreCase(String code);
    boolean existsByNameIgnoreCaseOrCodeIgnoreCase(String name, String code);
}
