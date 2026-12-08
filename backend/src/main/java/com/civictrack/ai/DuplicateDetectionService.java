package com.civictrack.ai;

import com.civictrack.complaint.Complaint;
import com.civictrack.complaint.ComplaintRepository;
import com.civictrack.complaint.ComplaintStatus;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;

@Service
public class DuplicateDetectionService {

    private final ComplaintRepository complaintRepository;

    public DuplicateDetectionService(ComplaintRepository complaintRepository) {
        this.complaintRepository = complaintRepository;
    }

    public record DuplicateCandidate(
            Long complaintId,
            String complaintNumber,
            String title,
            ComplaintStatus status,
            double similarityScore,
            Double distanceKm
    ) {}

    @Transactional(readOnly = true)
    public List<DuplicateCandidate> findSimilar(Long districtId, String title, String description, Double lat, Double lon) {
        Set<String> queryTokens = tokenize((title != null ? title : "") + " " + (description != null ? description : ""));
        if (queryTokens.isEmpty()) return List.of();

        List<Complaint> candidates = districtId != null
                ? complaintRepository.findByDistrictIdOrderBySupportCountDescCreatedAtDesc(districtId, PageRequest.of(0, 50)).getContent()
                : complaintRepository.findAllByOrderByCreatedAtDesc(PageRequest.of(0, 50)).getContent();

        List<DuplicateCandidate> matches = new ArrayList<>();
        for (Complaint c : candidates) {
            if (c.getStatus() == ComplaintStatus.CLOSED || c.getStatus() == ComplaintStatus.REJECTED) continue;
            Set<String> docTokens = tokenize(c.getTitle() + " " + c.getDescription());
            double sim = jaccardSimilarity(queryTokens, docTokens);

            Double distKm = null;
            if (lat != null && lon != null && c.getLatitude() != null && c.getLongitude() != null) {
                distKm = haversineKm(lat, lon, c.getLatitude().doubleValue(), c.getLongitude().doubleValue());
            }

            if (sim >= 0.20 || (distKm != null && distKm <= 0.5 && sim >= 0.10)) {
                matches.add(new DuplicateCandidate(
                        c.getId(),
                        c.getComplaintNumber(),
                        c.getTitle(),
                        c.getStatus(),
                        Math.round(sim * 100.0) / 100.0,
                        distKm != null ? Math.round(distKm * 100.0) / 100.0 : null
                ));
            }
        }
        matches.sort(Comparator.comparingDouble(DuplicateCandidate::similarityScore).reversed());
        return matches.stream().limit(5).toList();
    }

    private Set<String> tokenize(String text) {
        Set<String> tokens = new HashSet<>();
        for (String w : text.toLowerCase().split("[^a-z0-9]+")) {
            if (w.length() > 2) tokens.add(w);
        }
        return tokens;
    }

    private double jaccardSimilarity(Set<String> a, Set<String> b) {
        if (a.isEmpty() || b.isEmpty()) return 0.0;
        long intersection = a.stream().filter(b::contains).count();
        long union = a.size() + b.size() - intersection;
        return union == 0 ? 0.0 : (double) intersection / union;
    }

    private double haversineKm(double lat1, double lon1, double lat2, double lon2) {
        double r = 6371.0;
        double dLat = Math.toRadians(lat2 - lat1);
        double dLon = Math.toRadians(lon2 - lon1);
        double a = Math.sin(dLat / 2) * Math.sin(dLat / 2)
                + Math.cos(Math.toRadians(lat1)) * Math.cos(Math.toRadians(lat2))
                * Math.sin(dLon / 2) * Math.sin(dLon / 2);
        return r * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    }
}
