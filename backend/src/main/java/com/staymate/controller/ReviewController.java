package com.staymate.controller;

import com.staymate.dto.ReviewRequest;
import com.staymate.model.Review;
import com.staymate.model.User;
import com.staymate.security.UserDetailsImpl;
import com.staymate.service.ReviewService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/reviews")
public class ReviewController {

    private final ReviewService reviewService;

    @Autowired
    public ReviewController(ReviewService reviewService) {
        this.reviewService = reviewService;
    }

    @PostMapping("/{propertyId}")
    public ResponseEntity<?> submitReview(@PathVariable Long propertyId,
                                          @Valid @RequestBody ReviewRequest request,
                                          @AuthenticationPrincipal UserDetailsImpl userDetails) {
        try {
            User student = userDetails.getUser();
            Review review = reviewService.addReview(propertyId, request, student);
            return ResponseEntity.ok(mapToResponse(review));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @GetMapping("/{propertyId}")
    public ResponseEntity<?> getReviewsForProperty(@PathVariable Long propertyId) {
        try {
            List<Review> reviews = reviewService.getReviewsByProperty(propertyId);
            List<Map<String, Object>> response = reviews.stream()
                    .map(this::mapToResponse)
                    .collect(Collectors.toList());
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    private Map<String, Object> mapToResponse(Review r) {
        Map<String, Object> map = new HashMap<>();
        map.put("id", r.getId());
        map.put("rating", r.getRating());
        map.put("safetyScore", r.getSafetyScore());
        map.put("comment", r.getComment());
        map.put("createdAt", r.getCreatedAt());

        Map<String, Object> author = new HashMap<>();
        author.put("id", r.getStudent().getId());
        author.put("name", r.getStudent().getName());
        map.put("student", author);

        return map;
    }
}
