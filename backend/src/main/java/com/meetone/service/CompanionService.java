package com.meetone.service;

import com.meetone.dto.CompanionResponse;
import com.meetone.entity.Companion;
import com.meetone.repository.CompanionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class CompanionService {

    private final CompanionRepository companionRepository;

    public List<CompanionResponse> getAllCompanions() {
        return companionRepository.findAvailableCompanions().stream()
                .map(this::convertToResponse)
                .collect(Collectors.toList());
    }

    public List<CompanionResponse> searchCompanions(String search) {
        if (search == null || search.trim().isEmpty()) {
            return getAllCompanions();
        }
        return companionRepository.searchCompanions(search).stream()
                .map(this::convertToResponse)
                .collect(Collectors.toList());
    }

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
                companion.getIsAvailable()
        );
    }
}
