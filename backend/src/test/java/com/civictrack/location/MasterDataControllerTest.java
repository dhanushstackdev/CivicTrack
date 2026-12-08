package com.civictrack.location;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class MasterDataControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Test
    void seededSouthTnDistrictsTownsWardsAndCategoriesAreReturned() throws Exception {
        mockMvc.perform(get("/api/locations/districts"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(10));

        mockMvc.perform(get("/api/locations/towns").param("districtId", "1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].districtName").value("Madurai"));

        mockMvc.perform(get("/api/locations/wards").param("townId", "1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(3));

        mockMvc.perform(get("/api/categories"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(6));
    }

    @Test
    @WithMockUser(roles = "CITIZEN")
    void citizenCannotCreateDistrict() throws Exception {
        mockMvc.perform(post("/api/admin/locations/districts")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"name\":\"Test\",\"code\":\"TST\"}"))
                .andExpect(status().isForbidden());
    }
}
