package com.meetone.service;

import com.meetone.dto.CompanionResponse;
import com.meetone.entity.Companion;
import com.meetone.repository.CompanionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

import static com.meetone.config.MeetOneConstants.DEFAULT_AVATAR_URL;

@Service
@RequiredArgsConstructor
public class CompanionService {

    private final CompanionRepository companionRepository;

    @Transactional(readOnly = true)
    public List<CompanionResponse> getAllCompanions() {
        return companionRepository.findAvailableCompanions().stream()
                .map(this::convertToResponse)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<CompanionResponse> searchCompanions(String search) {
        if (search == null || search.trim().isEmpty()) {
            return getAllCompanions();
        }
        return companionRepository.searchCompanions(search).stream()
                .map(this::convertToResponse)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public CompanionResponse getCompanionById(Long id) {
        Companion companion = companionRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Companion not found"));
        return convertToResponse(companion);
    }

    @Transactional
    public CompanionResponse createCompanion(Companion companion) {
        Companion savedCompanion = companionRepository.save(companion);
        return convertToResponse(savedCompanion);
    }

    private CompanionResponse convertToResponse(Companion companion) {
        String imageUrl = resolveAvatarUrl(companion);
        return new CompanionResponse(
                companion.getId(),
                companion.getName(),
                companion.getAge(),
                companion.getInitials(),
                companion.getTags(),
                companion.getBio(),
                companion.getRating(),
                companion.getSessions(),
                companion.getRate(),
                companion.getAvatarGradient(),
                companion.getIsAvailable(),
                imageUrl
        );
    }

    private static String resolveAvatarUrl(Companion companion) {
        if (companion.getUser() != null) {
            String u = companion.getUser().getImageUrl();
            if (u != null && !u.isBlank()) {
                return u;
            }
        }
        return DEFAULT_AVATAR_URL;
    }
}
