package com.meetone.dto;

import jakarta.validation.constraints.Future;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

import java.time.LocalDateTime;

public class SessionRequest {
    
    @NotNull(message = "Companion ID is required")
    private Long companionId;
    
    @NotNull(message = "Start time is required")
    @Future(message = "Start time must be in the future")
    private LocalDateTime startTime;
    
    @NotNull(message = "End time is required")
    private LocalDateTime endTime;
    
    @NotBlank(message = "Venue name is required")
    private String venueName;
    
    @NotBlank(message = "Venue address is required")
    private String venueAddress;
    
    // Constructors
    public SessionRequest() {}
    
    public SessionRequest(Long companionId, LocalDateTime startTime, LocalDateTime endTime, 
                        String venueName, String venueAddress) {
        this.companionId = companionId;
        this.startTime = startTime;
        this.endTime = endTime;
        this.venueName = venueName;
        this.venueAddress = venueAddress;
    }
    
    // Getters and Setters
    public Long getCompanionId() {
        return companionId;
    }
    
    public void setCompanionId(Long companionId) {
        this.companionId = companionId;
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
}
