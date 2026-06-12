package com.staymate.controller;

import com.staymate.dto.PropertyRequest;
import com.staymate.model.Property;
import com.staymate.model.PropertyImage;
import com.staymate.model.User;
import com.staymate.security.UserDetailsImpl;
import com.staymate.service.PropertyService;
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
@RequestMapping("/api/properties")
public class PropertyController {

    private final PropertyService propertyService;

    @Autowired
    public PropertyController(PropertyService propertyService) {
        this.propertyService = propertyService;
    }

    @PostMapping
    public ResponseEntity<?> createProperty(@Valid @RequestBody PropertyRequest request,
                                            @AuthenticationPrincipal UserDetailsImpl userDetails) {
        try {
            User currentUser = userDetails.getUser();
            Property property = propertyService.createProperty(request, currentUser);
            return ResponseEntity.ok(mapToResponse(property));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> updateProperty(@PathVariable Long id,
                                            @Valid @RequestBody PropertyRequest request,
                                            @AuthenticationPrincipal UserDetailsImpl userDetails) {
        try {
            User currentUser = userDetails.getUser();
            Property property = propertyService.updateProperty(id, request, currentUser);
            return ResponseEntity.ok(mapToResponse(property));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteProperty(@PathVariable Long id,
                                            @AuthenticationPrincipal UserDetailsImpl userDetails) {
        try {
            User currentUser = userDetails.getUser();
            propertyService.deleteProperty(id, currentUser);
            return ResponseEntity.ok("Property deleted successfully.");
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @PatchMapping("/{id}/availability")
    public ResponseEntity<?> updateAvailability(@PathVariable Long id,
                                                @RequestParam String status,
                                                @AuthenticationPrincipal UserDetailsImpl userDetails) {
        try {
            User currentUser = userDetails.getUser();
            Property property = propertyService.updateAvailability(id, status, currentUser);
            return ResponseEntity.ok(mapToResponse(property));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @GetMapping("/all")
    public ResponseEntity<List<Map<String, Object>>> getAllProperties() {
        List<Property> properties = propertyService.getAllProperties();
        List<Map<String, Object>> response = properties.stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
        return ResponseEntity.ok(response);
    }

    @GetMapping("/search")
    public ResponseEntity<List<Map<String, Object>>> searchProperties(
            @RequestParam(required = false) String location,
            @RequestParam(required = false) Double budget) {
        List<Property> properties = propertyService.searchProperties(location, budget);
        List<Map<String, Object>> response = properties.stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
        return ResponseEntity.ok(response);
    }

    @GetMapping("/owner")
    public ResponseEntity<?> getOwnerProperties(@AuthenticationPrincipal UserDetailsImpl userDetails) {
        try {
            User currentUser = userDetails.getUser();
            List<Property> properties = propertyService.getPropertiesByOwner(currentUser);
            List<Map<String, Object>> response = properties.stream()
                    .map(this::mapToResponse)
                    .collect(Collectors.toList());
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getPropertyById(@PathVariable Long id) {
        try {
            Property property = propertyService.getPropertyById(id);
            return ResponseEntity.ok(mapToResponse(property));
        } catch (Exception e) {
            return ResponseEntity.status(404).body(e.getMessage());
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

        // Basic owner fields to display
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
