package com.staymate.controller;

import com.staymate.model.Property;
import com.staymate.model.PropertyImage;
import com.staymate.model.User;
import com.staymate.security.UserDetailsImpl;
import com.staymate.service.PropertyService;
import com.staymate.service.WishlistService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/wishlist")
public class WishlistController {

    private final WishlistService wishlistService;
    private final PropertyService propertyService;

    @Autowired
    public WishlistController(WishlistService wishlistService, PropertyService propertyService) {
        this.wishlistService = wishlistService;
        this.propertyService = propertyService;
    }

    @PostMapping("/{propertyId}")
    public ResponseEntity<?> addToWishlist(@PathVariable Long propertyId,
                                            @AuthenticationPrincipal UserDetailsImpl userDetails) {
        try {
            User student = userDetails.getUser();
            wishlistService.addToWishlist(propertyId, student);
            return ResponseEntity.ok("Property added to wishlist successfully.");
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @DeleteMapping("/{propertyId}")
    public ResponseEntity<?> removeFromWishlist(@PathVariable Long propertyId,
                                                 @AuthenticationPrincipal UserDetailsImpl userDetails) {
        try {
            User student = userDetails.getUser();
            wishlistService.removeFromWishlist(propertyId, student);
            return ResponseEntity.ok("Property removed from wishlist successfully.");
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @GetMapping
    public ResponseEntity<?> getWishlist(@AuthenticationPrincipal UserDetailsImpl userDetails) {
        try {
            User student = userDetails.getUser();
            List<Property> properties = wishlistService.getWishlistProperties(student);
            List<Map<String, Object>> response = properties.stream()
                    .map(this::mapToResponse)
                    .collect(Collectors.toList());
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @GetMapping("/{propertyId}/status")
    public ResponseEntity<?> getWishlistStatus(@PathVariable Long propertyId,
                                                @AuthenticationPrincipal UserDetailsImpl userDetails) {
        try {
            User student = userDetails.getUser();
            boolean isWishlisted = wishlistService.isWishlisted(propertyId, student);
            Map<String, Object> result = new HashMap<>();
            result.put("wishlisted", isWishlisted);
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    private Map<String, Object> mapToResponse(Property p) {
        Map<String, Object> map = new HashMap<>();
        map.put("id", p.getId());
        map.put("name", p.getName());
        map.put("type", p.getType());
        map.put("description", p.getDescription());
        map.put("rentAmount", p.getRentAmount());
        map.put("advanceDeposit", p.getAdvanceDeposit());
        map.put("address", p.getAddress());
        map.put("latitude", p.getLatitude());
        map.put("longitude", p.getLongitude());
        map.put("facilities", p.getFacilities());
        map.put("availabilityStatus", p.getAvailabilityStatus());
        map.put("averageRating", p.getAverageRating());
        map.put("safetyScore", p.getSafetyScore());
        map.put("createdAt", p.getCreatedAt());

        Map<String, Object> owner = new HashMap<>();
        owner.put("id", p.getOwner().getId());
        owner.put("name", p.getOwner().getName());
        owner.put("email", p.getOwner().getEmail());
        owner.put("phone", p.getOwner().getPhone());
        owner.put("isVerified", p.getOwner().isVerified());
        map.put("owner", owner);

        List<PropertyImage> media = propertyService.getPropertyImages(p);
        List<String> images = media.stream()
                .filter(m -> !m.getIsVideo())
                .map(PropertyImage::getUrl)
                .collect(Collectors.toList());
        List<String> videos = media.stream()
                .filter(PropertyImage::getIsVideo)
                .map(PropertyImage::getUrl)
                .collect(Collectors.toList());

        map.put("images", images);
        map.put("videos", videos);

        return map;
    }
}
