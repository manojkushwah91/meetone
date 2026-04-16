package com.meetone.controller;

import com.meetone.dto.SessionRequest;
import com.meetone.dto.SessionResponse;
import com.meetone.entity.Session;
import com.meetone.service.SessionService;
import com.meetone.security.JwtService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/sessions")
@RequiredArgsConstructor
@Tag(name = "Sessions", description = "Session booking and management APIs")
public class SessionController {

    private final SessionService sessionService;
    private final JwtService jwtService;

    @PostMapping
    @Operation(summary = "Book a new session")
    public ResponseEntity<SessionResponse> createSession(@Valid @RequestBody SessionRequest request) {
        Long userId = getCurrentUserId();
        return ResponseEntity.ok(sessionService.createSession(request, userId));
    }

    @GetMapping("/user")
    @Operation(summary = "Get sessions for current user")
    public ResponseEntity<List<SessionResponse>> getUserSessions() {
        Long userId = getCurrentUserId();
        return ResponseEntity.ok(sessionService.getUserSessions(userId));
    }

    @GetMapping("/companion")
    @Operation(summary = "Get sessions for current companion")
    public ResponseEntity<List<SessionResponse>> getCompanionSessions() {
        Long userId = getCurrentUserId();
        return ResponseEntity.ok(sessionService.getCompanionSessions(userId));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get session by ID")
    public ResponseEntity<SessionResponse> getSessionById(
            @Parameter(description = "Session ID") 
            @PathVariable Long id) {
        return ResponseEntity.ok(sessionService.getSessionById(id));
    }

    @PutMapping("/{id}/status")
    @Operation(summary = "Update session status")
    public ResponseEntity<SessionResponse> updateSessionStatus(
            @Parameter(description = "Session ID") 
            @PathVariable Long id,
            @Parameter(description = "New session status") 
            @RequestParam String status) {
        Session.SessionStatus newStatus = Session.SessionStatus.valueOf(status.toUpperCase());
        return ResponseEntity.ok(sessionService.updateSessionStatus(id, newStatus));
    }

    private Long getCurrentUserId() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !authentication.isAuthenticated()) {
            throw new RuntimeException("User not authenticated");
        }
        
        // Get user ID from authentication principal
        return (Long) authentication.getPrincipal();
    }
}
