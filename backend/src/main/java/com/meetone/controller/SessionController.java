package com.meetone.controller;

import com.meetone.dto.SessionRequest;
import com.meetone.dto.SessionResponse;
import com.meetone.entity.Session;
import com.meetone.security.SecurityUtils;
import com.meetone.service.SessionService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/sessions")
@RequiredArgsConstructor
@Tag(name = "Sessions", description = "Session booking and management APIs")
public class SessionController {

    private final SessionService sessionService;

    @PostMapping
    @Operation(summary = "Book a new session")
    public ResponseEntity<SessionResponse> createSession(@Valid @RequestBody SessionRequest request) {
        Long userId = SecurityUtils.getCurrentUserId();
        return ResponseEntity.status(HttpStatus.CREATED).body(sessionService.createSession(request, userId));
    }

    @GetMapping("/user")
    @Operation(summary = "Get sessions for current user")
    public ResponseEntity<List<SessionResponse>> getUserSessions() {
        Long userId = SecurityUtils.getCurrentUserId();
        return ResponseEntity.ok(sessionService.getUserSessions(userId));
    }

    @GetMapping("/companion")
    @Operation(summary = "Get sessions for current companion")
    public ResponseEntity<List<SessionResponse>> getCompanionSessions() {
        Long userId = SecurityUtils.getCurrentUserId();
        return ResponseEntity.ok(sessionService.getCompanionSessions(userId));
    }

    @GetMapping("/{id:\\d+}")
    @Operation(summary = "Get session by ID")
    public ResponseEntity<SessionResponse> getSessionById(
            @Parameter(description = "Session ID") 
            @PathVariable Long id) {
        Long userId = SecurityUtils.getCurrentUserId();
        return ResponseEntity.ok(sessionService.getSessionById(id, userId));
    }

    @PutMapping("/{id:\\d+}/status")
    @Operation(summary = "Update session status")
    public ResponseEntity<SessionResponse> updateSessionStatus(
            @Parameter(description = "Session ID") 
            @PathVariable Long id,
            @Parameter(description = "New session status") 
            @RequestParam String status) {
        Session.SessionStatus newStatus;
        try {
            newStatus = Session.SessionStatus.valueOf(status.toUpperCase());
        } catch (IllegalArgumentException ex) {
            throw new IllegalArgumentException("Invalid status. Allowed values: BOOKED, ACTIVE, COMPLETED, CANCELLED");
        }
        Long userId = SecurityUtils.getCurrentUserId();
        return ResponseEntity.ok(sessionService.updateSessionStatus(id, newStatus, userId));
    }
}
