package com.civictrack.location;

import com.civictrack.location.LocationDtos.DistrictDto;
import com.civictrack.location.LocationDtos.TownDto;
import com.civictrack.location.LocationDtos.WardDto;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/locations")
public class LocationController {

    private final LocationService locationService;

    public LocationController(LocationService locationService) {
        this.locationService = locationService;
    }

    @GetMapping("/districts")
    public List<DistrictDto> districts() {
        return locationService.getActiveDistricts();
    }

    @GetMapping("/towns")
    public List<TownDto> towns(@RequestParam Long districtId) {
        return locationService.getActiveTownsByDistrict(districtId);
    }

    @GetMapping("/wards")
    public List<WardDto> wards(@RequestParam Long townId) {
        return locationService.getActiveWardsByTown(townId);
    }
}
