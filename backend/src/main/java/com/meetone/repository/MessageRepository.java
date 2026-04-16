package com.meetone.repository;

import com.meetone.entity.Message;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface MessageRepository extends JpaRepository<Message, Long> {
    
    List<Message> findBySessionId(Long sessionId);
    
    @Query("SELECT m FROM Message m WHERE m.session.id = :sessionId ORDER BY m.timestamp ASC")
    List<Message> findBySessionIdOrderByTimestampAsc(@Param("sessionId") Long sessionId);
    
    @Query("SELECT m FROM Message m WHERE m.session.id = :sessionId AND m.user.id = :senderId ORDER BY m.timestamp ASC")
    List<Message> findBySessionIdAndSenderIdOrderByTimestampAsc(@Param("sessionId") Long sessionId, @Param("senderId") Long senderId);
}
