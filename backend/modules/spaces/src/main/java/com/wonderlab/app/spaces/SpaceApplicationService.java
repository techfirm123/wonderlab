
package com.wonderlab.app.spaces;

import java.time.Clock;
import java.util.List;
import java.util.Objects;
import java.util.UUID;

public class SpaceApplicationService {

    private final SpaceRepository spaceRepository;
    private final Clock clock;

    public SpaceApplicationService(
        SpaceRepository spaceRepository,
        Clock clock
    ) {
        this.spaceRepository = Objects.requireNonNull(spaceRepository);
        this.clock = Objects.requireNonNull(clock);
    }

    public Space create(String name, String description) {
        Space space = Space.create(
            name,
            description,
            clock.instant()
        );

        return spaceRepository.save(space);
    }

    public List<Space> listActive() {
        return spaceRepository.findAllActiveOrderByUpdatedAtDesc();
    }

    public Space get(UUID id) {
        return spaceRepository.findById(id)
            .orElseThrow(() -> new SpaceNotFoundException(id));
    }

    public Space update(
        UUID id,
        String name,
        String description
    ) {
        if (name == null && description == null) {
            throw new IllegalArgumentException(
                "At least one field must be provided"
            );
        }

        Space existing = get(id);
        var now = clock.instant();

        Space updated = existing;

        if (name != null) {
            updated = updated.rename(name, now);
        }

        if (description != null) {
            updated = updated.updateDescription(description, now);
        }

        return spaceRepository.save(updated);
    }

    public Space archive(UUID id) {
        Space existing = get(id);
        Space archived = existing.archive(clock.instant());

        return spaceRepository.save(archived);
    }
}
