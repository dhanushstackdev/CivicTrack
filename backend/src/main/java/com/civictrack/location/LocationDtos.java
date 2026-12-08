package com.civictrack.location;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public final class LocationDtos {
    private LocationDtos() {}

    public record DistrictDto(Long id, String name, String code, boolean active) {
        public static DistrictDto from(District d) {
            return new DistrictDto(d.getId(), d.getName(), d.getCode(), d.isActive());
        }
    }

    public record CreateDistrictRequest(
            @NotBlank @Size(max = 100) String name,
            @NotBlank @Size(max = 10) String code
    ) {}

    public record TownDto(Long id, Long districtId, String districtName, String name, String townType, boolean active) {
        public static TownDto from(Town t) {
            return new TownDto(t.getId(), t.getDistrict().getId(), t.getDistrict().getName(), t.getName(), t.getTownType(), t.isActive());
        }
    }

    public record CreateTownRequest(
            @NotNull Long districtId,
            @NotBlank @Size(max = 120) String name,
            @NotBlank @Size(max = 30) String townType
    ) {}

    public record WardDto(Long id, Long townId, String townName, int wardNumber, String wardName, boolean active) {
        public static WardDto from(Ward w) {
            return new WardDto(w.getId(), w.getTown().getId(), w.getTown().getName(), w.getWardNumber(), w.getWardName(), w.isActive());
        }
    }

    public record CreateWardRequest(
            @NotNull Long townId,
            @Min(1) int wardNumber,
            @NotBlank @Size(max = 120) String wardName
    ) {}
}
