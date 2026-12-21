
package com.wonderlab.app.web.spaces;

import java.util.List;
import java.util.UUID;

import com.wonderlab.app.spaces.SpaceApplicationService;
import com.wonderlab.app.web.api.ApiResponse;
import com.wonderlab.app.web.api.RequestCorrelationFilter;

import jakarta.servlet.http.HttpServletRequest;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/spaces")
public class SpaceController {

    private final SpaceApplicationService spaceService;

    public SpaceController(SpaceApplicationService spaceService) {
        this.spaceService = spaceService;
    }

    @PostMapping
    public ResponseEntity<ApiResponse<SpaceResponse>> create(
        @RequestBody CreateSpaceRequest request,
        HttpServletRequest httpRequest
    ) {
        var space = spaceService.create(
            request.name(),
            request.description()
        );

        return ResponseEntity
            .status(HttpStatus.CREATED)
            .body(wrap(SpaceResponse.from(space), httpRequest));
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<SpaceResponse>>> listActive(
        HttpServletRequest request
    ) {
        var spaces = spaceService.listActive()
            .stream()
            .map(SpaceResponse::from)
            .toList();

        return ResponseEntity.ok(wrap(spaces, request));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<SpaceResponse>> get(
        @PathVariable("id") UUID id,
        HttpServletRequest request
    ) {
        var space = spaceService.get(id);

        return ResponseEntity.ok(
            wrap(SpaceResponse.from(space), request)
        );
    }

    @PatchMapping("/{id}")
    public ResponseEntity<ApiResponse<SpaceResponse>> update(
        @PathVariable("id") UUID id,
        @RequestBody UpdateSpaceRequest request,
        HttpServletRequest httpRequest
    ) {
        var space = spaceService.update(
            id,
            request.name(),
            request.description()
        );

        return ResponseEntity.ok(
            wrap(SpaceResponse.from(space), httpRequest)
        );
    }

    @PostMapping("/{id}/archive")
    public ResponseEntity<ApiResponse<SpaceResponse>> archive(
        @PathVariable("id") UUID id,
        HttpServletRequest request
    ) {
        var space = spaceService.archive(id);

        return ResponseEntity.ok(
            wrap(SpaceResponse.from(space), request)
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
