package com.civictrack.ai;

import com.civictrack.category.Category;
import com.civictrack.category.CategoryRepository;
import com.civictrack.complaint.PriorityLevel;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;

@Service
public class ComplaintClassifierService {

    private final CategoryRepository categoryRepository;

    private static final Map<String, List<String>> CATEGORY_KEYWORDS = Map.of(
            "POTHOLE", List.of("pothole", "road", "asphalt", "crater", "damaged road", "highway", "skid", "tar", "sunken"),
            "STREETLIGHT", List.of("streetlight", "lamp", "light", "dark", "pole", "bulb", "flickering", "night"),
            "DRAINAGE", List.of("drain", "drainage", "sewage", "gutter", "overflow", "clogged", "stagnant", "manhole"),
            "WATER_SUPPLY", List.of("water", "pipe", "pipeline", "leak", "tap", "drinking", "shortage", "burst"),
            "GARBAGE", List.of("garbage", "waste", "trash", "bin", "dump", "smell", "sweeping", "uncollected"),
            "PUBLIC_FACILITY", List.of("park", "bus shelter", "toilet", "restroom", "bench", "public", "community")
    );

    public ComplaintClassifierService(CategoryRepository categoryRepository) {
        this.categoryRepository = categoryRepository;
    }

    public record ClassificationSuggestion(
            Long suggestedCategoryId,
            String suggestedCategoryName,
            String suggestedDepartmentName,
            PriorityLevel suggestedPriority,
            double confidence,
            String explanation
    ) {}

    @Transactional(readOnly = true)
    public ClassificationSuggestion classify(String title, String description) {
        String text = ((title != null ? title : "") + " " + (description != null ? description : "")).toLowerCase();

        String bestCode = "PUBLIC_FACILITY";
        int bestHits = 0;
        for (var entry : CATEGORY_KEYWORDS.entrySet()) {
            int hits = 0;
            for (String kw : entry.getValue()) {
                if (text.contains(kw)) hits++;
            }
            if (hits > bestHits) {
                bestHits = hits;
                bestCode = entry.getKey();
            }
        }

        Category category = categoryRepository.findByCodeIgnoreCase(bestCode)
                .orElseGet(() -> categoryRepository.findByActiveTrueOrderByNameAsc().stream().findFirst().orElse(null));

        PriorityLevel priority = predictPriority(text);
        double confidence = bestHits == 0 ? 0.35 : Math.min(0.95, 0.50 + bestHits * 0.12);

        return new ClassificationSuggestion(
                category != null ? category.getId() : null,
                category != null ? category.getName() : bestCode,
                category != null ? category.getDepartment().getName() : "General",
                priority,
                Math.round(confidence * 100.0) / 100.0,
                bestHits > 0 ? "Matched " + bestHits + " domain keywords in complaint text." : "Low keyword match; please verify category manually."
        );
    }

    private PriorityLevel predictPriority(String text) {
        if (text.contains("accident") || text.contains("live wire") || text.contains("hospital")
                || text.contains("school") || text.contains("collapse") || text.contains("flood")) {
            return PriorityLevel.CRITICAL;
        }
        if (text.contains("deep") || text.contains("overflow") || text.contains("burst") || text.contains("main road")) {
            return PriorityLevel.HIGH;
        }
        if (text.contains("minor") || text.contains("flickering")) {
            return PriorityLevel.LOW;
        }
        return PriorityLevel.MEDIUM;
    }
}
