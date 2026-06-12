package com.staymate.service;

import com.staymate.dto.PropertyRequest;
import com.staymate.model.Property;
import com.staymate.model.PropertyImage;
import com.staymate.model.User;
import com.staymate.model.Role;
import com.staymate.repository.PropertyImageRepository;
import com.staymate.repository.PropertyRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.ArrayList;

@Service
public class PropertyService {

    private final PropertyRepository propertyRepository;
    private final PropertyImageRepository propertyImageRepository;

    @Autowired
    public PropertyService(PropertyRepository propertyRepository, PropertyImageRepository propertyImageRepository) {
        this.propertyRepository = propertyRepository;
        this.propertyImageRepository = propertyImageRepository;
    }

    @Transactional
    public Property createProperty(PropertyRequest request, User owner) {
        Property property = new Property(
                request.getName(),
                request.getType(),
                request.getDescription(),
                request.getRentAmount(),
                request.getAdvanceDeposit(),
                request.getAddress(),
                request.getLatitude(),
                request.getLongitude(),
                request.getFacilities(),
                owner
        );

        Property savedProperty = propertyRepository.save(property);

        // Save media links
        saveMedia(request, savedProperty);

        return savedProperty;
    }

    @Transactional
    public Property updateProperty(Long id, PropertyRequest request, User user) {
        Property property = propertyRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Property not found with id: " + id));

        // Authorization check: Only owner or admin can update
        if (!property.getOwner().getId().equals(user.getId()) && user.getRole() != Role.ADMIN) {
            throw new RuntimeException("You are not authorized to update this listing.");
        }

        property.setName(request.getName());
        property.setType(request.getType());
        property.setDescription(request.getDescription());
        property.setRentAmount(request.getRentAmount());
        property.setAdvanceDeposit(request.getAdvanceDeposit());
        property.setAddress(request.getAddress());
        property.setLatitude(request.getLatitude());
        property.setLongitude(request.getLongitude());
        property.setFacilities(request.getFacilities());

        Property updatedProperty = propertyRepository.save(property);

        // Delete existing media links
        List<PropertyImage> existingImages = propertyImageRepository.findByProperty(updatedProperty);
        propertyImageRepository.deleteAll(existingImages);

        // Save new media links
        saveMedia(request, updatedProperty);

        return updatedProperty;
    }

    private void saveMedia(PropertyRequest request, Property property) {
        List<PropertyImage> images = new ArrayList<>();
        if (request.getImageUrls() != null) {
            for (String url : request.getImageUrls()) {
                if (url != null && !url.trim().isEmpty()) {
                    images.add(new PropertyImage(url, false, property));
                }
            }
        }
        if (request.getVideoUrls() != null) {
            for (String url : request.getVideoUrls()) {
                if (url != null && !url.trim().isEmpty()) {
                    images.add(new PropertyImage(url, true, property));
                }
            }
        }
        if (!images.isEmpty()) {
            propertyImageRepository.saveAll(images);
        }
    }

    @Transactional
    public void deleteProperty(Long id, User user) {
        Property property = propertyRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Property not found with id: " + id));

        // Authorization check: Only owner or admin can delete
        if (!property.getOwner().getId().equals(user.getId()) && user.getRole() != Role.ADMIN) {
            throw new RuntimeException("You are not authorized to delete this listing.");
        }

        // Delete associated media files first
        List<PropertyImage> images = propertyImageRepository.findByProperty(property);
        propertyImageRepository.deleteAll(images);

        propertyRepository.delete(property);
    }

    @Transactional
    public Property updateAvailability(Long id, String status, User user) {
        Property property = propertyRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Property not found with id: " + id));

        if (!property.getOwner().getId().equals(user.getId()) && user.getRole() != Role.ADMIN) {
            throw new RuntimeException("You are not authorized to change status.");
        }

        if (!status.equalsIgnoreCase("AVAILABLE") && !status.equalsIgnoreCase("OCCUPIED")) {
            throw new RuntimeException("Invalid availability status. Must be AVAILABLE or OCCUPIED.");
        }

        property.setAvailabilityStatus(status.toUpperCase());
        return propertyRepository.save(property);
    }

    public Property getPropertyById(Long id) {
        return propertyRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Property not found with id: " + id));
    }

    public List<Property> getAllProperties() {
        return propertyRepository.findAll();
    }

    public List<PropertyImage> getPropertyImages(Property property) {
        return propertyImageRepository.findByProperty(property);
    }

    public List<Property> getPropertiesByOwner(User owner) {
        return propertyRepository.findByOwner(owner);
    }

    public List<Property> searchProperties(String location, Double maxRent) {
        boolean hasLocation = location != null && !location.trim().isEmpty();
        boolean hasMaxRent = maxRent != null && maxRent > 0;

        if (hasLocation && hasMaxRent) {
            return propertyRepository.findByRentAmountLessThanEqualAndAddressContainingIgnoreCase(maxRent, location);
        } else if (hasLocation) {
            return propertyRepository.findByAddressContainingIgnoreCase(location);
        } else if (hasMaxRent) {
            return propertyRepository.findByRentAmountLessThanEqual(maxRent);
        } else {
            return propertyRepository.findAll();
        }
    }
}
