package com.staymate.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public class RoommateRequestDto {
    @NotBlank
    private String preferredLocation;

    @NotNull
    private Double budget;

    @NotBlank
    private String foodPreference; // Veg, Non-Veg, Any

    @NotBlank
    private String smokingPreference; // Smoking, Non-Smoking, Flexible

    @NotBlank
    private String language;

    @NotBlank
    private String gender; // Male, Female, Any

    private String description;

    public RoommateRequestDto() {}

    public String getPreferredLocation() { return preferredLocation; }
    public void setPreferredLocation(String preferredLocation) { this.preferredLocation = preferredLocation; }

    public Double getBudget() { return budget; }
    public void setBudget(Double budget) { this.budget = budget; }

    public String getFoodPreference() { return foodPreference; }
    public void setFoodPreference(String foodPreference) { this.foodPreference = foodPreference; }

    public String getSmokingPreference() { return smokingPreference; }
    public void setSmokingPreference(String smokingPreference) { this.smokingPreference = smokingPreference; }

    public String getLanguage() { return language; }
    public void setLanguage(String language) { this.language = language; }

    public String getGender() { return gender; }
    public void setGender(String gender) { this.gender = gender; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
}
