package com.staymate.controller;

import com.staymate.dto.RoommateRequestDto;
import com.staymate.model.RoommateRequest;
import com.staymate.model.User;
import com.staymate.security.UserDetailsImpl;
import com.staymate.service.RoommateService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/roommates")
public class RoommateController {

    private final RoommateService roommateService;

    @Autowired
    public RoommateController(RoommateService roommateService) {
        this.roommateService = roommateService;
    }

    @PostMapping
    public ResponseEntity<?> createRequest(@Valid @RequestBody RoommateRequestDto dto,
                                           @AuthenticationPrincipal UserDetailsImpl userDetails) {
        try {
            User currentStudent = userDetails.getUser();
            RoommateRequest request = roommateService.createRequest(dto, currentStudent);
            return ResponseEntity.ok(request);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteRequest(@PathVariable Long id,
                                           @AuthenticationPrincipal UserDetailsImpl userDetails) {
        try {
            User currentStudent = userDetails.getUser();
            roommateService.deleteRequest(id, currentStudent);
            return ResponseEntity.ok("Roommate request removed successfully.");
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @GetMapping("/all")
    public ResponseEntity<List<RoommateRequest>> getAllRequests() {
        return ResponseEntity.ok(roommateService.getAllRequests());
    }

    @GetMapping("/search")
    public ResponseEntity<List<RoommateRequest>> searchRequests(
            @RequestParam(required = false) String location,
            @RequestParam(required = false) Double budget,
            @RequestParam(required = false) String gender) {
        return ResponseEntity.ok(roommateService.searchRequests(location, budget, gender));
    }
}
