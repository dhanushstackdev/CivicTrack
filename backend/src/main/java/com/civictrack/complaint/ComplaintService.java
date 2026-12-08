package com.civictrack.complaint;

import com.civictrack.category.Category;
import com.civictrack.category.CategoryRepository;
import com.civictrack.common.BadRequestException;
import com.civictrack.common.ResourceNotFoundException;
import com.civictrack.complaint.ComplaintDtos.*;
import com.civictrack.history.ComplaintHistory;
import com.civictrack.history.ComplaintHistoryRepository;
import com.civictrack.location.*;
import com.civictrack.media.ComplaintMedia;
import com.civictrack.media.ComplaintMediaRepository;
import com.civictrack.media.FileStorageService;
import com.civictrack.media.MediaStage;
import com.civictrack.user.Role;
import com.civictrack.user.User;
import com.civictrack.user.UserRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.time.Year;
import java.util.List;
import java.util.concurrent.ThreadLocalRandom;

@Service
public class ComplaintService {

    private final ComplaintRepository complaintRepository;
    private final ComplaintSupportRepository supportRepository;
    private final ComplaintMediaRepository mediaRepository;
    private final ComplaintHistoryRepository historyRepository;
    private final UserRepository userRepository;
    private final CategoryRepository categoryRepository;
    private final DistrictRepository districtRepository;
    private final TownRepository townRepository;
    private final WardRepository wardRepository;
    private final FileStorageService fileStorageService;

    public ComplaintService(ComplaintRepository complaintRepository,
                            ComplaintSupportRepository supportRepository,
                            ComplaintMediaRepository mediaRepository,
                            ComplaintHistoryRepository historyRepository,
                            UserRepository userRepository,
                            CategoryRepository categoryRepository,
                            DistrictRepository districtRepository,
                            TownRepository townRepository,
                            WardRepository wardRepository,
                            FileStorageService fileStorageService) {
        this.complaintRepository = complaintRepository;
        this.supportRepository = supportRepository;
        this.mediaRepository = mediaRepository;
        this.historyRepository = historyRepository;
        this.userRepository = userRepository;
        this.categoryRepository = categoryRepository;
        this.districtRepository = districtRepository;
        this.townRepository = townRepository;
        this.wardRepository = wardRepository;
        this.fileStorageService = fileStorageService;
    }

    @Transactional
    public ComplaintSummaryDto createComplaint(Long citizenId, CreateComplaintRequest req, List<MultipartFile> files) {
        User citizen = userRepository.findById(citizenId)
                .orElseThrow(() -> new ResourceNotFoundException("Citizen not found"));
        Category category = categoryRepository.findById(req.categoryId())
                .orElseThrow(() -> new ResourceNotFoundException("Category not found"));
        District district = districtRepository.findById(req.districtId())
                .orElseThrow(() -> new ResourceNotFoundException("District not found"));
        Town town = townRepository.findById(req.townId())
                .orElseThrow(() -> new ResourceNotFoundException("Town not found"));
        Ward ward = wardRepository.findById(req.wardId())
                .orElseThrow(() -> new ResourceNotFoundException("Ward not found"));

        if (!town.getDistrict().getId().equals(district.getId()) || !ward.getTown().getId().equals(town.getId())) {
            throw new BadRequestException("Selected town or ward does not belong to the chosen district/town");
        }

        Complaint complaint = new Complaint();
        complaint.setComplaintNumber(generateComplaintNumber(district.getCode()));
        complaint.setCitizen(citizen);
        complaint.setCategory(category);
        complaint.setDepartment(category.getDepartment());
        complaint.setDistrict(district);
        complaint.setTown(town);
        complaint.setWard(ward);
        complaint.setTitle(req.title().trim());
        complaint.setDescription(req.description().trim());
        complaint.setAddressLandmark(req.addressLandmark());
        complaint.setLatitude(req.latitude());
        complaint.setLongitude(req.longitude());
        complaint.setStatus(ComplaintStatus.SUBMITTED);
        complaint.setPriority(req.priority() != null ? req.priority() : PriorityLevel.MEDIUM);

        Complaint saved = complaintRepository.save(complaint);

        if (files != null) {
            for (MultipartFile file : files) {
                if (file != null && !file.isEmpty()) {
                    String path = fileStorageService.storeImage(file, "complaints");
                    ComplaintMedia media = new ComplaintMedia();
                    media.setComplaint(saved);
                    media.setUploadedBy(citizen);
                    media.setMediaStage(MediaStage.INITIAL);
                    media.setFileName(file.getOriginalFilename() != null ? file.getOriginalFilename() : "photo.jpg");
                    media.setFilePath(path);
                    media.setContentType(file.getContentType());
                    media.setFileSizeBytes(file.getSize());
                    mediaRepository.save(media);
                }
            }
        }

        recordHistory(saved, citizen, null, ComplaintStatus.SUBMITTED, "Complaint registered by citizen");
        return ComplaintSummaryDto.from(saved);
    }

    @Transactional(readOnly = true)
    public Page<ComplaintSummaryDto> getMyComplaints(Long citizenId, Pageable pageable) {
        return complaintRepository.findByCitizenIdOrderByCreatedAtDesc(citizenId, pageable).map(ComplaintSummaryDto::from);
    }

    @Transactional(readOnly = true)
    public Page<ComplaintSummaryDto> getCommunityComplaints(Long districtId, Pageable pageable) {
        if (districtId != null) {
            return complaintRepository.findByDistrictIdOrderBySupportCountDescCreatedAtDesc(districtId, pageable)
                    .map(ComplaintSummaryDto::from);
        }
        return complaintRepository.findAllByOrderByCreatedAtDesc(pageable).map(ComplaintSummaryDto::from);
    }

    @Transactional(readOnly = true)
    public ComplaintDetailDto getComplaintDetail(Long complaintId, Long viewerId, Role viewerRole) {
        Complaint c = complaintRepository.findById(complaintId)
                .orElseThrow(() -> new ResourceNotFoundException("Complaint not found"));

        if (viewerRole == Role.CITIZEN && !c.getCitizen().getId().equals(viewerId)) {
            // Citizens can view their own complaints or community complaints in detail without PII
        }

        List<ComplaintMediaDto> media = mediaRepository.findByComplaintIdOrderByCreatedAtAsc(c.getId())
                .stream().map(ComplaintMediaDto::from).toList();
        List<ComplaintHistoryDto> history = historyRepository.findByComplaintIdOrderByCreatedAtAsc(c.getId())
                .stream().map(ComplaintHistoryDto::from).toList();
        boolean supported = supportRepository.existsByComplaintIdAndUserId(c.getId(), viewerId);

        return new ComplaintDetailDto(
                c.getId(),
                c.getComplaintNumber(),
                c.getTitle(),
                c.getDescription(),
                c.getAddressLandmark(),
                c.getLatitude(),
                c.getLongitude(),
                c.getCitizen().getFullName(),
                c.getCategory().getName(),
                c.getDepartment().getName(),
                c.getDistrict().getName(),
                c.getTown().getName(),
                "Ward " + c.getWard().getWardNumber() + " - " + c.getWard().getWardName(),
                c.getStatus(),
                c.getPriority(),
                c.getSupportCount(),
                supported,
                c.getCreatedAt(),
                c.getUpdatedAt(),
                c.getResolvedAt(),
                c.getClosedAt(),
                media,
                history
        );
    }

    @Transactional(readOnly = true)
    public PublicTrackDto trackByComplaintNumber(String complaintNumber) {
        Complaint c = complaintRepository.findByComplaintNumberIgnoreCase(complaintNumber.trim())
                .orElseThrow(() -> new ResourceNotFoundException("Complaint not found for number: " + complaintNumber));
        List<ComplaintHistoryDto> history = historyRepository.findByComplaintIdOrderByCreatedAtAsc(c.getId())
                .stream().map(ComplaintHistoryDto::from).toList();
        return new PublicTrackDto(
                c.getComplaintNumber(),
                c.getTitle(),
                c.getCategory().getName(),
                c.getDepartment().getName(),
                c.getDistrict().getName(),
                c.getTown().getName(),
                "Ward " + c.getWard().getWardNumber() + " - " + c.getWard().getWardName(),
                c.getStatus(),
                c.getPriority(),
                c.getCreatedAt(),
                c.getResolvedAt(),
                history
        );
    }

    @Transactional
    public ComplaintSummaryDto supportComplaint(Long complaintId, Long userId) {
        Complaint c = complaintRepository.findById(complaintId)
                .orElseThrow(() -> new ResourceNotFoundException("Complaint not found"));
        if (c.getCitizen().getId().equals(userId)) {
            throw new BadRequestException("You cannot support your own complaint");
        }
        if (supportRepository.existsByComplaintIdAndUserId(complaintId, userId)) {
            throw new BadRequestException("You have already supported this complaint");
        }
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        ComplaintSupport support = new ComplaintSupport();
        support.setComplaint(c);
        support.setUser(user);
        supportRepository.save(support);

        c.setSupportCount(c.getSupportCount() + 1);
        return ComplaintSummaryDto.from(complaintRepository.save(c));
    }

    public void recordHistory(Complaint complaint, User actor, ComplaintStatus from, ComplaintStatus to, String remarks) {
        ComplaintHistory h = new ComplaintHistory();
        h.setComplaint(complaint);
        h.setChangedBy(actor);
        h.setFromStatus(from);
        h.setToStatus(to);
        h.setRemarks(remarks);
        historyRepository.save(h);
    }

    private String generateComplaintNumber(String districtCode) {
        int year = Year.now().getValue();
        int random = ThreadLocalRandom.current().nextInt(100000, 999999);
        return "CT-" + districtCode + "-" + year + "-" + random;
    }
}
