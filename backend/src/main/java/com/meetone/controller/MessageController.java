package com.meetone.controller;

import com.meetone.dto.MessageRequest;
import com.meetone.dto.MessageResponse;
import com.meetone.service.MessageService;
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
@RequestMapping("/api/messages")
@RequiredArgsConstructor
@Tag(name = "Messages", description = "Chat messaging APIs")
public class MessageController {

    private final MessageService messageService;
    private final JwtService jwtService;

    @PostMapping
    @Operation(summary = "Send a message")
    public ResponseEntity<MessageResponse> createMessage(@Valid @RequestBody MessageRequest request) {
        Long senderId = getCurrentUserId();
        return ResponseEntity.ok(messageService.createMessage(request, senderId));
    }

    @GetMapping("/session/{sessionId}")
    @Operation(summary = "Get messages for a session")
    public ResponseEntity<List<MessageResponse>> getMessagesBySessionId(
            @Parameter(description = "Session ID") 
            @PathVariable Long sessionId) {
        return ResponseEntity.ok(messageService.getMessagesBySessionId(sessionId));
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
