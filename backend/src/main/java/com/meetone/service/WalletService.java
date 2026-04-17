package com.meetone.service;

import com.meetone.dto.WalletRequest;
import com.meetone.dto.WalletResponse;
import com.meetone.entity.Wallet;
import com.meetone.repository.UserRepository;
import com.meetone.repository.WalletRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class WalletService {

    private final WalletRepository walletRepository;
    private final UserRepository userRepository;

    public WalletResponse getWalletByUserId(Long userId) {
        Wallet wallet = walletRepository.findByUserId(userId)
                .orElseThrow(() -> new RuntimeException("Wallet not found"));
        return convertToResponse(wallet);
    }

    @Transactional
    public WalletResponse addBalance(WalletRequest request, Long userId) {
        Wallet wallet = walletRepository.findByUserId(userId)
                .orElseThrow(() -> new RuntimeException("Wallet not found"));
        
        wallet.addBalance(request.getAmount());
        Wallet savedWallet = walletRepository.save(wallet);
        return convertToResponse(savedWallet);
    }

    @Transactional
    public WalletResponse payAmount(WalletRequest request, Long userId) {
        Wallet wallet = walletRepository.findByUserId(userId)
                .orElseThrow(() -> new RuntimeException("Wallet not found"));
        
        if (!wallet.deductBalance(request.getAmount())) {
            throw new RuntimeException("Insufficient balance");
        }
        
        Wallet savedWallet = walletRepository.save(wallet);
        return convertToResponse(savedWallet);
    }

    private WalletResponse convertToResponse(Wallet wallet) {
        return new WalletResponse(
                wallet.getId(),
                wallet.getUser().getId(),
                wallet.getBalance(),
                wallet.getCreatedAt(),
                wallet.getUpdatedAt()
        );
    }
}
