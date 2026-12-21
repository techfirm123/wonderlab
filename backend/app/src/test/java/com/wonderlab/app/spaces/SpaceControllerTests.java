
package com.wonderlab.app.spaces;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.util.UUID;

import com.jayway.jsonpath.JsonPath;

import org.junit.jupiter.api.Test;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

@SpringBootTest
@AutoConfigureMockMvc
class SpaceControllerTests {

    private static final String TEST_DATA_DIRECTORY =
        System.getProperty("java.io.tmpdir")
            + "/wonderlab-space-controller-tests/"
            + UUID.randomUUID();

    @Autowired
    private MockMvc mockMvc;

    @DynamicPropertySource
    static void configureDatabase(DynamicPropertyRegistry registry) {
        registry.add(
            "wonderlab.persistence.sqlite.data-directory",
            () -> TEST_DATA_DIRECTORY
        );
    }

    @Test
    void createsUpdatesArchivesAndRetrievesSpace() throws Exception {
        MvcResult created = mockMvc.perform(
                post("/api/v1/spaces")
                    .contentType(MediaType.APPLICATION_JSON)
                    .content("""
                        {
                            "name": "Research Lab",
                            "description": "Explore new ideas"
                        }
                        """)
            )
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.data.name").value("Research Lab"))
            .andExpect(jsonPath("$.data.description")
                .value("Explore new ideas"))
            .andExpect(jsonPath("$.data.status").value("ACTIVE"))
            .andExpect(jsonPath("$.meta.requestId").isNotEmpty())
            .andReturn();

        String id = JsonPath.read(
            created.getResponse().getContentAsString(),
            "$.data.id"
        );

        mockMvc.perform(
                patch("/api/v1/spaces/{id}", id)
                    .contentType(MediaType.APPLICATION_JSON)
                    .content("""
                        {
                            "name": "Learning Lab",
                            "description": "Build and learn"
                        }
                        """)
            )
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.data.id").value(id))
            .andExpect(jsonPath("$.data.name").value("Learning Lab"))
            .andExpect(jsonPath("$.data.description")
                .value("Build and learn"))
            .andExpect(jsonPath("$.data.status").value("ACTIVE"));

        mockMvc.perform(
                post("/api/v1/spaces/{id}/archive", id)
            )
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.data.status").value("ARCHIVED"));

        mockMvc.perform(
                get("/api/v1/spaces/{id}", id)
            )
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.data.id").value(id))
            .andExpect(jsonPath("$.data.status").value("ARCHIVED"));
    }

    @Test
    void activeListingExcludesArchivedSpaces() throws Exception {
        MvcResult created = mockMvc.perform(
                post("/api/v1/spaces")
                    .contentType(MediaType.APPLICATION_JSON)
                    .content("""
                        {
                            "name": "Temporary Space",
                            "description": ""
                        }
                        """)
            )
            .andExpect(status().isCreated())
            .andReturn();

        String id = JsonPath.read(
            created.getResponse().getContentAsString(),
            "$.data.id"
        );

        mockMvc.perform(post("/api/v1/spaces/{id}/archive", id))
            .andExpect(status().isOk());

        mockMvc.perform(get("/api/v1/spaces"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.data[?(@.id == '%s')]".formatted(id))
                .isEmpty());
    }

    @Test
    void rejectsBlankSpaceName() throws Exception {
        mockMvc.perform(
                post("/api/v1/spaces")
                    .contentType(MediaType.APPLICATION_JSON)
                    .content("""
                        {
                            "name": "   ",
                            "description": ""
                        }
                        """)
            )
            .andExpect(status().isBadRequest())
            .andExpect(jsonPath("$.code").value("INVALID_REQUEST"))
            .andExpect(jsonPath("$.status").value(400));
    }

    @Test
    void returnsNotFoundForUnknownSpace() throws Exception {
        mockMvc.perform(
                get("/api/v1/spaces/{id}", UUID.randomUUID())
            )
            .andDo(org.springframework.test.web.servlet.result.MockMvcResultHandlers.print())
            .andExpect(status().isNotFound())
            .andExpect(jsonPath("$.code").value("SPACE_NOT_FOUND"))
            .andExpect(jsonPath("$.status").value(404));
    }

    @Test
    void rejectsPatchWithoutAnyFields() throws Exception {
        mockMvc.perform(
                patch("/api/v1/spaces/{id}", UUID.randomUUID())
                    .contentType(MediaType.APPLICATION_JSON)
                    .content("{}")
            )
            .andExpect(status().isBadRequest())
            .andExpect(jsonPath("$.code").value("INVALID_REQUEST"));
    }

    @Test
    void preservesRequestCorrelationHeader() throws Exception {
        mockMvc.perform(
                get("/api/v1/spaces")
                    .header("X-Request-Id", "spaces-api-test-001")
            )
            .andExpect(status().isOk())
            .andExpect(header().string(
                "X-Request-Id",
                "spaces-api-test-001"
            ))
            .andExpect(jsonPath("$.meta.requestId")
                .value("spaces-api-test-001"));
    }
}
