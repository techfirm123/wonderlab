
package com.wonderlab.app.web.api;

import jakarta.servlet.http.HttpServletRequest;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

@RestControllerAdvice
public class ApiExceptionHandler {

    @ExceptionHandler(Exception.class)
    public ResponseEntity<ApiError> handleUnexpectedException(
        Exception exception,
        HttpServletRequest request
    ) {
        Object requestId = request.getAttribute(
            RequestCorrelationFilter.REQUEST_ID_ATTRIBUTE
        );

        String resolvedRequestId = requestId instanceof String value
            ? value
            : "unknown";

        ApiError error = ApiError.of(
            "INTERNAL_ERROR",
            "An unexpected error occurred.",
            HttpStatus.INTERNAL_SERVER_ERROR.value(),
            request.getRequestURI(),
            resolvedRequestId
        );

        return ResponseEntity
            .status(HttpStatus.INTERNAL_SERVER_ERROR)
            .body(error);
    }
}
