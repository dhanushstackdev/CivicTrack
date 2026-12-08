package com.civictrack.location;

import com.civictrack.common.BadRequestException;
import com.civictrack.common.ResourceNotFoundException;
import com.civictrack.location.LocationDtos.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class LocationService {

    private final DistrictRepository districtRepository;
    private final TownRepository townRepository;
    private final WardRepository wardRepository;

    public LocationService(DistrictRepository districtRepository,
                           TownRepository townRepository,
                           WardRepository wardRepository) {
        this.districtRepository = districtRepository;
        this.townRepository = townRepository;
        this.wardRepository = wardRepository;
    }

    public List<DistrictDto> getActiveDistricts() {
        return districtRepository.findByActiveTrueOrderByNameAsc().stream().map(DistrictDto::from).toList();
    }

    @Transactional(readOnly = true)
    public List<TownDto> getActiveTownsByDistrict(Long districtId) {
        return townRepository.findByDistrictIdAndActiveTrueOrderByNameAsc(districtId).stream().map(TownDto::from).toList();
    }

    @Transactional(readOnly = true)
    public List<WardDto> getActiveWardsByTown(Long townId) {
        return wardRepository.findByTownIdAndActiveTrueOrderByWardNumberAsc(townId).stream().map(WardDto::from).toList();
    }

    @Transactional
    public DistrictDto createDistrict(CreateDistrictRequest req) {
        if (districtRepository.existsByNameIgnoreCaseOrCodeIgnoreCase(req.name().trim(), req.code().trim())) {
            throw new BadRequestException("District name or code already exists");
        }
        District d = new District();
        d.setName(req.name().trim());
        d.setCode(req.code().trim().toUpperCase());
        return DistrictDto.from(districtRepository.save(d));
    }

    @Transactional
    public TownDto createTown(CreateTownRequest req) {
        District district = districtRepository.findById(req.districtId())
                .orElseThrow(() -> new ResourceNotFoundException("District not found"));
        Town t = new Town();
        t.setDistrict(district);
        t.setName(req.name().trim());
        t.setTownType(req.townType().trim().toUpperCase());
        return TownDto.from(townRepository.save(t));
    }

    @Transactional
    public WardDto createWard(CreateWardRequest req) {
        Town town = townRepository.findById(req.townId())
                .orElseThrow(() -> new ResourceNotFoundException("Town not found"));
        Ward w = new Ward();
        w.setTown(town);
        w.setWardNumber(req.wardNumber());
        w.setWardName(req.wardName().trim());
        return WardDto.from(wardRepository.save(w));
    }
}
