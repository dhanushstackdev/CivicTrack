package com.civictrack.dashboard;

import com.civictrack.common.BadRequestException;
import com.civictrack.common.ResourceNotFoundException;
import com.civictrack.complaint.ComplaintDtos.ComplaintSummaryDto;
import com.civictrack.complaint.ComplaintRepository;
import com.civictrack.complaint.ComplaintStatus;
import com.civictrack.department.Department;
import com.civictrack.department.DepartmentRepository;
import com.civictrack.location.District;
import com.civictrack.location.DistrictRepository;
import com.civictrack.officer.Officer;
import com.civictrack.officer.OfficerRepository;
import com.civictrack.user.Role;
import com.civictrack.user.User;
import com.civictrack.user.UserDto;
import com.civictrack.user.UserRepository;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {

    private final UserRepository userRepository;
    private final OfficerRepository officerRepository;
    private final DepartmentRepository departmentRepository;
    private final DistrictRepository districtRepository;
    private final ComplaintRepository complaintRepository;
    private final PasswordEncoder passwordEncoder;

    public AdminController(UserRepository userRepository,
                           OfficerRepository officerRepository,
                           DepartmentRepository departmentRepository,
                           DistrictRepository districtRepository,
                           ComplaintRepository complaintRepository,
                           PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.officerRepository = officerRepository;
        this.departmentRepository = departmentRepository;
        this.districtRepository = districtRepository;
        this.complaintRepository = complaintRepository;
        this.passwordEncoder = passwordEncoder;
    }

    public record CreateAdminRequest(
            @NotBlank @Size(min = 2, max = 120) String fullName,
            @NotBlank @Email String email,
            @NotBlank @Pattern(regexp = "^[0-9]{10}$") String phone,
            @NotBlank @Size(min = 8, max = 72) String password
    ) {}

    public record CreateOfficerRequest(
            @NotBlank @Size(min = 2, max = 120) String fullName,
            @NotBlank @Email String email,
            @NotBlank @Pattern(regexp = "^[0-9]{10}$") String phone,
            @NotBlank @Size(min = 8, max = 72) String password,
            @NotNull Long departmentId,
            @NotNull Long districtId,
            @NotBlank @Size(max = 40) String employeeCode,
            @NotBlank @Size(max = 120) String designation
    ) {}

    public record OfficerSummaryDto(
            Long id,
            Long userId,
            String fullName,
            String email,
            String phone,
            String employeeCode,
            String designation,
            String departmentName,
            String districtName,
            boolean active
    ) {
        public static OfficerSummaryDto from(Officer o) {
            return new OfficerSummaryDto(
                    o.getId(),
                    o.getUser().getId(),
                    o.getUser().getFullName(),
                    o.getUser().getEmail(),
                    o.getUser().getPhone(),
                    o.getEmployeeCode(),
                    o.getDesignation(),
                    o.getDepartment().getName(),
                    o.getDistrict().getName(),
                    o.isActive()
            );
        }
    }

    @GetMapping("/users")
    public List<UserDto> listUsers(@RequestParam(required = false) Role role) {
        List<User> users = role != null
                ? userRepository.findByRoleOrderByCreatedAtDesc(role)
                : userRepository.findAll();
        return users.stream().map(UserDto::from).toList();
    }

    @PatchMapping("/users/{id}/status")
    @Transactional
    public UserDto toggleUserStatus(@PathVariable Long id, @RequestParam boolean active) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        user.setActive(active);
        return UserDto.from(userRepository.save(user));
    }

    @GetMapping("/officers")
    @Transactional(readOnly = true)
    public List<OfficerSummaryDto> listOfficers() {
        return officerRepository.findByActiveTrueOrderByUserFullNameAsc().stream().map(OfficerSummaryDto::from).toList();
    }

    @PostMapping("/admins")
    @Transactional
    public ResponseEntity<UserDto> createAdmin(@Valid @RequestBody CreateAdminRequest req) {
        if (userRepository.existsByEmailIgnoreCase(req.email())) {
            throw new BadRequestException("Email already registered");
        }
        if (userRepository.existsByPhone(req.phone())) {
            throw new BadRequestException("Phone already registered");
        }
        User admin = new User();
        admin.setFullName(req.fullName().trim());
        admin.setEmail(req.email().trim().toLowerCase());
        admin.setPhone(req.phone().trim());
        admin.setPasswordHash(passwordEncoder.encode(req.password()));
        admin.setRole(Role.ADMIN);
        admin.setPreferredLanguage("en");
        admin.setActive(true);
        return ResponseEntity.status(HttpStatus.CREATED).body(UserDto.from(userRepository.save(admin)));
    }

    @PostMapping("/officers")
    @Transactional
    public ResponseEntity<OfficerSummaryDto> createOfficer(@Valid @RequestBody CreateOfficerRequest req) {
        if (userRepository.existsByEmailIgnoreCase(req.email())) {
            throw new BadRequestException("Email already registered");
        }
        if (userRepository.existsByPhone(req.phone())) {
            throw new BadRequestException("Phone already registered");
        }
        if (officerRepository.existsByEmployeeCodeIgnoreCase(req.employeeCode())) {
            throw new BadRequestException("Employee code already exists");
        }

        Department dept = departmentRepository.findById(req.departmentId())
                .orElseThrow(() -> new ResourceNotFoundException("Department not found"));
        District district = districtRepository.findById(req.districtId())
                .orElseThrow(() -> new ResourceNotFoundException("District not found"));

        User user = new User();
        user.setFullName(req.fullName().trim());
        user.setEmail(req.email().trim().toLowerCase());
        user.setPhone(req.phone().trim());
        user.setPasswordHash(passwordEncoder.encode(req.password()));
        user.setRole(Role.OFFICER);
        user.setPreferredLanguage("en");
        user.setActive(true);
        User savedUser = userRepository.save(user);

        Officer officer = new Officer();
        officer.setUser(savedUser);
        officer.setDepartment(dept);
        officer.setDistrict(district);
        officer.setEmployeeCode(req.employeeCode().trim().toUpperCase());
        officer.setDesignation(req.designation().trim());
        officer.setActive(true);

        return ResponseEntity.status(HttpStatus.CREATED).body(OfficerSummaryDto.from(officerRepository.save(officer)));
    }

    @GetMapping("/complaints")
    @Transactional(readOnly = true)
    public Page<ComplaintSummaryDto> allComplaints(
            @RequestParam(required = false) ComplaintStatus status,
            @PageableDefault(size = 15) Pageable pageable) {
        return complaintRepository.findAllByOrderByCreatedAtDesc(pageable).map(ComplaintSummaryDto::from);
    }
}
