
package com.wonderlab.app.workspace;

import java.util.Objects;
import java.util.regex.Pattern;

/**
 * A single section in a workspace definition.
 *
 * The capability identifies an approved frontend renderer.
 * It is not executable code and must never be interpreted as one.
 */
public record WorkspaceSection(
    String id,
    String capability,
    String title
) {
    private static final Pattern ID_PATTERN =
        Pattern.compile("^[a-z][a-z0-9-]{0,63}$");

    private static final Pattern CAPABILITY_PATTERN =
        Pattern.compile("^[a-z][a-z0-9]*(?:\\.[a-z][a-z0-9-]*)+$");

    public static final int MAX_TITLE_LENGTH = 80;

    public WorkspaceSection {
        id = normalize(id, "Section ID is required");
        capability = normalize(
            capability,
            "Section capability is required"
        );
        title = normalize(title, "Section title is required");

        if (!ID_PATTERN.matcher(id).matches()) {
            throw new IllegalArgumentException(
                "Section ID must start with a lowercase letter "
                    + "and contain only lowercase letters, numbers "
                    + "or hyphens"
            );
        }

        if (!CAPABILITY_PATTERN.matcher(capability).matches()) {
            throw new IllegalArgumentException(
                "Capability must be a namespaced identifier"
            );
        }

        if (title.length() > MAX_TITLE_LENGTH) {
            throw new IllegalArgumentException(
                "Section title cannot exceed "
                    + MAX_TITLE_LENGTH
                    + " characters"
            );
        }
    }

    private static String normalize(String value, String message) {
        Objects.requireNonNull(value, message);

        String normalized = value.trim();

        if (normalized.isBlank()) {
            throw new IllegalArgumentException(message);
        }

        return normalized;
    }
}
