package com.meetone.service;

import com.meetone.dto.SessionRequest;
import com.meetone.dto.SessionResponse;
import com.meetone.entity.Companion;
import com.meetone.entity.Session;
import com.meetone.entity.User;
import com.meetone.entity.Wallet;
import com.meetone.repository.CompanionRepository;
import com.meetone.repository.SessionRepository;
import com.meetone.repository.UserRepository;
import com.meetone.repository.WalletRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class SessionService {

    private final SessionRepository sessionRepository;
    private final UserRepository userRepository;
    private final CompanionRepository companionRepository;
    private final WalletRepository walletRepository;

    public List<SessionResponse> getUserSessions(Long userId) {
        return sessionRepository.findByUserIdOrderByCreatedAtDesc(userId).stream()
                .map(this::convertToResponse)
                .collect(Collectors.toList());
    }

    public List<SessionResponse> getCompanionSessions(Long companionId) {
        return sessionRepository.findByCompanionIdOrderByCreatedAtDesc(companionId).stream()
                .map(this::convertToResponse)
                .collect(Collectors.toList());
    }

    @Transactional
    public SessionResponse createSession(SessionRequest request, Long userId) {
        if (request.getStartTime().isBefore(LocalDateTime.now().minusMinutes(2))) {
            throw new IllegalArgumentException("Start time must be in the future");
        }
        if (!request.getEndTime().isAfter(request.getStartTime())) {
            throw new IllegalArgumentException("End time must be after start time");
        }

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        
        Companion companion = companionRepository.findById(request.getCompanionId())
                .orElseThrow(() -> new RuntimeException("Companion not found"));

        if (!companion.getIsAvailable()) {
            throw new RuntimeException("Companion is not available");
        }

        // Calculate total cost (1 hour session)
        Integer totalCost = companion.getRate();

        // Check user wallet balance
        Wallet wallet = walletRepository.findByUserId(userId)
                .orElseThrow(() -> new RuntimeException("Wallet not found"));
        
        if (!wallet.deductBalance(totalCost)) {
            throw new RuntimeException("Insufficient balance");
        }

        Session session = new Session();
        session.setUser(user);
        session.setCompanion(companion);
        session.setStartTime(request.getStartTime());
        session.setEndTime(request.getEndTime());
        session.setTotalCost(totalCost);
        session.setVenueName(request.getVenueName());
        session.setVenueAddress(request.getVenueAddress());
        session.setStatus(Session.SessionStatus.BOOKED);

        walletRepository.save(wallet);
        Session savedSession = sessionRepository.save(session);
        
        // Update companion sessions count
        companion.setSessions(companion.getSessions() + 1);
        companionRepository.save(companion);

        return convertToResponse(savedSession);
    }

    @Transactional
    public SessionResponse updateSessionStatus(Long sessionId, Session.SessionStatus status, Long currentUserId) {
        Session session = sessionRepository.findById(sessionId)
                .orElseThrow(() -> new RuntimeException("Session not found"));
        assertSessionParticipant(session, currentUserId);

        session.setStatus(status);
        Session updatedSession = sessionRepository.save(session);
        return convertToResponse(updatedSession);
    }

    @Transactional(readOnly = true)
    public SessionResponse getSessionById(Long id, Long currentUserId) {
        Session session = sessionRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Session not found"));
        assertSessionParticipant(session, currentUserId);
        return convertToResponse(session);
    }

    private void assertSessionParticipant(Session session, Long userId) {
        boolean isBooker = session.getUser().getId().equals(userId);
        boolean isCompanionUser = session.getCompanion().getUser().getId().equals(userId);
        if (!isBooker && !isCompanionUser) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "You do not have access to this session");
        }
    }

    private SessionResponse convertToResponse(Session session) {
        return new SessionResponse(
                session.getId(),
                session.getUser().getId(),
                session.getCompanion().getId(),
                session.getCompanion().getName(),
                session.getStartTime(),
                session.getEndTime(),
                session.getStatus().name(),
                session.getTotalCost(),
                session.getVenueName(),
                session.getVenueAddress(),
                session.getCreatedAt()
        );
    }
}
