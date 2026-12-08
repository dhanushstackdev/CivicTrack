package com.civictrack.ai;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

@Service
public class CitizenAssistantService {

    private final String geminiApiKey;

    public CitizenAssistantService(@Value("${GEMINI_API_KEY:}") String geminiApiKey) {
        this.geminiApiKey = geminiApiKey != null ? geminiApiKey.trim() : "";
    }

    public record AssistantResponse(
            boolean llmConfigured,
            String language,
            String reply,
            String source
    ) {}

    public AssistantResponse ask(String question, String language) {
        String lang = "ta".equalsIgnoreCase(language) ? "ta" : "en";

        if (geminiApiKey.isEmpty()) {
            String fallback = "ta".equals(lang)
                    ? "GEMINI_API_KEY அமைக்கப்படவில்லை (Rule-based வழிகாட்டி): உங்கள் புகாரை பதிவு செய்ய 'Submit Complaint' பக்கத்தில் மாவட்டம், நகரம், வார்டு மற்றும் புகைப்படங்களை இணைக்கவும். புகார் எண்ணை கொண்டு 'Track Complaint' மூலம் நிலையை அறியலாம்."
                    : "GEMINI_API_KEY is not configured (Rule-based Fallback): To report an issue, open 'Submit Complaint', select your District, Town, and Ward, attach photos, and save your unique CT-... tracking number to monitor progress.";
            return new AssistantResponse(false, lang, fallback, "RULE_BASED_FALLBACK");
        }

        return new AssistantResponse(
                true,
                lang,
                "External LLM API key detected. Ready for live Gemini API integration.",
                "EXTERNAL_LLM_CONFIGURED"
        );
    }
}
