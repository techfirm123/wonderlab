
package com.wonderlab.app.spaces;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.time.Instant;

import com.wonderlab.app.spaces.Space;
import com.wonderlab.app.spaces.SpaceStatus;

import org.junit.jupiter.api.Test;

class SpaceTests {

    private static final Instant CREATED_AT =
        Instant.parse("2026-12-21T10:00:00Z");

    private static final Instant UPDATED_AT =
        Instant.parse("2026-12-21T11:00:00Z");

    @Test
    void createsActiveSpaceWithGeneratedIdentity() {
        Space space = Space.create(
            "Research Lab",
            "Explore new ideas",
            CREATED_AT
        );

        assertEquals("Research Lab", space.name());
        assertEquals("Explore new ideas", space.description());
        assertEquals(SpaceStatus.ACTIVE, space.status());
        assertEquals(CREATED_AT, space.createdAt());
        assertEquals(CREATED_AT, space.updatedAt());
    }

    @Test
    void trimsNameAndDescription() {
        Space space = Space.create(
            "  Research Lab  ",
            "  Explore new ideas  ",
            CREATED_AT
        );

        assertEquals("Research Lab", space.name());
        assertEquals("Explore new ideas", space.description());
    }

    @Test
    void rejectsBlankName() {
        assertThrows(
            IllegalArgumentException.class,
            () -> Space.create("   ", "", CREATED_AT)
        );
    }

    @Test
    void rejectsNameLongerThanLimit() {
        String name = "a".repeat(
            Space.MAX_NAME_LENGTH + 1
        );

        assertThrows(
            IllegalArgumentException.class,
            () -> Space.create(name, "", CREATED_AT)
        );
    }

    @Test
    void rejectsDescriptionLongerThanLimit() {
        String description = "a".repeat(
            Space.MAX_DESCRIPTION_LENGTH + 1
        );

        assertThrows(
            IllegalArgumentException.class,
            () -> Space.create("Research", description, CREATED_AT)
        );
    }

    @Test
    void renamePreservesIdentityAndCreationTime() {
        Space original = Space.create(
            "Research Lab",
            "",
            CREATED_AT
        );

        Space renamed = original.rename(
            "Learning Lab",
            UPDATED_AT
        );

        assertEquals(original.id(), renamed.id());
        assertEquals(original.createdAt(), renamed.createdAt());
        assertEquals("Learning Lab", renamed.name());
        assertEquals(UPDATED_AT, renamed.updatedAt());
        assertNotEquals(original, renamed);
    }

    @Test
    void updatesDescription() {
        Space original = Space.create(
            "Research Lab",
            "",
            CREATED_AT
        );

        Space updated = original.updateDescription(
            "Research and experimentation",
            UPDATED_AT
        );

        assertEquals(
            "Research and experimentation",
            updated.description()
        );
        assertEquals(original.id(), updated.id());
        assertEquals(UPDATED_AT, updated.updatedAt());
    }

    @Test
    void archivesSpaceWithoutDeletingIt() {
        Space original = Space.create(
            "Research Lab",
            "",
            CREATED_AT
        );

        Space archived = original.archive(UPDATED_AT);

        assertEquals(original.id(), archived.id());
        assertEquals(original.name(), archived.name());
        assertEquals(SpaceStatus.ARCHIVED, archived.status());
        assertEquals(UPDATED_AT, archived.updatedAt());
    }

    @Test
    void archivingAlreadyArchivedSpaceIsIdempotent() {
        Space original = Space.create(
            "Research Lab",
            "",
            CREATED_AT
        );

        Space archived = original.archive(UPDATED_AT);

        assertEquals(archived, archived.archive(UPDATED_AT));
    }

    @Test
    void archivedSpaceCannotBeRenamed() {
        Space archived = Space.create(
            "Research Lab",
            "",
            CREATED_AT
        ).archive(UPDATED_AT);

        assertThrows(
            IllegalStateException.class,
            () -> archived.rename(
                "New Name",
                Instant.parse("2026-12-21T12:00:00Z")
            )
        );
    }

    @Test
    void archivedSpaceCannotHaveDescriptionUpdated() {
        Space archived = Space.create(
            "Research Lab",
            "",
            CREATED_AT
        ).archive(UPDATED_AT);

        assertThrows(
            IllegalStateException.class,
            () -> archived.updateDescription(
                "New description",
                Instant.parse("2026-12-21T12:00:00Z")
            )
        );
    }

    @Test
    void rejectsUpdateBeforePreviousUpdate() {
        Space original = Space.create(
            "Research Lab",
            "",
            CREATED_AT
        );

        assertThrows(
            IllegalArgumentException.class,
            () -> original.rename(
                "New Name",
                Instant.parse("2026-12-21T09:00:00Z")
            )
        );
    }
}
