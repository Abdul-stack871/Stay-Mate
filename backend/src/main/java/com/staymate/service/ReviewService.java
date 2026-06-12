package com.staymate.service;

import com.staymate.dto.ReviewRequest;
import com.staymate.model.Property;
import com.staymate.model.Review;
import com.staymate.model.User;
import com.staymate.repository.PropertyRepository;
import com.staymate.repository.ReviewRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class ReviewService {

    private final ReviewRepository reviewRepository;
    private final PropertyRepository propertyRepository;

    @Autowired
    public ReviewService(ReviewRepository reviewRepository, PropertyRepository propertyRepository) {
        this.reviewRepository = reviewRepository;
        this.propertyRepository = propertyRepository;
    }

    @Transactional
    public Review addReview(Long propertyId, ReviewRequest request, User student) {
        Property property = propertyRepository.findById(propertyId)
                .orElseThrow(() -> new RuntimeException("Property not found with id: " + propertyId));

        Review review = new Review(property, student, request.getRating(), request.getSafetyScore(), request.getComment());
        Review savedReview = reviewRepository.save(review);

        // Recalculate property averages
        recalculateAverages(property);

        return savedReview;
    }

    public List<Review> getReviewsByProperty(Long propertyId) {
        Property property = propertyRepository.findById(propertyId)
                .orElseThrow(() -> new RuntimeException("Property not found with id: " + propertyId));
        return reviewRepository.findByPropertyOrderByCreatedAtDesc(property);
    }

    private void recalculateAverages(Property property) {
        List<Review> reviews = reviewRepository.findByPropertyOrderByCreatedAtDesc(property);
        if (reviews.isEmpty()) {
            property.setAverageRating(0.0);
            property.setSafetyScore(5.0);
        } else {
            double totalRating = 0;
            double totalSafety = 0;
            for (Review r : reviews) {
                totalRating += r.getRating();
                totalSafety += r.getSafetyScore();
            }
            property.setAverageRating(totalRating / reviews.size());
            property.setSafetyScore(totalSafety / reviews.size());
        }
        propertyRepository.save(property);
    }
}
