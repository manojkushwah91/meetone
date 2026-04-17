package com.meetone.controller;

import com.meetone.dto.WalletRequest;
import com.meetone.dto.WalletResponse;
import com.meetone.security.SecurityUtils;
import com.meetone.service.WalletService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/wallet")
@RequiredArgsConstructor
@Tag(name = "Wallet", description = "Wallet management APIs")
public class WalletController {

    private final WalletService walletService;

    @GetMapping
    @Operation(summary = "Get current user's wallet")
    public ResponseEntity<WalletResponse> getWallet() {
        Long userId = SecurityUtils.getCurrentUserId();
        return ResponseEntity.ok(walletService.getWalletByUserId(userId));
    }

    @PostMapping("/add")
    @Operation(summary = "Add balance to wallet")
    public ResponseEntity<WalletResponse> addBalance(@Valid @RequestBody WalletRequest request) {
        Long userId = SecurityUtils.getCurrentUserId();
        return ResponseEntity.ok(walletService.addBalance(request, userId));
    }

    @PostMapping("/pay")
    @Operation(summary = "Pay amount from wallet")
    public ResponseEntity<WalletResponse> payAmount(@Valid @RequestBody WalletRequest request) {
        Long userId = SecurityUtils.getCurrentUserId();
        return ResponseEntity.ok(walletService.payAmount(request, userId));
    }
}
