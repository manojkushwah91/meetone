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
import java.util.Collections;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class SessionService {

    private final SessionRepository sessionRepository;
    private final UserRepository userRepository;
    private final CompanionRepository companionRepository;
    private final WalletRepository walletRepository;

    @Transactional(readOnly = true)
    public List<SessionResponse> getUserSessions(Long userId) {
        return sessionRepository.findByUserIdOrderByCreatedAtDesc(userId).stream()
                .map(this::convertToResponse)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<SessionResponse> getCompanionSessions(Long userId) {
        return companionRepository.findByUser_Id(userId)
                .map(companion -> sessionRepository.findByCompanionIdOrderByCreatedAtDesc(companion.getId()).stream()
                        .map(this::convertToResponse)
                        .collect(Collectors.toList()))
                .orElse(Collections.emptyList());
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
    public SessionResponse updateSessionStatus(Long sessionId, Session.SessionStatus newStatus, Long currentUserId) {
        Session session = sessionRepository.findById(sessionId)
                .orElseThrow(() -> new RuntimeException("Session not found"));
        assertSessionParticipant(session, currentUserId);

        Session.SessionStatus current = session.getStatus();
        validateStatusTransition(current, newStatus);

        session.setStatus(newStatus);
        Session updatedSession = sessionRepository.save(session);
        return convertToResponse(updatedSession);
    }

    private void validateStatusTransition(Session.SessionStatus current, Session.SessionStatus next) {
        if (current == next) {
            return;
        }
        switch (current) {
            case BOOKED:
                if (next != Session.SessionStatus.ACTIVE && next != Session.SessionStatus.CANCELLED) {
                    throw new IllegalArgumentException("From BOOKED you can only move to ACTIVE or CANCELLED");
                }
                break;
            case ACTIVE:
                if (next != Session.SessionStatus.COMPLETED) {
                    throw new IllegalArgumentException("From ACTIVE you can only complete the session");
                }
                break;
            case COMPLETED:
            case CANCELLED:
                throw new IllegalArgumentException("Session is already finished");
            default:
                throw new IllegalArgumentException("Invalid session status transition");
        }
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
        Long resolvedUserId = session.getUser() != null ? session.getUser().getId() : null;
        Long resolvedCompanionId = session.getCompanion() != null ? session.getCompanion().getId() : null;
        String resolvedCompanionName = session.getCompanion() != null ? session.getCompanion().getName() : "Unknown";
        String resolvedStatus = session.getStatus() != null ? session.getStatus().name() : Session.SessionStatus.BOOKED.name();
        return new SessionResponse(
                session.getId(),
                resolvedUserId,
                resolvedCompanionId,
                resolvedCompanionName,
                session.getStartTime(),
                session.getEndTime(),
                resolvedStatus,
                session.getTotalCost(),
                session.getVenueName(),
                session.getVenueAddress(),
                session.getCreatedAt()
        );
    }
}
