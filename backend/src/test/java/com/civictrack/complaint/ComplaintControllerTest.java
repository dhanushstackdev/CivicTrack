package com.civictrack.complaint;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

import java.nio.charset.StandardCharsets;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class ComplaintControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Test
    void citizenCanSubmitTrackAndSupportComplaint() throws Exception {
        String token = registerAndGetToken("Meena Sundaram", "meena.tnv@example.com", "9876500001");

        String complaintPayload = """
                {
                  "categoryId": 1,
                  "districtId": 1,
                  "townId": 1,
                  "wardId": 1,
                  "title": "Deep pothole near Anna Nagar Bus Stop",
                  "description": "Large waterlogged pothole causing two-wheeler skids near Anna Nagar main road.",
                  "addressLandmark": "Opposite Anna Nagar Bus Stop",
                  "priority": "HIGH"
                }
                """;

        MockMultipartFile dataPart = new MockMultipartFile(
                "data", "", MediaType.APPLICATION_JSON_VALUE, complaintPayload.getBytes(StandardCharsets.UTF_8));
        MockMultipartFile imagePart = new MockMultipartFile(
                "files", "pothole.jpg", MediaType.IMAGE_JPEG_VALUE, new byte[]{1, 2, 3, 4});

        MvcResult createResult = mockMvc.perform(multipart("/api/complaints")
                        .file(dataPart)
                        .file(imagePart)
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.complaintNumber").isNotEmpty())
                .andExpect(jsonPath("$.status").value("SUBMITTED"))
                .andExpect(jsonPath("$.districtName").value("Madurai"))
                .andReturn();

        JsonNode created = objectMapper.readTree(createResult.getResponse().getContentAsString());
        String complaintNumber = created.get("complaintNumber").asText();
        long complaintId = created.get("id").asLong();

        mockMvc.perform(get("/api/complaints/track/" + complaintNumber))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.complaintNumber").value(complaintNumber))
                .andExpect(jsonPath("$.status").value("SUBMITTED"))
                .andExpect(jsonPath("$.history.length()").value(1));

        String otherToken = registerAndGetToken("Karthik Raja", "karthik.tnv@example.com", "9876500002");
        mockMvc.perform(post("/api/complaints/" + complaintId + "/support")
                        .header("Authorization", "Bearer " + otherToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.supportCount").value(1));
    }

    private String registerAndGetToken(String name, String email, String phone) throws Exception {
        String body = """
                {
                  "fullName": "%s",
                  "email": "%s",
                  "phone": "%s",
                  "password": "Password123!",
                  "preferredLanguage": "en"
                }
                """.formatted(name, email, phone);
        MvcResult res = mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isCreated())
                .andReturn();
        return objectMapper.readTree(res.getResponse().getContentAsString()).get("token").asText();
    }
}
