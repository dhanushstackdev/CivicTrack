package com.civictrack.complaint;

import com.civictrack.history.ComplaintHistory;
import com.civictrack.media.ComplaintMedia;
import com.civictrack.media.MediaStage;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

public final class ComplaintDtos {
    private ComplaintDtos() {}

    public record CreateComplaintRequest(
            @NotNull(message = "Category is required") Long categoryId,
            @NotNull(message = "District is required") Long districtId,
            @NotNull(message = "Town is required") Long townId,
            @NotNull(message = "Ward is required") Long wardId,
            @NotBlank(message = "Title is required") @Size(min = 5, max = 180) String title,
            @NotBlank(message = "Description is required") @Size(min = 10, max = 4000) String description,
            @Size(max = 255) String addressLandmark,
            BigDecimal latitude,
            BigDecimal longitude,
            PriorityLevel priority
    ) {}

    public record ComplaintMediaDto(
            Long id,
            MediaStage mediaStage,
            String fileName,
            String contentType,
            long fileSizeBytes,
            String url,
            Instant createdAt
    ) {
        public static ComplaintMediaDto from(ComplaintMedia m) {
            return new ComplaintMediaDto(
                    m.getId(),
                    m.getMediaStage(),
                    m.getFileName(),
                    m.getContentType(),
                    m.getFileSizeBytes(),
                    "/api/media/" + m.getId(),
                    m.getCreatedAt()
            );
        }
    }

    public record ComplaintHistoryDto(
            Long id,
            ComplaintStatus fromStatus,
            ComplaintStatus toStatus,
            String changedByName,
            String changedByRole,
            String remarks,
            Instant createdAt
    ) {
        public static ComplaintHistoryDto from(ComplaintHistory h) {
            return new ComplaintHistoryDto(
                    h.getId(),
                    h.getFromStatus(),
                    h.getToStatus(),
                    h.getChangedBy().getFullName(),
                    h.getChangedBy().getRole().name(),
                    h.getRemarks(),
                    h.getCreatedAt()
            );
        }
    }

    public record ComplaintSummaryDto(
            Long id,
            String complaintNumber,
            String title,
            String categoryName,
            String departmentName,
            String districtName,
            String townName,
            String wardLabel,
            ComplaintStatus status,
            PriorityLevel priority,
            int supportCount,
            Instant createdAt,
            Instant updatedAt
    ) {
        public static ComplaintSummaryDto from(Complaint c) {
            return new ComplaintSummaryDto(
                    c.getId(),
                    c.getComplaintNumber(),
                    c.getTitle(),
                    c.getCategory().getName(),
                    c.getDepartment().getName(),
                    c.getDistrict().getName(),
                    c.getTown().getName(),
                    "Ward " + c.getWard().getWardNumber() + " - " + c.getWard().getWardName(),
                    c.getStatus(),
                    c.getPriority(),
                    c.getSupportCount(),
                    c.getCreatedAt(),
                    c.getUpdatedAt()
            );
        }
    }

    public record ComplaintDetailDto(
            Long id,
            String complaintNumber,
            String title,
            String description,
            String addressLandmark,
            BigDecimal latitude,
            BigDecimal longitude,
            String citizenName,
            String categoryName,
            String departmentName,
            String districtName,
            String townName,
            String wardLabel,
            ComplaintStatus status,
            PriorityLevel priority,
            int supportCount,
            boolean supportedByCurrentUser,
            Instant createdAt,
            Instant updatedAt,
            Instant resolvedAt,
            Instant closedAt,
            List<ComplaintMediaDto> media,
            List<ComplaintHistoryDto> history
    ) {}

    public record PublicTrackDto(
            String complaintNumber,
            String title,
            String categoryName,
            String departmentName,
            String districtName,
            String townName,
            String wardLabel,
            ComplaintStatus status,
            PriorityLevel priority,
            Instant createdAt,
            Instant resolvedAt,
            List<ComplaintHistoryDto> history
    ) {}
}
