package com.meetone.service;

import com.meetone.dto.MessageRequest;
import com.meetone.dto.MessageResponse;
import com.meetone.entity.Message;
import com.meetone.entity.Session;
import com.meetone.entity.User;
import com.meetone.repository.MessageRepository;
import com.meetone.repository.SessionRepository;
import com.meetone.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class MessageService {

    private final MessageRepository messageRepository;
    private final SessionRepository sessionRepository;
    private final UserRepository userRepository;

    @Transactional(readOnly = true)
    public List<MessageResponse> getMessagesBySessionId(Long sessionId, Long currentUserId) {
        Session session = sessionRepository.findById(sessionId)
                .orElseThrow(() -> new RuntimeException("Session not found"));
        assertSessionParticipant(session, currentUserId);
        return messageRepository.findBySessionIdOrderByTimestampAsc(sessionId).stream()
                .map(this::convertToResponse)
                .collect(Collectors.toList());
    }

    private void assertSessionParticipant(Session session, Long userId) {
        boolean isBooker = session.getUser().getId().equals(userId);
        boolean isCompanionUser = session.getCompanion().getUser().getId().equals(userId);
        if (!isBooker && !isCompanionUser) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "You do not have access to this session");
        }
    }

    @Transactional
    public MessageResponse createMessage(MessageRequest request, Long senderId) {
        Session session = sessionRepository.findById(request.getSessionId())
                .orElseThrow(() -> new RuntimeException("Session not found"));
        
        User sender = userRepository.findById(senderId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        assertSessionParticipant(session, senderId);

        if (session.getStatus() != Session.SessionStatus.ACTIVE) {
            throw new IllegalArgumentException("Messages can only be sent during an active session");
        }

        Message message = new Message();
        message.setSession(session);
        message.setUser(sender);
        message.setContent(request.getContent());

        Message savedMessage = messageRepository.save(message);
        return convertToResponse(savedMessage);
    }

    private MessageResponse convertToResponse(Message message) {
        return new MessageResponse(
                message.getId(),
                message.getSession().getId(),
                message.getUser().getId(),
                message.getUser().getFullName(),
                message.getContent(),
                message.getTimestamp()
        );
    }
}
