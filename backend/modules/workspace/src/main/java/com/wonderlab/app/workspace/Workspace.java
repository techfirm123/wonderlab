
package com.wonderlab.app.workspace;

import java.time.Instant;
import java.util.HashSet;
import java.util.List;
import java.util.Objects;
import java.util.Set;
import java.util.UUID;
import java.util.regex.Pattern;

/**
 * Defines the structured working environment associated with a Space.
 *
 * Workspace contains presentation composition metadata only.
 * Conversations, objectives, knowledge and artifacts remain
 * independent domain entities.
 */
public record Workspace(
    UUID id,
    UUID spaceId,
    int schemaVersion,
    String workspaceType,
    List<WorkspaceSection> sections,
    Instant createdAt,
    Instant updatedAt
) {
    public static final int CURRENT_SCHEMA_VERSION = 1;
    public static final int MAX_SECTIONS = 20;
    public static final String DEFAULT_WORKSPACE_TYPE = "standard";

    private static final Pattern WORKSPACE_TYPE_PATTERN =
        Pattern.compile("^[a-z][a-z0-9-]{0,39}$");

    public Workspace {
        Objects.requireNonNull(id, "Workspace ID is required");
        Objects.requireNonNull(spaceId, "Space ID is required");
        Objects.requireNonNull(createdAt, "Creation timestamp is required");
        Objects.requireNonNull(updatedAt, "Update timestamp is required");

        if (schemaVersion < 1) {
            throw new IllegalArgumentException(
                "Workspace schema version must be positive"
            );
        }

        workspaceType = normalizeWorkspaceType(workspaceType);
        sections = validateSections(sections);

        if (updatedAt.isBefore(createdAt)) {
            throw new IllegalArgumentException(
                "Updated timestamp cannot be before creation timestamp"
            );
        }
    }

    /**
     * Creates the initial standard workspace for a Space.
     */
    public static Workspace createDefault(UUID spaceId, Instant now) {
        Objects.requireNonNull(spaceId, "Space ID is required");
        Objects.requireNonNull(now, "Creation timestamp is required");

        return new Workspace(
            UUID.randomUUID(),
            spaceId,
            CURRENT_SCHEMA_VERSION,
            DEFAULT_WORKSPACE_TYPE,
            defaultSections(),
            now,
            now
        );
    }

    /**
     * Replaces the workspace composition while preserving its identity.
     *
     * Schema versions may advance but cannot be downgraded.
     */
    public Workspace updateDefinition(
        int newSchemaVersion,
        String newWorkspaceType,
        List<WorkspaceSection> newSections,
        Instant now
    ) {
        Objects.requireNonNull(now, "Update timestamp is required");

        if (now.isBefore(updatedAt)) {
            throw new IllegalArgumentException(
                "Update timestamp cannot be before the previous update"
            );
        }

        if (newSchemaVersion < schemaVersion) {
            throw new IllegalArgumentException(
                "Workspace schema version cannot be downgraded"
            );
        }

        return new Workspace(
            id,
            spaceId,
            newSchemaVersion,
            newWorkspaceType,
            newSections,
            createdAt,
            now
        );
    }

    private static List<WorkspaceSection> defaultSections() {
        return List.of(
            new WorkspaceSection(
                "overview",
                "space.overview",
                "Overview"
            ),
            new WorkspaceSection(
                "conversations",
                "space.conversations",
                "Conversations"
            ),
            new WorkspaceSection(
                "objectives",
                "space.objectives",
                "Objectives"
            ),
            new WorkspaceSection(
                "knowledge",
                "space.knowledge",
                "Knowledge"
            ),
            new WorkspaceSection(
                "artifacts",
                "space.artifacts",
                "Artifacts"
            )
        );
    }

    private static String normalizeWorkspaceType(String value) {
        Objects.requireNonNull(value, "Workspace type is required");

        String normalized = value.trim();

        if (!WORKSPACE_TYPE_PATTERN.matcher(normalized).matches()) {
            throw new IllegalArgumentException(
                "Workspace type must start with a lowercase letter "
                    + "and contain only lowercase letters, numbers "
                    + "or hyphens"
            );
        }

        return normalized;
    }

    private static List<WorkspaceSection> validateSections(
        List<WorkspaceSection> value
    ) {
        Objects.requireNonNull(value, "Workspace sections are required");

        List<WorkspaceSection> normalized = List.copyOf(value);

        if (normalized.isEmpty()) {
            throw new IllegalArgumentException(
                "A workspace must contain at least one section"
            );
        }

        if (normalized.size() > MAX_SECTIONS) {
            throw new IllegalArgumentException(
                "A workspace cannot contain more than "
                    + MAX_SECTIONS
                    + " sections"
            );
        }

        Set<String> sectionIds = new HashSet<>();

        for (WorkspaceSection section : normalized) {
            Objects.requireNonNull(
                section,
                "Workspace sections cannot contain null values"
            );

            if (!sectionIds.add(section.id())) {
                throw new IllegalArgumentException(
                    "Workspace section IDs must be unique: "
                        + section.id()
                );
            }
        }

        return normalized;
    }
}
