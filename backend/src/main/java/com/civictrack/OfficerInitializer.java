package com.civictrack;

import com.civictrack.department.Department;
import com.civictrack.department.DepartmentRepository;
import com.civictrack.location.District;
import com.civictrack.location.DistrictRepository;
import com.civictrack.officer.Officer;
import com.civictrack.officer.OfficerRepository;
import com.civictrack.user.Role;
import com.civictrack.user.User;
import com.civictrack.user.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Component
public class OfficerInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final OfficerRepository officerRepository;
    private final DepartmentRepository departmentRepository;
    private final DistrictRepository districtRepository;
    private final PasswordEncoder passwordEncoder;

    public OfficerInitializer(UserRepository userRepository,
                              OfficerRepository officerRepository,
                              DepartmentRepository departmentRepository,
                              DistrictRepository districtRepository,
                              PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.officerRepository = officerRepository;
        this.departmentRepository = departmentRepository;
        this.districtRepository = districtRepository;
        this.passwordEncoder = passwordEncoder;
    }

    private record SampleOfficer(
            String fullName,
            String email,
            String phone,
            String departmentName,
            String departmentCode,
            String districtName,
            String districtCode,
            String employeeCode,
            String designation
    ) {}

    @Override
    @Transactional
    public void run(String... args) {
        List<SampleOfficer> samples = List.of(
                new SampleOfficer("Arun Kumar", "arun.officer@civictrack.com", "9876510001", "Public Works", "PWD", "Madurai", "MDU", "EMP-OFF-001", "Junior Engineer"),
                new SampleOfficer("Priya Devi", "priya.officer@civictrack.com", "9876510002", "Revenue", "REV", "Madurai", "MDU", "EMP-OFF-002", "Revenue Officer"),
                new SampleOfficer("Karthik Raj", "karthik.officer@civictrack.com", "9876510003", "Water Supply", "WATER", "Chennai", "CHN", "EMP-OFF-003", "Assistant Engineer"),
                new SampleOfficer("Suresh Babu", "suresh.officer@civictrack.com", "9876510004", "Sanitation", "SAN", "Coimbatore", "CBE", "EMP-OFF-004", "Sanitary Inspector"),
                new SampleOfficer("Divya Lakshmi", "divya.officer@civictrack.com", "9876510005", "Electricity", "ELEC_TN", "Trichy", "TRY", "EMP-OFF-005", "Assistant Engineer")
        );

        for (SampleOfficer s : samples) {
            if (userRepository.existsByEmailIgnoreCase(s.email()) || officerRepository.existsByEmployeeCodeIgnoreCase(s.employeeCode())) {
                continue;
            }

            Department dept = departmentRepository.findByActiveTrueOrderByNameAsc().stream()
                    .filter(d -> d.getName().equalsIgnoreCase(s.departmentName()))
                    .findFirst()
                    .orElseGet(() -> {
                        Department d = new Department();
                        d.setName(s.departmentName());
                        d.setCode(s.departmentCode());
                        d.setDescription(s.departmentName() + " Department");
                        d.setActive(true);
                        return departmentRepository.save(d);
                    });

            District district = districtRepository.findByActiveTrueOrderByNameAsc().stream()
                    .filter(d -> d.getName().equalsIgnoreCase(s.districtName()))
                    .findFirst()
                    .orElseGet(() -> {
                        District d = new District();
                        d.setName(s.districtName());
                        d.setCode(s.districtCode());
                        d.setActive(true);
                        return districtRepository.save(d);
                    });

            User user = new User();
            user.setFullName(s.fullName());
            user.setEmail(s.email());
            user.setPhone(s.phone());
            user.setPasswordHash(passwordEncoder.encode("Officer@123"));
            user.setRole(Role.OFFICER);
            user.setPreferredLanguage("en");
            user.setActive(true);
            User savedUser = userRepository.save(user);

            Officer officer = new Officer();
            officer.setUser(savedUser);
            officer.setDepartment(dept);
            officer.setDistrict(district);
            officer.setEmployeeCode(s.employeeCode());
            officer.setDesignation(s.designation());
            officer.setActive(true);
            officerRepository.save(officer);
        }
    }
}
