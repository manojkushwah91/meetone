package com.meetone.dto;

import java.util.List;

public class CompanionResponse {
    
    private Long id;
    private String name;
    private Integer age;
    private String initials;
    private List<String> tags;
    private String bio;
    private Double rating;
    private Integer sessions;
    private Integer rate;
    private String avatarGradient;
    private Boolean isAvailable;
    /** Resolved avatar URL (user profile or placeholder). */
    private String imageUrl;

    // Constructors
    public CompanionResponse() {}

    public CompanionResponse(Long id, String name, Integer age, String initials, List<String> tags,
                             String bio, Double rating, Integer sessions, Integer rate,
                             String avatarGradient, Boolean isAvailable, String imageUrl) {
        this.id = id;
        this.name = name;
        this.age = age;
        this.initials = initials;
        this.tags = tags;
        this.bio = bio;
        this.rating = rating;
        this.sessions = sessions;
        this.rate = rate;
        this.avatarGradient = avatarGradient;
        this.isAvailable = isAvailable;
        this.imageUrl = imageUrl;
    }
    
    // Getters and Setters
    public Long getId() {
        return id;
    }
    
    public void setId(Long id) {
        this.id = id;
    }
    
    public String getName() {
        return name;
    }
    
    public void setName(String name) {
        this.name = name;
    }
    
    public Integer getAge() {
        return age;
    }
    
    public void setAge(Integer age) {
        this.age = age;
    }
    
    public String getInitials() {
        return initials;
    }
    
    public void setInitials(String initials) {
        this.initials = initials;
    }
    
    public List<String> getTags() {
        return tags;
    }
    
    public void setTags(List<String> tags) {
        this.tags = tags;
    }
    
    public String getBio() {
        return bio;
    }
    
    public void setBio(String bio) {
        this.bio = bio;
    }
    
    public Double getRating() {
        return rating;
    }
    
    public void setRating(Double rating) {
        this.rating = rating;
    }
    
    public Integer getSessions() {
        return sessions;
    }
    
    public void setSessions(Integer sessions) {
        this.sessions = sessions;
    }
    
    public Integer getRate() {
        return rate;
    }
    
    public void setRate(Integer rate) {
        this.rate = rate;
    }

    /** Same as {@link #rate}; exposed as hourlyRate for API consumers. */
    public Integer getHourlyRate() {
        return rate;
    }

    public void setHourlyRate(Integer hourlyRate) {
        this.rate = hourlyRate;
    }
    
    public String getAvatarGradient() {
        return avatarGradient;
    }
    
    public void setAvatarGradient(String avatarGradient) {
        this.avatarGradient = avatarGradient;
    }
    
    public Boolean getIsAvailable() {
        return isAvailable;
    }
    
    public void setIsAvailable(Boolean isAvailable) {
        this.isAvailable = isAvailable;
    }

    public String getImageUrl() {
        return imageUrl;
    }

    public void setImageUrl(String imageUrl) {
        this.imageUrl = imageUrl;
    }
}
