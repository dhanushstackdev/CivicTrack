package com.civictrack.category;

import com.civictrack.common.BadRequestException;
import com.civictrack.common.ResourceNotFoundException;
import com.civictrack.department.Department;
import com.civictrack.department.DepartmentRepository;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
public class CategoryController {

    private final CategoryRepository categoryRepository;
    private final DepartmentRepository departmentRepository;

    public CategoryController(CategoryRepository categoryRepository, DepartmentRepository departmentRepository) {
        this.categoryRepository = categoryRepository;
        this.departmentRepository = departmentRepository;
    }

    public record CategoryDto(
            Long id,
            Long departmentId,
            String departmentName,
            String name,
            String code,
            int defaultSlaHours,
            String description,
            boolean active
    ) {
        public static CategoryDto from(Category c) {
            return new CategoryDto(
                    c.getId(),
                    c.getDepartment().getId(),
                    c.getDepartment().getName(),
                    c.getName(),
                    c.getCode(),
                    c.getDefaultSlaHours(),
                    c.getDescription(),
                    c.isActive()
            );
        }
    }

    public record CreateCategoryRequest(
            @NotNull Long departmentId,
            @NotBlank @Size(max = 120) String name,
            @NotBlank @Size(max = 30) String code,
            @Min(1) int defaultSlaHours,
            @Size(max = 500) String description
    ) {}

    @GetMapping("/api/categories")
    @Transactional(readOnly = true)
    public List<CategoryDto> listActive() {
        return categoryRepository.findByActiveTrueOrderByNameAsc().stream().map(CategoryDto::from).toList();
    }

    @PostMapping("/api/admin/categories")
    @PreAuthorize("hasRole('ADMIN')")
    @Transactional
    public ResponseEntity<CategoryDto> create(@Valid @RequestBody CreateCategoryRequest req) {
        if (categoryRepository.existsByNameIgnoreCaseOrCodeIgnoreCase(req.name().trim(), req.code().trim())) {
            throw new BadRequestException("Category name or code already exists");
        }
        Department dept = departmentRepository.findById(req.departmentId())
                .orElseThrow(() -> new ResourceNotFoundException("Department not found"));
        Category c = new Category();
        c.setDepartment(dept);
        c.setName(req.name().trim());
        c.setCode(req.code().trim().toUpperCase());
        c.setDefaultSlaHours(req.defaultSlaHours());
        c.setDescription(req.description());
        return ResponseEntity.status(HttpStatus.CREATED).body(CategoryDto.from(categoryRepository.save(c)));
    }
}
