package com.civictrack.location;

import com.civictrack.location.LocationDtos.*;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/admin/locations")
@PreAuthorize("hasRole('ADMIN')")
public class AdminLocationController {

    private final LocationService locationService;

    public AdminLocationController(LocationService locationService) {
        this.locationService = locationService;
    }

    @PostMapping("/districts")
    public ResponseEntity<DistrictDto> createDistrict(@Valid @RequestBody CreateDistrictRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(locationService.createDistrict(req));
    }

    @PostMapping("/towns")
    public ResponseEntity<TownDto> createTown(@Valid @RequestBody CreateTownRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(locationService.createTown(req));
    }

    @PostMapping("/wards")
    public ResponseEntity<WardDto> createWard(@Valid @RequestBody CreateWardRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(locationService.createWard(req));
    }
}
