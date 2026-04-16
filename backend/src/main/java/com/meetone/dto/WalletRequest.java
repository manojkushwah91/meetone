package com.meetone.dto;

import jakarta.validation.constraints.Positive;

public class WalletRequest {
    
    @Positive(message = "Amount must be positive")
    private Integer amount;
    
    // Constructors
    public WalletRequest() {}
    
    public WalletRequest(Integer amount) {
        this.amount = amount;
    }
    
    // Getters and Setters
    public Integer getAmount() {
        return amount;
    }
    
    public void setAmount(Integer amount) {
        this.amount = amount;
    }
}
