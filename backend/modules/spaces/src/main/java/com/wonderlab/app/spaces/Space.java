
package com.wonderlab.app.spaces;

import java.time.Instant;
import java.util.Objects;
import java.util.UUID;

public record Space(
    UUID id,
    String name,
    String description,
    SpaceStatus status,
    Instant createdAt,
    Instant updatedAt
) {
    public static final int MAX_NAME_LENGTH = 80;
    public static final int MAX_DESCRIPTION_LENGTH = 500;

    public Space {
        Objects.requireNonNull(id, "Space ID is required");
        Objects.requireNonNull(status, "Space status is required");
        Objects.requireNonNull(createdAt, "Creation timestamp is required");
        Objects.requireNonNull(updatedAt, "Update timestamp is required");

        name = validateName(name);
        description = normalizeDescription(description);

        if (updatedAt.isBefore(createdAt)) {
            throw new IllegalArgumentException(
                "Updated timestamp cannot be before creation timestamp"
            );
        }
    }

    public static Space create(
        String name,
        String description,
        Instant now
    ) {
        Objects.requireNonNull(now, "Creation timestamp is required");

        return new Space(
            UUID.randomUUID(),
            name,
            description,
            SpaceStatus.ACTIVE,
            now,
            now
        );
    }

    public Space rename(String newName, Instant now) {
        requireActive();
        validateUpdateTime(now);

        return new Space(
            id,
            newName,
            description,
            status,
            createdAt,
            now
        );
    }

    public Space updateDescription(
        String newDescription,
        Instant now
    ) {
        requireActive();
        validateUpdateTime(now);

        return new Space(
            id,
            name,
            newDescription,
            status,
            createdAt,
            now
        );
    }

    public Space archive(Instant now) {
        validateUpdateTime(now);

        if (status == SpaceStatus.ARCHIVED) {
            return this;
        }

        return new Space(
            id,
            name,
            description,
            SpaceStatus.ARCHIVED,
            createdAt,
            now
        );
    }

    private void requireActive() {
        if (status != SpaceStatus.ACTIVE) {
            throw new IllegalStateException(
                "Archived Spaces cannot be modified"
            );
        }
    }

    private void validateUpdateTime(Instant now) {
        Objects.requireNonNull(now, "Update timestamp is required");

        if (now.isBefore(updatedAt)) {
            throw new IllegalArgumentException(
                "Update timestamp cannot be before the previous update"
            );
        }
    }

    private static String validateName(String value) {
        if (value == null || value.isBlank()) {
            throw new IllegalArgumentException(
                "Space name is required"
            );
        }

        String normalized = value.trim();

        if (normalized.length() > MAX_NAME_LENGTH) {
            throw new IllegalArgumentException(
                "Space name cannot exceed "
                    + MAX_NAME_LENGTH
                    + " characters"
            );
        }

        return normalized;
    }

    private static String normalizeDescription(String value) {
        String normalized = value == null ? "" : value.trim();

        if (normalized.length() > MAX_DESCRIPTION_LENGTH) {
            throw new IllegalArgumentException(
                "Space description cannot exceed "
                    + MAX_DESCRIPTION_LENGTH
                    + " characters"
            );
        }

        return normalized;
    }
}
