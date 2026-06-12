package com.staymate.service;

import com.staymate.model.Property;
import com.staymate.model.User;
import com.staymate.model.Wishlist;
import com.staymate.repository.PropertyRepository;
import com.staymate.repository.WishlistRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class WishlistService {

    private final WishlistRepository wishlistRepository;
    private final PropertyRepository propertyRepository;

    @Autowired
    public WishlistService(WishlistRepository wishlistRepository, PropertyRepository propertyRepository) {
        this.wishlistRepository = wishlistRepository;
        this.propertyRepository = propertyRepository;
    }

    @Transactional
    public Wishlist addToWishlist(Long propertyId, User student) {
        Property property = propertyRepository.findById(propertyId)
                .orElseThrow(() -> new RuntimeException("Property not found with id: " + propertyId));

        if (wishlistRepository.existsByStudentAndProperty(student, property)) {
            throw new RuntimeException("Property is already in your wishlist.");
        }

        Wishlist wishlist = new Wishlist(student, property);
        return wishlistRepository.save(wishlist);
    }

    @Transactional
    public void removeFromWishlist(Long propertyId, User student) {
        Property property = propertyRepository.findById(propertyId)
                .orElseThrow(() -> new RuntimeException("Property not found with id: " + propertyId));

        Wishlist wishlist = wishlistRepository.findByStudentAndProperty(student, property)
                .orElseThrow(() -> new RuntimeException("Property not found in your wishlist."));

        wishlistRepository.delete(wishlist);
    }

    public List<Property> getWishlistProperties(User student) {
        List<Wishlist> wishlistItems = wishlistRepository.findByStudent(student);
        return wishlistItems.stream()
                .map(Wishlist::getProperty)
                .collect(Collectors.toList());
    }

    public boolean isWishlisted(Long propertyId, User student) {
        Property property = propertyRepository.findById(propertyId)
                .orElseThrow(() -> new RuntimeException("Property not found with id: " + propertyId));
        return wishlistRepository.existsByStudentAndProperty(student, property);
    }
}
