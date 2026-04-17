package com.meetone.service;

import com.meetone.config.MeetOneConstants;
import com.meetone.dto.AuthRequest;
import com.meetone.dto.AuthResponse;
import com.meetone.dto.RegisterRequest;
import com.meetone.dto.UserProfileResponse;
import com.meetone.entity.User;
import com.meetone.entity.Wallet;
import com.meetone.entity.Companion;
import com.meetone.repository.UserRepository;
import com.meetone.repository.WalletRepository;
import com.meetone.repository.CompanionRepository;
import com.meetone.security.JwtService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final WalletRepository walletRepository;
    private final CompanionRepository companionRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final AuthenticationManager authenticationManager;
    private final UserDetailsService userDetailsService;

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new RuntimeException("Email already exists");
        }

        User user = new User();
        user.setFullName(request.getFullName());
        user.setEmail(request.getEmail());
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setPhoneNumber(request.getPhoneNumber());
        user.setRole(request.getRole());
        user.setImageUrl(MeetOneConstants.DEFAULT_AVATAR_URL);

        User savedUser = userRepository.save(user);

        // Create wallet for the user
        Wallet wallet = new Wallet();
        wallet.setUser(savedUser);
        wallet.setBalance(0);
        walletRepository.save(wallet);

        // Create companion profile if user role is COMPANION
        if (savedUser.getRole() == User.Role.COMPANION) {
            Companion companion = new Companion();
            companion.setUser(savedUser);
            companion.setBio("Professional companion ready to meet new people!");
            companion.setAge(25);
            companion.setRate(50);
            companion.setRating(0.0);
            companion.setSessions(0);
            companion.setTags(java.util.Arrays.asList("Social", "Events", "Conversation"));
            companion.setAvatarGradient("from-blue-400 to-purple-600");
            String fullName = savedUser.getFullName() == null ? "" : savedUser.getFullName().trim();
            if (fullName.length() >= 2) {
                companion.setInitials(fullName.substring(0, 2).toUpperCase());
            } else if (fullName.length() == 1) {
                companion.setInitials(fullName.substring(0, 1).toUpperCase());
            } else {
                companion.setInitials("U");
            }
            companion.setIsAvailable(true);
            companionRepository.save(companion);
        }

        String jwtToken = jwtService.generateTokenWithUserId(
                userDetailsService.loadUserByUsername(savedUser.getEmail()),
                savedUser.getId()
        );

        return new AuthResponse(
                jwtToken,
                savedUser.getId(),
                savedUser.getEmail(),
                savedUser.getFullName(),
                savedUser.getRole().name(),
                savedUser.getImageUrl()
        );
    }

    public AuthResponse login(AuthRequest request) {
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(
                        request.getEmail(),
                        request.getPassword()
                )
        );

        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new RuntimeException("User not found"));

        String jwtToken = jwtService.generateTokenWithUserId(
                userDetailsService.loadUserByUsername(user.getEmail()),
                user.getId()
        );

        return new AuthResponse(
                jwtToken,
                user.getId(),
                user.getEmail(),
                user.getFullName(),
                user.getRole().name(),
                user.getImageUrl()
        );
    }

    @Transactional(readOnly = true)
    public UserProfileResponse getCurrentUserProfile(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        return new UserProfileResponse(
                user.getId(),
                user.getFullName(),
                user.getEmail(),
                user.getRole().name(),
                user.getPhoneNumber(),
                user.getImageUrl() != null && !user.getImageUrl().isBlank()
                        ? user.getImageUrl()
                        : MeetOneConstants.DEFAULT_AVATAR_URL,
                user.getCreatedAt()
        );
    }
}
