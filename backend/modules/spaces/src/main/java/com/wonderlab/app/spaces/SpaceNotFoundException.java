
package com.wonderlab.app.spaces;

import java.util.UUID;

public class SpaceNotFoundException extends RuntimeException {

    public SpaceNotFoundException(UUID id) {
        super("Space not found: " + id);
    }
}
