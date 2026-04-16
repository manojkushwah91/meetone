package com.meetone.repository;

import com.meetone.entity.Companion;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface CompanionRepository extends JpaRepository<Companion, Long> {
    
    @Query("SELECT c FROM Companion c WHERE c.isAvailable = true")
    List<Companion> findAvailableCompanions();
    
    @Query("SELECT c FROM Companion c WHERE " +
           "(LOWER(c.user.fullName) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "EXISTS (SELECT 1 FROM c.tags t WHERE LOWER(t) LIKE LOWER(CONCAT('%', :search, '%')))) " +
           "AND c.isAvailable = true")
    List<Companion> searchCompanions(@Param("search") String search);
    
    @Query("SELECT c FROM Companion c JOIN c.tags t WHERE t IN :tags AND c.isAvailable = true")
    List<Companion> findByTagsIn(@Param("tags") List<String> tags);
}
