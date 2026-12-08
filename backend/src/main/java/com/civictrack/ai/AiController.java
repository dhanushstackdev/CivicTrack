package com.civictrack.ai;

import com.civictrack.ai.CitizenAssistantService.AssistantResponse;
import com.civictrack.ai.ComplaintClassifierService.ClassificationSuggestion;
import com.civictrack.ai.DuplicateDetectionService.DuplicateCandidate;
import com.civictrack.ai.OnnxPotholeDetectorService.PotholeDetectionResult;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/api/ai")
public class AiController {

    private final ComplaintClassifierService classifierService;
    private final DuplicateDetectionService duplicateService;
    private final OnnxPotholeDetectorService potholeService;
    private final CitizenAssistantService assistantService;

    public AiController(ComplaintClassifierService classifierService,
                        DuplicateDetectionService duplicateService,
                        OnnxPotholeDetectorService potholeService,
                        CitizenAssistantService assistantService) {
        this.classifierService = classifierService;
        this.duplicateService = duplicateService;
        this.potholeService = potholeService;
        this.assistantService = assistantService;
    }

    public record ClassifyRequest(String title, @NotBlank String description) {}
    public record DuplicateRequest(Long districtId, String title, @NotBlank String description, Double latitude, Double longitude) {}
    public record AssistantRequest(@NotBlank String question, String language) {}

    @PostMapping("/classify")
    public ClassificationSuggestion classify(@Valid @RequestBody ClassifyRequest req) {
        return classifierService.classify(req.title(), req.description());
    }

    @PostMapping("/duplicates")
    public List<DuplicateCandidate> duplicates(@Valid @RequestBody DuplicateRequest req) {
        return duplicateService.findSimilar(req.districtId(), req.title(), req.description(), req.latitude(), req.longitude());
    }

    @PostMapping(value = "/detect-pothole", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public PotholeDetectionResult detectPothole(@RequestPart("file") MultipartFile file) {
        return potholeService.analyzeImage(file);
    }

    @PostMapping("/assistant")
    public AssistantResponse assistant(@Valid @RequestBody AssistantRequest req) {
        return assistantService.ask(req.question(), req.language());
    }
}
