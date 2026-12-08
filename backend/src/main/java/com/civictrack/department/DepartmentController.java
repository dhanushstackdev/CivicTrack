package com.civictrack.department;

import com.civictrack.common.BadRequestException;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
public class DepartmentController {

    private final DepartmentRepository departmentRepository;

    public DepartmentController(DepartmentRepository departmentRepository) {
        this.departmentRepository = departmentRepository;
    }

    public record DepartmentDto(Long id, String name, String code, String description, boolean active) {
        public static DepartmentDto from(Department d) {
            return new DepartmentDto(d.getId(), d.getName(), d.getCode(), d.getDescription(), d.isActive());
        }
    }

    public record CreateDepartmentRequest(
            @NotBlank @Size(max = 120) String name,
            @NotBlank @Size(max = 20) String code,
            @Size(max = 500) String description
    ) {}

    @GetMapping("/api/departments")
    public List<DepartmentDto> listActive() {
        return departmentRepository.findByActiveTrueOrderByNameAsc().stream().map(DepartmentDto::from).toList();
    }

    @PostMapping("/api/admin/departments")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<DepartmentDto> create(@Valid @RequestBody CreateDepartmentRequest req) {
        if (departmentRepository.existsByNameIgnoreCaseOrCodeIgnoreCase(req.name().trim(), req.code().trim())) {
            throw new BadRequestException("Department name or code already exists");
        }
        Department d = new Department();
        d.setName(req.name().trim());
        d.setCode(req.code().trim().toUpperCase());
        d.setDescription(req.description());
        return ResponseEntity.status(HttpStatus.CREATED).body(DepartmentDto.from(departmentRepository.save(d)));
    }
}
