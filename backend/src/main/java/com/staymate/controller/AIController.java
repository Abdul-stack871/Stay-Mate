package com.staymate.controller;

import com.staymate.dto.AIChatRequest;
import com.staymate.service.AIService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/ai")
public class AIController {

    private final AIService aiService;

    @Autowired
    public AIController(AIService aiService) {
        this.aiService = aiService;
    }

    @PostMapping("/chat")
    public ResponseEntity<?> askAI(@Valid @RequestBody AIChatRequest request) {
        try {
            String responseText = aiService.getAIRecommendation(request.getMessage());
            Map<String, String> response = new HashMap<>();
            response.put("reply", responseText);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }
}
