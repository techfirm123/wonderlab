
package com.wonderlab.app.workspace;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.wonderlab.app.workspace.Workspace;
import com.wonderlab.app.workspace.WorkspaceSection;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;
import org.junit.jupiter.api.Test;

class WorkspaceTests {

    private static final Instant NOW =
        Instant.parse("2026-12-21T10:00:00Z");

    @Test
    void createsDefaultWorkspaceForSpace() {
        UUID spaceId = UUID.randomUUID();

        Workspace workspace = Workspace.createDefault(spaceId, NOW);

        assertEquals(spaceId, workspace.spaceId());
        assertEquals(Workspace.CURRENT_SCHEMA_VERSION, workspace.schemaVersion());
        assertEquals("standard", workspace.workspaceType());
        assertEquals(NOW, workspace.createdAt());
        assertEquals(NOW, workspace.updatedAt());
        assertEquals(5, workspace.sections().size());
        assertEquals("overview", workspace.sections().getFirst().id());
        assertEquals(
            "space.overview",
            workspace.sections().getFirst().capability()
        );
    }

    @Test
    void createsUniqueWorkspaceIdentity() {
        UUID spaceId = UUID.randomUUID();

        Workspace first = Workspace.createDefault(spaceId, NOW);
        Workspace second = Workspace.createDefault(spaceId, NOW);

        assertNotEquals(first.id(), second.id());
    }

    @Test
    void preservesWorkspaceIdentityWhenDefinitionIsUpdated() {
        UUID spaceId = UUID.randomUUID();
        Workspace original = Workspace.createDefault(spaceId, NOW);

        Instant updatedAt = NOW.plusSeconds(60);

        Workspace updated = original.updateDefinition(
            1,
            "standard",
            List.of(
                new WorkspaceSection(
                    "overview",
                    "space.overview",
                    "Overview"
                ),
                new WorkspaceSection(
                    "research",
                    "space.research",
                    "Research"
                )
            ),
            updatedAt
        );

        assertEquals(original.id(), updated.id());
        assertEquals(original.spaceId(), updated.spaceId());
        assertEquals(original.createdAt(), updated.createdAt());
        assertEquals(updatedAt, updated.updatedAt());
        assertEquals(2, updated.sections().size());
        assertEquals("research", updated.sections().get(1).id());
    }

    @Test
    void rejectsWorkspaceWithoutSections() {
        assertThrows(
            IllegalArgumentException.class,
            () -> new Workspace(
                UUID.randomUUID(),
                UUID.randomUUID(),
                1,
                "standard",
                List.of(),
                NOW,
                NOW
            )
        );
    }

    @Test
    void rejectsDuplicateSectionIds() {
        WorkspaceSection first = new WorkspaceSection(
            "overview",
            "space.overview",
            "Overview"
        );

        WorkspaceSection duplicate = new WorkspaceSection(
            "overview",
            "space.research",
            "Research"
        );

        assertThrows(
            IllegalArgumentException.class,
            () -> new Workspace(
                UUID.randomUUID(),
                UUID.randomUUID(),
                1,
                "standard",
                List.of(first, duplicate),
                NOW,
                NOW
            )
        );
    }

    @Test
    void rejectsWorkspaceSchemaDowngrade() {
        Workspace workspace = Workspace.createDefault(
            UUID.randomUUID(),
            NOW
        );

        Workspace versionTwo = workspace.updateDefinition(
            2,
            "standard",
            workspace.sections(),
            NOW.plusSeconds(60)
        );

        assertThrows(
            IllegalArgumentException.class,
            () -> versionTwo.updateDefinition(
                1,
                "standard",
                workspace.sections(),
                NOW.plusSeconds(120)
            )
        );
    }

    @Test
    void rejectsUpdateTimestampBeforePreviousUpdate() {
        Workspace workspace = Workspace.createDefault(
            UUID.randomUUID(),
            NOW
        );

        assertThrows(
            IllegalArgumentException.class,
            () -> workspace.updateDefinition(
                1,
                "standard",
                workspace.sections(),
                NOW.minusSeconds(1)
            )
        );
    }

    @Test
    void workspaceSectionsAreImmutable() {
        List<WorkspaceSection> sections = new ArrayList<>();
        sections.add(
            new WorkspaceSection(
                "overview",
                "space.overview",
                "Overview"
            )
        );

        Workspace workspace = new Workspace(
            UUID.randomUUID(),
            UUID.randomUUID(),
            1,
            "standard",
            sections,
            NOW,
            NOW
        );

        sections.clear();

        assertEquals(1, workspace.sections().size());
        assertThrows(
            UnsupportedOperationException.class,
            () -> workspace.sections().clear()
        );
    }

    @Test
    void rejectsInvalidCapabilityIdentifier() {
        assertThrows(
            IllegalArgumentException.class,
            () -> new WorkspaceSection(
                "overview",
                "Space.Overview",
                "Overview"
            )
        );
    }

    @Test
    void normalizesSectionValues() {
        WorkspaceSection section = new WorkspaceSection(
            " overview ",
            " space.overview ",
            " Overview "
        );

        assertEquals("overview", section.id());
        assertEquals("space.overview", section.capability());
        assertEquals("Overview", section.title());
    }
}
