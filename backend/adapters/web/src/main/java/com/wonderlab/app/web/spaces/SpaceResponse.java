
package com.wonderlab.app.web.spaces;

import java.time.Instant;
import java.util.UUID;

import com.wonderlab.app.spaces.Space;
import com.wonderlab.app.spaces.SpaceStatus;

public record SpaceResponse(
    UUID id,
    String name,
    String description,
    SpaceStatus status,
    Instant createdAt,
    Instant updatedAt
) {
    public static SpaceResponse from(Space space) {
        return new SpaceResponse(
            space.id(),
            space.name(),
            space.description(),
            space.status(),
            space.createdAt(),
            space.updatedAt()
        );
    }
}
