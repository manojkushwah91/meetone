package com.meetone.controller;

import com.meetone.dto.SessionResponse;
import com.meetone.service.SessionService;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

import java.util.List;

import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc(addFilters = false)
@ActiveProfiles("test")
class SessionControllerRoutingTest {

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private SessionService sessionService;

    @AfterEach
    void clearSecurityContext() {
        SecurityContextHolder.clearContext();
    }

    @Test
    void getUserSessions_doesNotRouteToIdHandler() throws Exception {
        Long userId = 1L;
        SecurityContextHolder.getContext().setAuthentication(
                new UsernamePasswordAuthenticationToken(userId, null, List.of())
        );
        when(sessionService.getUserSessions(userId)).thenReturn(List.of());

        mockMvc.perform(get("/api/sessions/user"))
                .andExpect(status().isOk());

        verify(sessionService).getUserSessions(userId);
    }

    @Test
    void getSessionById_stillRoutesForNumericIds() throws Exception {
        Long userId = 1L;
        SecurityContextHolder.getContext().setAuthentication(
                new UsernamePasswordAuthenticationToken(userId, null, List.of())
        );

        when(sessionService.getSessionById(123L, userId)).thenReturn(
                new SessionResponse(
                        123L,
                        userId,
                        7L,
                        "Companion",
                        null,
                        null,
                        "BOOKED",
                        100,
                        "Venue",
                        null,
                        null
                )
        );

        mockMvc.perform(get("/api/sessions/123"))
                .andExpect(status().isOk());

        verify(sessionService).getSessionById(123L, userId);
    }
}

