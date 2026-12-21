
package com.wonderlab.app.web.api;

import java.time.Instant;

public record ApiError(
    String code,
    String message,
    int status,
    String path,
    String requestId,
    Instant timestamp
) {
    public static ApiError of(
        String code,
        String message,
        int status,
        String path,
        String requestId
    ) {
        return new ApiError(
            code,
            message,
            status,
            path,
            requestId,
            Instant.now()
        );
    }
}
