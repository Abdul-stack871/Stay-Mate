package com.staymate.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.time.LocalDateTime;

@Entity
@Table(name = "roommate_requests")
public class RoommateRequest {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "student_id", nullable = false)
    private User student;

    @NotBlank
    @Column(name = "preferred_location", nullable = false)
    private String preferredLocation;

    @NotNull
    @Column(nullable = false)
    private Double budget;

    @NotBlank
    @Column(name = "food_preference", nullable = false)
    private String foodPreference; // Veg, Non-Veg, Any

    @NotBlank
    @Column(name = "smoking_preference", nullable = false)
    private String smokingPreference; // Smoking, Non-Smoking, Flexible

    @NotBlank
    @Column(nullable = false)
    private String language;

    @NotBlank
    @Column(nullable = false)
    private String gender; // Male, Female, Any

    @Column(columnDefinition = "TEXT")
    private String description;

    @Column(name = "created_at", nullable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    public RoommateRequest() {
    }

    public RoommateRequest(User student, String preferredLocation, Double budget, String foodPreference,
                           String smokingPreference, String language, String gender, String description) {
        this.student = student;
        this.preferredLocation = preferredLocation;
        this.budget = budget;
        this.foodPreference = foodPreference;
        this.smokingPreference = smokingPreference;
        this.language = language;
        this.gender = gender;
        this.description = description;
        this.createdAt = LocalDateTime.now();
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public User getStudent() {
        return student;
    }

    public void setStudent(User student) {
        this.student = student;
    }

    public String getPreferredLocation() {
        return preferredLocation;
    }

    public void setPreferredLocation(String preferredLocation) {
        this.preferredLocation = preferredLocation;
    }

    public Double getBudget() {
        return budget;
    }

    public void setBudget(Double budget) {
        this.budget = budget;
    }

    public String getFoodPreference() {
        return foodPreference;
    }

    public void setFoodPreference(String foodPreference) {
        this.foodPreference = foodPreference;
    }

    public String getSmokingPreference() {
        return smokingPreference;
    }

    public void setSmokingPreference(String smokingPreference) {
        this.smokingPreference = smokingPreference;
    }

    public String getLanguage() {
        return language;
    }

    public void setLanguage(String language) {
        this.language = language;
    }

    public String getGender() {
        return gender;
    }

    public void setGender(String gender) {
        this.gender = gender;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }
}
