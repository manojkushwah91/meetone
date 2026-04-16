package com.meetone.entity;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.DisplayName;


import static org.junit.jupiter.api.Assertions.*;

class UserTests {

    private User user;

    @BeforeEach
    void setUp() {
        user = new User();
    }

    @Test
    @DisplayName("Should create user with constructor")
    void shouldCreateUserWithConstructor() {
        // Given
        String fullName = "John Doe";
        String email = "john.doe@example.com";
        String password = "password123";
        User.Role role = User.Role.USER;

        // When
        User newUser = new User(fullName, email, password, role);

        // Then
        assertEquals(fullName, newUser.getFullName());
        assertEquals(email, newUser.getEmail());
        assertEquals(password, newUser.getPassword());
        assertEquals(role, newUser.getRole());
    }

    @Test
    @DisplayName("Should set and get user properties")
    void shouldSetAndGetUserProperties() {
        // Given
        String fullName = "Jane Smith";
        String email = "jane.smith@example.com";
        String phoneNumber = "+1234567890";

        // When
        user.setFullName(fullName);
        user.setEmail(email);
        user.setPhoneNumber(phoneNumber);
        user.setRole(User.Role.COMPANION);

        // Then
        assertEquals(fullName, user.getFullName());
        assertEquals(email, user.getEmail());
        assertEquals(phoneNumber, user.getPhoneNumber());
        assertEquals(User.Role.COMPANION, user.getRole());
    }

    @Test
    @DisplayName("Should initialize with default role USER")
    void shouldInitializeWithDefaultRole() {
        // Given
        User newUser = new User();

        // Then
        assertEquals(User.Role.USER, newUser.getRole());
    }

    @Test
    @DisplayName("Should handle timestamps manually")
    void shouldHandleTimestamps() {
        // Given
        java.time.LocalDateTime now = java.time.LocalDateTime.now();
        
        // When
        User newUser = new User("Test User", "test@example.com", "password", User.Role.USER);
        
        // Manually set timestamps to test the fields
        newUser.setCreatedAt(now);
        newUser.setUpdatedAt(now);
        
        // Then
        assertEquals(now, newUser.getCreatedAt());
        assertEquals(now, newUser.getUpdatedAt());
        
        // When - simulate update
        java.time.LocalDateTime later = now.plusMinutes(5);
        newUser.setUpdatedAt(later);
        
        // Then
        assertEquals(later, newUser.getUpdatedAt());
    }
}
