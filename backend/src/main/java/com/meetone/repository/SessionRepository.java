package com.meetone.repository;

import com.meetone.entity.Session;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface SessionRepository extends JpaRepository<Session, Long> {
    
    List<Session> findByUserId(Long userId);
    
    List<Session> findByCompanionId(Long companionId);
    
    @Query(
            "SELECT DISTINCT s FROM Session s "
                    + "LEFT JOIN FETCH s.user "
                    + "LEFT JOIN FETCH s.companion c "
                    + "LEFT JOIN FETCH c.user "
                    + "WHERE s.user.id = :userId ORDER BY s.createdAt DESC"
    )
    List<Session> findByUserIdOrderByCreatedAtDesc(@Param("userId") Long userId);
    
    @Query(
            "SELECT DISTINCT s FROM Session s "
                    + "LEFT JOIN FETCH s.user "
                    + "LEFT JOIN FETCH s.companion c "
                    + "LEFT JOIN FETCH c.user "
                    + "WHERE s.companion.id = :companionId ORDER BY s.createdAt DESC"
    )
    List<Session> findByCompanionIdOrderByCreatedAtDesc(@Param("companionId") Long companionId);
    
    @Query("SELECT s FROM Session s WHERE s.status = :status AND s.startTime <= :now AND s.endTime >= :now")
    List<Session> findActiveSessions(@Param("status") Session.SessionStatus status, @Param("now") LocalDateTime now);
    
    @Query("SELECT s FROM Session s WHERE s.user.id = :userId AND s.status IN :statuses")
    List<Session> findByUserIdAndStatusIn(@Param("userId") Long userId, @Param("statuses") List<Session.SessionStatus> statuses);
    
    @Query("SELECT s FROM Session s WHERE s.companion.id = :companionId AND s.status IN :statuses")
    List<Session> findByCompanionIdAndStatusIn(@Param("companionId") Long companionId, @Param("statuses") List<Session.SessionStatus> statuses);
}
