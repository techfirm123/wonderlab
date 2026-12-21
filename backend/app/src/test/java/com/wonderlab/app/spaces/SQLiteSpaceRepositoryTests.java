
package com.wonderlab.app.spaces;

import static org.assertj.core.api.Assertions.assertThat;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

import com.wonderlab.app.spaces.Space;
import com.wonderlab.app.spaces.SpaceRepository;
import com.wonderlab.app.spaces.SpaceStatus;

import org.junit.jupiter.api.Test;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;

@SpringBootTest
class SQLiteSpaceRepositoryTests {

    private static final Instant CREATED_AT =
        Instant.parse("2026-12-21T10:00:00Z");

    private static final Instant UPDATED_AT =
        Instant.parse("2026-12-21T11:00:00Z");

    private static final String TEST_DATA_DIRECTORY =
        System.getProperty("java.io.tmpdir")
            + "/wonderlab-space-repository-tests/"
            + UUID.randomUUID();

    @Autowired
    private SpaceRepository spaceRepository;

    @Autowired
    private JdbcTemplate jdbcTemplate;

    @DynamicPropertySource
    static void configureDatabase(DynamicPropertyRegistry registry) {
        registry.add(
            "wonderlab.persistence.sqlite.data-directory",
            () -> TEST_DATA_DIRECTORY
        );
    }

    @Test
    void savesAndRetrievesSpace() {
        Space space = Space.create(
            "Research Lab",
            "Explore new ideas",
            CREATED_AT
        );

        spaceRepository.save(space);

        assertThat(spaceRepository.findById(space.id()))
            .contains(space);
    }

    @Test
    void updatesExistingSpaceWithoutChangingCreationTimestamp() {
        Space original = Space.create(
            "Research Lab",
            "Original description",
            CREATED_AT
        );

        spaceRepository.save(original);

        Space updated = original
            .rename("Learning Lab", UPDATED_AT)
            .updateDescription(
                "Updated description",
                Instant.parse("2026-12-21T12:00:00Z")
            );

        spaceRepository.save(updated);

        Space retrieved = spaceRepository.findById(original.id())
            .orElseThrow();

        assertThat(retrieved.name()).isEqualTo("Learning Lab");
        assertThat(retrieved.description())
            .isEqualTo("Updated description");
        assertThat(retrieved.createdAt()).isEqualTo(CREATED_AT);
        assertThat(retrieved.updatedAt())
            .isEqualTo(Instant.parse("2026-12-21T12:00:00Z"));
    }

    @Test
    void returnsEmptyWhenSpaceDoesNotExist() {
        assertThat(spaceRepository.findById(UUID.randomUUID()))
            .isEmpty();
    }

    @Test
    void returnsOnlyActiveSpacesInActiveListing() {
        Space active = Space.create(
            "Active Space",
            "",
            CREATED_AT
        );

        Space archived = Space.create(
            "Archived Space",
            "",
            CREATED_AT
        ).archive(UPDATED_AT);

        spaceRepository.save(active);
        spaceRepository.save(archived);

        List<Space> results =
            spaceRepository.findAllActiveOrderByUpdatedAtDesc();

        assertThat(results)
            .extracting(Space::id)
            .contains(active.id())
            .doesNotContain(archived.id());
    }

    @Test
    void returnsArchivedSpacesInCompleteListing() {
        Space active = Space.create(
            "Active Space",
            "",
            CREATED_AT
        );

        Space archived = Space.create(
            "Archived Space",
            "",
            CREATED_AT
        ).archive(UPDATED_AT);

        spaceRepository.save(active);
        spaceRepository.save(archived);

        List<Space> results = spaceRepository.findAll();

        assertThat(results)
            .extracting(Space::id)
            .contains(active.id(), archived.id());
    }

    @Test
    void persistsArchivedStatus() {
        Space archived = Space.create(
            "Research Lab",
            "",
            CREATED_AT
        ).archive(UPDATED_AT);

        spaceRepository.save(archived);

        assertThat(spaceRepository.findById(archived.id()))
            .get()
            .extracting(Space::status)
            .isEqualTo(SpaceStatus.ARCHIVED);
    }

    @Test
    void databaseEnforcesSpaceNameConstraint() {
        org.assertj.core.api.Assertions.assertThatThrownBy(() ->
                jdbcTemplate.update(
                    """
                    INSERT INTO spaces (
                        id,
                        name,
                        description,
                        status,
                        created_at,
                        updated_at
                    )
                    VALUES (?, ?, ?, ?, ?, ?)
                    """,
                    UUID.randomUUID().toString(),
                    "   ",
                    "",
                    "ACTIVE",
                    CREATED_AT.toString(),
                    CREATED_AT.toString()
                )
            )
            .isInstanceOf(org.springframework.jdbc.UncategorizedSQLException.class)
            .hasMessageContaining("SQLITE_CONSTRAINT_CHECK");
    }
}
