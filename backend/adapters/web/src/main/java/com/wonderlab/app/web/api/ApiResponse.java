
package com.wonderlab.app.web.api;

public record ApiResponse<T>(
    T data,
    ApiMetadata meta
) {
    public static <T> ApiResponse<T> of(
        T data,
        String requestId
    ) {
        return new ApiResponse<>(
            data,
            ApiMetadata.create(requestId)
        );
    }
}
