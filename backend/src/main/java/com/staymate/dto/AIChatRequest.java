package com.staymate.dto;

import jakarta.validation.constraints.NotBlank;

public class AIChatRequest {
    @NotBlank
    private String message;

    public AIChatRequest() {}

    public String getMessage() { return message; }
    public void setMessage(String message) { this.message = message; }
}
