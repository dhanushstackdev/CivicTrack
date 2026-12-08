package com.civictrack.ai;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import tools.jackson.databind.ObjectMapper;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class AiControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Test
    void classifyAndAssistantEndpointsWork() throws Exception {
        String regBody = """
                {
                  "fullName": "AI Test Citizen",
                  "email": "aitest@example.com",
                  "phone": "9876500099",
                  "password": "Password123!",
                  "preferredLanguage": "en"
                }
                """;
        MvcResult regRes = mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(regBody))
                .andExpect(status().isCreated())
                .andReturn();
        String token = objectMapper.readTree(regRes.getResponse().getContentAsString()).get("token").asText();

        mockMvc.perform(post("/api/ai/classify")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"title\":\"Deep pothole\",\"description\":\"Large pothole on main road near school\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.suggestedPriority").value("CRITICAL"));

        mockMvc.perform(post("/api/ai/assistant")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"question\":\"How to track my complaint?\",\"language\":\"ta\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.language").value("ta"))
                .andExpect(jsonPath("$.source").value("RULE_BASED_FALLBACK"));
    }
}
