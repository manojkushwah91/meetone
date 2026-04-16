package com.meetone.controller;

import com.meetone.dto.CompanionResponse;
import com.meetone.service.CompanionService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/companions")
@RequiredArgsConstructor
@Tag(name = "Companions", description = "Companion discovery APIs")
public class CompanionController {

    private final CompanionService companionService;

    @GetMapping
    @Operation(summary = "Get all available companions")
    public ResponseEntity<List<CompanionResponse>> getAllCompanions() {
        return ResponseEntity.ok(companionService.getAllCompanions());
    }

    @GetMapping("/search")
    @Operation(summary = "Search companions by name or tags")
    public ResponseEntity<List<CompanionResponse>> searchCompanions(
            @Parameter(description = "Search term for name or tags") 
            @RequestParam(required = false) String search) {
        return ResponseEntity.ok(companionService.searchCompanions(search));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get companion by ID")
    public ResponseEntity<CompanionResponse> getCompanionById(
            @Parameter(description = "Companion ID") 
            @PathVariable Long id) {
        return ResponseEntity.ok(companionService.getCompanionById(id));
    }
}
