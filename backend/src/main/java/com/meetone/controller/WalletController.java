package com.meetone.controller;

import com.meetone.dto.WalletRequest;
import com.meetone.dto.WalletResponse;
import com.meetone.service.WalletService;
import com.meetone.security.JwtService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/wallet")
@RequiredArgsConstructor
@Tag(name = "Wallet", description = "Wallet management APIs")
public class WalletController {

    private final WalletService walletService;
    private final JwtService jwtService;

    @GetMapping
    @Operation(summary = "Get current user's wallet")
    public ResponseEntity<WalletResponse> getWallet() {
        Long userId = getCurrentUserId();
        return ResponseEntity.ok(walletService.getWalletByUserId(userId));
    }

    @PostMapping("/add")
    @Operation(summary = "Add balance to wallet")
    public ResponseEntity<WalletResponse> addBalance(@Valid @RequestBody WalletRequest request) {
        Long userId = getCurrentUserId();
        return ResponseEntity.ok(walletService.addBalance(request, userId));
    }

    @PostMapping("/pay")
    @Operation(summary = "Pay amount from wallet")
    public ResponseEntity<WalletResponse> payAmount(@Valid @RequestBody WalletRequest request) {
        Long userId = getCurrentUserId();
        return ResponseEntity.ok(walletService.payAmount(request, userId));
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
