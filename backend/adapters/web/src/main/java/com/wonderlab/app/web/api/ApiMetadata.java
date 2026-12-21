
package com.wonderlab.app.web.api;

import java.time.Instant;

public record ApiMetadata(
    String requestId,
    Instant timestamp
) {
    public static ApiMetadata create(String requestId) {
        return new ApiMetadata(requestId, Instant.now());
    }
}
