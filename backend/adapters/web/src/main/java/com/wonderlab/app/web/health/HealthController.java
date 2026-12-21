
package com.wonderlab.app.web.health;

import java.sql.Connection;
import java.sql.SQLException;

import javax.sql.DataSource;

import com.wonderlab.app.web.api.ApiResponse;
import com.wonderlab.app.web.api.RequestCorrelationFilter;

import jakarta.servlet.http.HttpServletRequest;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/health")
public class HealthController {

    private final DataSource dataSource;

    public HealthController(DataSource dataSource) {
        this.dataSource = dataSource;
    }

    @GetMapping
    public ResponseEntity<ApiResponse<HealthResponse>> health(
        HttpServletRequest request
    ) {
        HealthResponse response = createHealthResponse();

        return response.status() == HealthStatus.UP
            ? ResponseEntity.ok(wrap(response, request))
            : ResponseEntity
            .status(HttpStatus.SERVICE_UNAVAILABLE)
            .body(wrap(response, request));
    }

    @GetMapping("/live")
    public ResponseEntity<ApiResponse<HealthResponse.ComponentHealth>> live(
        HttpServletRequest request
    ) {
        var response = new HealthResponse.ComponentHealth(
            HealthStatus.UP
        );

        return ResponseEntity.ok(wrap(response, request));
    }

    @GetMapping("/ready")
    public ResponseEntity<ApiResponse<HealthResponse.ReadinessHealth>> ready(
        HttpServletRequest request
    ) {
        var databaseHealth = checkDatabase();

        var readiness = new HealthResponse.ReadinessHealth(
            databaseHealth.status(),
            databaseHealth
        );

        return readiness.status() == HealthStatus.UP
            ? ResponseEntity.ok(wrap(readiness, request))
            : ResponseEntity
            .status(HttpStatus.SERVICE_UNAVAILABLE)
            .body(wrap(readiness, request));
    }

    private HealthResponse createHealthResponse() {
        var liveness = new HealthResponse.ComponentHealth(
            HealthStatus.UP
        );

        var database = checkDatabase();

        var readiness = new HealthResponse.ReadinessHealth(
            database.status(),
            database
        );

        HealthStatus overallStatus =
            readiness.status() == HealthStatus.UP
                ? HealthStatus.UP
                : HealthStatus.DOWN;

        return new HealthResponse(
            overallStatus,
            liveness,
            readiness
        );
    }

    private HealthResponse.DatabaseHealth checkDatabase() {
        try (Connection connection = dataSource.getConnection()) {
            if (connection.isValid(2)) {
                return new HealthResponse.DatabaseHealth(
                    HealthStatus.UP
                );
            }
        } catch (SQLException exception) {
            return new HealthResponse.DatabaseHealth(
                HealthStatus.DOWN
            );
        }

        return new HealthResponse.DatabaseHealth(
            HealthStatus.DOWN
        );
    }

    private <T> ApiResponse<T> wrap(
        T data,
        HttpServletRequest request
    ) {
        Object requestId = request.getAttribute(
            RequestCorrelationFilter.REQUEST_ID_ATTRIBUTE
        );

        String resolvedRequestId = requestId instanceof String value
            ? value
            : "unknown";

        return ApiResponse.of(data, resolvedRequestId);
    }
}
