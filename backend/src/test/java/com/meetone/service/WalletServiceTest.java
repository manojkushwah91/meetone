package com.meetone.service;

import com.meetone.dto.WalletRequest;
import com.meetone.dto.WalletResponse;
import com.meetone.entity.User;
import com.meetone.entity.Wallet;
import com.meetone.repository.UserRepository;
import com.meetone.repository.WalletRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDateTime;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class WalletServiceTest {

    @Mock
    private WalletRepository walletRepository;

    @Mock
    private UserRepository userRepository;

    @InjectMocks
    private WalletService walletService;

    private User user;
    private Wallet wallet;

    @BeforeEach
    void setUp() {
        user = new User();
        user.setId(1L);
        user.setEmail("u@test.com");
        wallet = new Wallet();
        wallet.setId(10L);
        wallet.setUser(user);
        wallet.setBalance(100);
        wallet.setCreatedAt(LocalDateTime.now().minusDays(1));
        wallet.setUpdatedAt(LocalDateTime.now());
    }

    @Test
    void addBalance_increasesBalance() {
        when(walletRepository.findByUserId(1L)).thenReturn(Optional.of(wallet));
        when(walletRepository.save(any(Wallet.class))).thenAnswer(inv -> inv.getArgument(0));

        WalletResponse out = walletService.addBalance(new WalletRequest(50), 1L);

        assertEquals(150, out.getBalance());
        verify(walletRepository).save(wallet);
    }

    @Test
    void getWalletByUserId_throwsWhenMissing() {
        when(walletRepository.findByUserId(99L)).thenReturn(Optional.empty());
        assertThrows(RuntimeException.class, () -> walletService.getWalletByUserId(99L));
    }
}
