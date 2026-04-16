package com.meetone.dto;

import java.time.LocalDateTime;

public class SessionResponse {
    
    private Long id;
    private Long userId;
    private Long companionId;
    private String companionName;
    private LocalDateTime startTime;
    private LocalDateTime endTime;
    private String status;
    private Integer totalCost;
    private String venueName;
    private String venueAddress;
    private LocalDateTime createdAt;
    
    // Constructors
    public SessionResponse() {}
    
    public SessionResponse(Long id, Long userId, Long companionId, String companionName,
                        LocalDateTime startTime, LocalDateTime endTime, String status,
                        Integer totalCost, String venueName, String venueAddress,
                        LocalDateTime createdAt) {
        this.id = id;
        this.userId = userId;
        this.companionId = companionId;
        this.companionName = companionName;
        this.startTime = startTime;
        this.endTime = endTime;
        this.status = status;
        this.totalCost = totalCost;
        this.venueName = venueName;
        this.venueAddress = venueAddress;
        this.createdAt = createdAt;
    }
    
    // Getters and Setters
    public Long getId() {
        return id;
    }
    
    public void setId(Long id) {
        this.id = id;
    }
    
    public Long getUserId() {
        return userId;
    }
    
    public void setUserId(Long userId) {
        this.userId = userId;
    }
    
    public Long getCompanionId() {
        return companionId;
    }
    
    public void setCompanionId(Long companionId) {
        this.companionId = companionId;
    }
    
    public String getCompanionName() {
        return companionName;
    }
    
    public void setCompanionName(String companionName) {
        this.companionName = companionName;
    }
    
    public LocalDateTime getStartTime() {
        return startTime;
    }
    
    public void setStartTime(LocalDateTime startTime) {
        this.startTime = startTime;
    }
    
    public LocalDateTime getEndTime() {
        return endTime;
    }
    
    public void setEndTime(LocalDateTime endTime) {
        this.endTime = endTime;
    }
    
    public String getStatus() {
        return status;
    }
    
    public void setStatus(String status) {
        this.status = status;
    }
    
    public Integer getTotalCost() {
        return totalCost;
    }
    
    public void setTotalCost(Integer totalCost) {
        this.totalCost = totalCost;
    }
    
    public String getVenueName() {
        return venueName;
    }
    
    public void setVenueName(String venueName) {
        this.venueName = venueName;
    }
    
    public String getVenueAddress() {
        return venueAddress;
    }
    
    public void setVenueAddress(String venueAddress) {
        this.venueAddress = venueAddress;
    }
    
    public LocalDateTime getCreatedAt() {
        return createdAt;
    }
    
    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }
}
