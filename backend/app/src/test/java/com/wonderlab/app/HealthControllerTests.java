
package com.wonderlab.app;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.Test;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.web.servlet.MockMvc;

@SpringBootTest
@AutoConfigureMockMvc
class HealthControllerTests {

    @Autowired
    private MockMvc mockMvc;

    @Test
    void healthReportsApplicationAndDatabaseAsUp() throws Exception {
        mockMvc.perform(get("/api/v1/health"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.data.status").value("UP"))
            .andExpect(jsonPath("$.data.liveness.status").value("UP"))
            .andExpect(jsonPath("$.data.readiness.status").value("UP"))
            .andExpect(jsonPath("$.data.readiness.database.status").value("UP"));
    }

    @Test
    void livenessDoesNotDependOnDatabaseReadiness() throws Exception {
        mockMvc.perform(get("/api/v1/health/live"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.data.status").value("UP"));
    }

    @Test
    void readinessReportsDatabaseAsUp() throws Exception {
        mockMvc.perform(get("/api/v1/health/ready"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.data.status").value("UP"))
            .andExpect(jsonPath("$.data.database.status").value("UP"));
    }

    @Test
    void returnsRequestIdInResponseHeaderAndBody() throws Exception {
        mockMvc.perform(
                get("/api/v1/health")
                    .header("X-Request-Id", "wonderlab-test-001")
            )
            .andExpect(status().isOk())
            .andExpect(header().string(
                "X-Request-Id",
                "wonderlab-test-001"
            ))
            .andExpect(jsonPath("$.meta.requestId")
                .value("wonderlab-test-001"));
    }

    @Test
    void generatesRequestIdWhenNoneIsProvided() throws Exception {
        mockMvc.perform(get("/api/v1/health"))
            .andExpect(status().isOk())
            .andExpect(header().exists("X-Request-Id"))
            .andExpect(jsonPath("$.meta.requestId").isNotEmpty());
    }
}
