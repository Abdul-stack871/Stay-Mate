package com.staymate.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.time.LocalDateTime;

@Entity
@Table(name = "properties")
public class Property {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank
    @Column(nullable = false)
    private String name;

    @NotBlank
    @Column(nullable = false)
    private String type; // Flat, PG, Room, Shared, etc.

    @Column(columnDefinition = "TEXT")
    private String description;

    @NotNull
    @Column(name = "rent_amount", nullable = false)
    private Double rentAmount;

    @NotNull
    @Column(name = "advance_deposit", nullable = false)
    private Double advanceDeposit;

    @NotBlank
    @Column(nullable = false)
    private String address;

    @NotNull
    @Column(nullable = false)
    private Double latitude;

    @NotNull
    @Column(nullable = false)
    private Double longitude;

    @Column(columnDefinition = "TEXT")
    private String facilities; // Comma separated list of features like Wifi, AC, Food, Gym

    @NotBlank
    @Column(name = "availability_status", nullable = false)
    private String availabilityStatus = "AVAILABLE"; // AVAILABLE, OCCUPIED

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "owner_id", nullable = false)
    private User owner;

    @Column(name = "average_rating")
    private Double averageRating = 0.0;

    @Column(name = "safety_score")
    private Double safetyScore = 5.0; // Initial default safety score out of 5

    @Column(name = "created_at", nullable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    public Property() {
    }

    public Property(String name, String type, String description, Double rentAmount, Double advanceDeposit,
                    String address, Double latitude, Double longitude, String facilities, User owner) {
        this.name = name;
        this.type = type;
        this.description = description;
        this.rentAmount = rentAmount;
        this.advanceDeposit = advanceDeposit;
        this.address = address;
        this.latitude = latitude;
        this.longitude = longitude;
        this.facilities = facilities;
        this.owner = owner;
        this.availabilityStatus = "AVAILABLE";
        this.averageRating = 0.0;
        this.safetyScore = 5.0;
        this.createdAt = LocalDateTime.now();
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getType() {
        return type;
    }

    public void setType(String type) {
        this.type = type;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public Double getRentAmount() {
        return rentAmount;
    }

    public void setRentAmount(Double rentAmount) {
        this.rentAmount = rentAmount;
    }

    public Double getAdvanceDeposit() {
        return advanceDeposit;
    }

    public void setAdvanceDeposit(Double advanceDeposit) {
        this.advanceDeposit = advanceDeposit;
    }

    public String getAddress() {
        return address;
    }

    public void setAddress(String address) {
        this.address = address;
    }

    public Double getLatitude() {
        return latitude;
    }

    public void setLatitude(Double latitude) {
        this.latitude = latitude;
    }

    public Double getLongitude() {
        return longitude;
    }

    public void setLongitude(Double longitude) {
        this.longitude = longitude;
    }

    public String getFacilities() {
        return facilities;
    }

    public void setFacilities(String facilities) {
        this.facilities = facilities;
    }

    public String getAvailabilityStatus() {
        return availabilityStatus;
    }

    public void setAvailabilityStatus(String availabilityStatus) {
        this.availabilityStatus = availabilityStatus;
    }

    public User getOwner() {
        return owner;
    }

    public void setOwner(User owner) {
        this.owner = owner;
    }

    public Double getAverageRating() {
        return averageRating;
    }

    public void setAverageRating(Double averageRating) {
        this.averageRating = averageRating;
    }

    public Double getSafetyScore() {
        return safetyScore;
    }

    public void setSafetyScore(Double safetyScore) {
        this.safetyScore = safetyScore;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }
}
