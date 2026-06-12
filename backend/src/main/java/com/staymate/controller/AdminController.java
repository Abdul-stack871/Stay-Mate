package com.staymate.controller;

import com.staymate.model.Property;
import com.staymate.model.User;
import com.staymate.model.Role;
import com.staymate.repository.PropertyRepository;
import com.staymate.repository.ReviewRepository;
import com.staymate.repository.UserRepository;
import com.staymate.security.UserDetailsImpl;
import com.staymate.service.PropertyService;
import com.staymate.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

    private final UserService userService;
    private final PropertyService propertyService;
    private final UserRepository userRepository;
    private final PropertyRepository propertyRepository;
    private final ReviewRepository reviewRepository;

    @Autowired
    public AdminController(UserService userService, 
                           PropertyService propertyService, 
                           UserRepository userRepository, 
                           PropertyRepository propertyRepository, 
                           ReviewRepository reviewRepository) {
        this.userService = userService;
        this.propertyService = propertyService;
        this.userRepository = userRepository;
        this.propertyRepository = propertyRepository;
        this.reviewRepository = reviewRepository;
    }

    @PatchMapping("/verify-owner/{ownerId}")
    public ResponseEntity<?> verifyOwner(@PathVariable Long ownerId,
                                         @AuthenticationPrincipal UserDetailsImpl adminDetails) {
        try {
            User admin = adminDetails.getUser();
            if (admin.getRole() != Role.ADMIN) {
                return ResponseEntity.status(403).body("Access Denied: Only Admin can verify owners.");
            }
            User verifiedUser = userService.verifyOwner(ownerId);
            return ResponseEntity.ok("Owner " + verifiedUser.getName() + " verified successfully.");
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @GetMapping("/users")
    public ResponseEntity<List<User>> getAllUsers() {
        return ResponseEntity.ok(userService.getAllUsers());
    }

    @DeleteMapping("/properties/{propertyId}")
    public ResponseEntity<?> deleteListing(@PathVariable Long propertyId,
                                           @AuthenticationPrincipal UserDetailsImpl adminDetails) {
        try {
            User admin = adminDetails.getUser();
            propertyService.deleteProperty(propertyId, admin);
            return ResponseEntity.ok("Listing removed successfully by Admin.");
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @GetMapping("/stats")
    public ResponseEntity<Map<String, Object>> getAdminStats() {
        long totalUsers = userRepository.count();
        long totalProperties = propertyRepository.count();
        long totalReviews = reviewRepository.count();
        
        long verifiedOwners = userRepository.findAll().stream()
                .filter(u -> u.getRole() == Role.OWNER && u.isVerified())
                .count();

        // Safe listings (safety rating >= 4.0)
        long safeListings = propertyRepository.findAll().stream()
                .filter(p -> p.getSafetyScore() >= 4.0)
                .count();

        Map<String, Object> stats = new HashMap<>();
        stats.put("totalUsers", totalUsers);
        stats.put("totalProperties", totalProperties);
        stats.put("verifiedOwners", verifiedOwners);
        stats.put("totalReviews", totalReviews);
        stats.put("safeListings", safeListings);
        stats.put("reportsCount", 2); // Sample reported issues count

        return ResponseEntity.ok(stats);
    }
}
