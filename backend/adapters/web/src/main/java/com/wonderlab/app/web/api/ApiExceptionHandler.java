
package com.wonderlab.app.web.api;

import com.wonderlab.app.spaces.SpaceNotFoundException;

import jakarta.servlet.http.HttpServletRequest;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

@RestControllerAdvice
public class ApiExceptionHandler {

    @ExceptionHandler(SpaceNotFoundException.class)
    public ResponseEntity<ApiError> handleSpaceNotFound(
        SpaceNotFoundException exception,
        HttpServletRequest request
    ) {
        return error(
            HttpStatus.NOT_FOUND,
            "SPACE_NOT_FOUND",
            exception.getMessage(),
            request
        );
    }

    @ExceptionHandler(IllegalArgumentException.class)
    public ResponseEntity<ApiError> handleInvalidArgument(
        IllegalArgumentException exception,
        HttpServletRequest request
    ) {
        return error(
            HttpStatus.BAD_REQUEST,
            "INVALID_REQUEST",
            exception.getMessage(),
            request
        );
    }

    @ExceptionHandler(IllegalStateException.class)
    public ResponseEntity<ApiError> handleInvalidState(
        IllegalStateException exception,
        HttpServletRequest request
    ) {
        return error(
            HttpStatus.CONFLICT,
            "RESOURCE_CONFLICT",
            exception.getMessage(),
            request
        );
    }

    @ExceptionHandler(HttpMessageNotReadableException.class)
    public ResponseEntity<ApiError> handleUnreadableRequest(
        HttpMessageNotReadableException exception,
        HttpServletRequest request
    ) {
        return error(
            HttpStatus.BAD_REQUEST,
            "MALFORMED_REQUEST",
            "The request body is missing or contains invalid JSON.",
            request
        );
    }

    @ExceptionHandler(Exception.class)
    public ResponseEntity<ApiError> handleUnexpectedException(
        Exception exception,
        HttpServletRequest request
    ) {
        return error(
            HttpStatus.INTERNAL_SERVER_ERROR,
            "INTERNAL_ERROR",
            "An unexpected error occurred.",
            request
        );
    }

    private ResponseEntity<ApiError> error(
        HttpStatus status,
        String code,
        String message,
        HttpServletRequest request
    ) {
        Object requestId = request.getAttribute(
            RequestCorrelationFilter.REQUEST_ID_ATTRIBUTE
        );

        String resolvedRequestId = requestId instanceof String value
            ? value
            : "unknown";

        ApiError error = ApiError.of(
            code,
            message,
            status.value(),
            request.getRequestURI(),
            resolvedRequestId
        );

        return ResponseEntity.status(status).body(error);
    }
}
