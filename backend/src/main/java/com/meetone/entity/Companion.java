package com.meetone.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.util.List;

@Entity
@Table(name = "companions")
public class Companion {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @OneToOne(fetch = FetchType.LAZY)
    @MapsId
    @JoinColumn(name = "user_id")
    private User user;
    
    @NotBlank(message = "Bio is required")
    @Size(max = 500, message = "Bio must not exceed 500 characters")
    @Column(nullable = false)
    private String bio;
    
    @Min(value = 18, message = "Age must be at least 18")
    @Column(nullable = false)
    private Integer age;
    
    @Column(nullable = false)
    private Double rating = 0.0;
    
    @Column(nullable = false)
    private Integer sessions = 0;
    
    @Min(value = 0, message = "Rate must be non-negative")
    @Column(nullable = false)
    private Integer rate = 0;
    
    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "companion_tags", joinColumns = @JoinColumn(name = "companion_id"))
    @Column(name = "tag")
    private List<String> tags;
    
    @Column(name = "avatar_gradient")
    private String avatarGradient;
    
    @Column(name = "initials")
    private String initials;
    
    @Column(name = "is_available")
    private Boolean isAvailable = true;
    
    // Constructors
    public Companion() {}
    
    public Companion(User user, String bio, Integer age, Integer rate, List<String> tags) {
        this.user = user;
        this.bio = bio;
        this.age = age;
        this.rate = rate;
        this.tags = tags;
        this.initials = generateInitials(user.getFullName());
        this.avatarGradient = generateAvatarGradient();
    }
    
    // Helper methods
    private String generateInitials(String fullName) {
        if (fullName == null || fullName.trim().isEmpty()) {
            return "U";
        }
        String[] names = fullName.trim().split("\\s+");
        if (names.length >= 2) {
            return (names[0].charAt(0) + "" + names[1].charAt(0)).toUpperCase();
        } else {
            return names[0].substring(0, Math.min(2, names[0].length())).toUpperCase();
        }
    }
    
    private String generateAvatarGradient() {
        String[] gradients = {
            "linear-gradient(135deg, hsl(153, 45%, 35%), hsl(175, 50%, 40%))",
            "linear-gradient(135deg, hsl(24, 88%, 52%), hsl(350, 70%, 55%))",
            "linear-gradient(135deg, hsl(35, 60%, 45%), hsl(25, 70%, 40%))",
            "linear-gradient(135deg, hsl(280, 60%, 45%), hsl(260, 70%, 40%))",
            "linear-gradient(135deg, hsl(200, 60%, 45%), hsl(220, 70%, 40%))"
        };
        return gradients[(int) (Math.random() * gradients.length)];
    }
    
    // Getters and Setters
    public Long getId() {
        return id;
    }
    
    public void setId(Long id) {
        this.id = id;
    }
    
    public User getUser() {
        return user;
    }
    
    public void setUser(User user) {
        this.user = user;
    }
    
    public String getBio() {
        return bio;
    }
    
    public void setBio(String bio) {
        this.bio = bio;
    }
    
    public Integer getAge() {
        return age;
    }
    
    public void setAge(Integer age) {
        this.age = age;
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
    
    public List<String> getTags() {
        return tags;
    }
    
    public void setTags(List<String> tags) {
        this.tags = tags;
    }
    
    public String getAvatarGradient() {
        return avatarGradient;
    }
    
    public void setAvatarGradient(String avatarGradient) {
        this.avatarGradient = avatarGradient;
    }
    
    public String getInitials() {
        return initials;
    }
    
    public void setInitials(String initials) {
        this.initials = initials;
    }
    
    public Boolean getIsAvailable() {
        return isAvailable;
    }
    
    public void setIsAvailable(Boolean isAvailable) {
        this.isAvailable = isAvailable;
    }
    
    // Convenience methods for frontend compatibility
    public String getName() {
        return user != null ? user.getFullName() : "";
    }
}
