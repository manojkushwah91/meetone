package com.meetone.controller;

import com.meetone.dto.MessageRequest;
import com.meetone.dto.MessageResponse;
import com.meetone.security.SecurityUtils;
import com.meetone.service.MessageService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/messages")
@RequiredArgsConstructor
@Tag(name = "Messages", description = "Chat messaging APIs")
public class MessageController {

    private final MessageService messageService;

    @PostMapping
    @Operation(summary = "Send a message")
    public ResponseEntity<MessageResponse> createMessage(@Valid @RequestBody MessageRequest request) {
        Long senderId = SecurityUtils.getCurrentUserId();
        return ResponseEntity.ok(messageService.createMessage(request, senderId));
    }

    @GetMapping("/session/{sessionId}")
    @Operation(summary = "Get messages for a session")
    public ResponseEntity<List<MessageResponse>> getMessagesBySessionId(
            @Parameter(description = "Session ID") 
            @PathVariable Long sessionId) {
        Long userId = SecurityUtils.getCurrentUserId();
        return ResponseEntity.ok(messageService.getMessagesBySessionId(sessionId, userId));
    }
}
