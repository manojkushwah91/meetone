package com.meetone.config;

import com.meetone.entity.Companion;
import com.meetone.entity.User;
import com.meetone.entity.Wallet;
import com.meetone.repository.CompanionRepository;
import com.meetone.repository.UserRepository;
import com.meetone.repository.WalletRepository;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.util.Arrays;
import java.util.List;

/**
 * Inserts demo companion profiles when the companions table is empty so discovery works out of the box.
 * Disabled for the {@code test} profile.
 */
@Component
@Profile("!test")
@RequiredArgsConstructor
public class MeetOneDemoDataSeeder implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(MeetOneDemoDataSeeder.class);

    private final CompanionRepository companionRepository;
    private final UserRepository userRepository;
    private final WalletRepository walletRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    @Transactional
    public void run(String... args) {
        if (companionRepository.count() > 0) {
            return;
        }

        log.info("Seeding demo companions (empty catalog)");

        seedCompanion(
                "Priya Sharma",
                "priya.companion@demo.meetone.local",
                "https://i.pravatar.cc/150?img=5",
                26,
                599,
                4.8,
                120,
                "Certified listener and book lover. Great for thoughtful, relaxed cafe conversations.",
                Arrays.asList("Books", "Wellness", "Poetry")
        );
        seedCompanion(
                "Arjun Mehta",
                "arjun.companion@demo.meetone.local",
                "https://i.pravatar.cc/150?img=12",
                29,
                499,
                4.9,
                140,
                "Tech and travel enthusiast. Loves startup stories and weekend hiking tips.",
                Arrays.asList("Tech", "Travel", "Startups")
        );
        seedCompanion(
                "Karthik Iyer",
                "karthik.companion@demo.meetone.local",
                "https://i.pravatar.cc/150?img=33",
                31,
                449,
                4.7,
                76,
                "Stand-up fan and movie buff — perfect if you are new in town and want a laugh.",
                Arrays.asList("Movies", "Comedy", "City guide")
        );
        seedCompanion(
                "Ananya Reddy",
                "ananya.companion@demo.meetone.local",
                "https://i.pravatar.cc/150?img=47",
                27,
                549,
                4.85,
                95,
                "Product designer who loves deep dives on creativity, careers, and Bangalore food spots.",
                Arrays.asList("Design", "Careers", "Food")
        );
        seedCompanion(
                "Rohan Verma",
                "rohan.companion@demo.meetone.local",
                "https://i.pravatar.cc/150?img=59",
                30,
                479,
                4.75,
                88,
                "Former journalist: great listener for life updates, politics light, and weekend plans.",
                Arrays.asList("News", "Listening", "Coffee chats")
        );
    }

    private void seedCompanion(
            String fullName,
            String email,
            String imageUrl,
            int age,
            int rate,
            double rating,
            int sessions,
            String bio,
            List<String> tags
    ) {
        if (userRepository.existsByEmail(email)) {
            return;
        }

        User user = new User();
        user.setFullName(fullName);
        user.setEmail(email);
        user.setPassword(passwordEncoder.encode("Demo#meet1"));
        user.setPhoneNumber("+919900000000");
        user.setRole(User.Role.COMPANION);
        user.setImageUrl(imageUrl);
        User savedUser = userRepository.save(user);

        Wallet wallet = new Wallet();
        wallet.setUser(savedUser);
        wallet.setBalance(0);
        walletRepository.save(wallet);

        Companion companion = new Companion();
        companion.setUser(savedUser);
        companion.setBio(bio);
        companion.setAge(age);
        companion.setRate(rate);
        companion.setRating(rating);
        companion.setSessions(sessions);
        companion.setTags(tags);
        companion.setAvatarGradient("linear-gradient(135deg, hsl(153, 45%, 35%), hsl(175, 50%, 40%))");
        String fn = savedUser.getFullName() == null ? "" : savedUser.getFullName().trim();
        String[] names = fn.split("\\s+");
        if (names.length >= 2) {
            companion.setInitials((names[0].charAt(0) + "" + names[1].charAt(0)).toUpperCase());
        } else if (names.length == 1 && !names[0].isEmpty()) {
            companion.setInitials(names[0].substring(0, Math.min(2, names[0].length())).toUpperCase());
        } else {
            companion.setInitials("U");
        }
        companion.setIsAvailable(true);
        companionRepository.save(companion);
    }
}
