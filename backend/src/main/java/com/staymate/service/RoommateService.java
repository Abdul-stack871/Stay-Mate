package com.staymate.service;

import com.staymate.dto.RoommateRequestDto;
import com.staymate.model.RoommateRequest;
import com.staymate.model.User;
import com.staymate.repository.RoommateRequestRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class RoommateService {

    private final RoommateRequestRepository roommateRequestRepository;

    @Autowired
    public RoommateService(RoommateRequestRepository roommateRequestRepository) {
        this.roommateRequestRepository = roommateRequestRepository;
    }

    @Transactional
    public RoommateRequest createRequest(RoommateRequestDto dto, User student) {
        RoommateRequest request = new RoommateRequest(
                student,
                dto.getPreferredLocation(),
                dto.getBudget(),
                dto.getFoodPreference(),
                dto.getSmokingPreference(),
                dto.getLanguage(),
                dto.getGender(),
                dto.getDescription()
        );
        return roommateRequestRepository.save(request);
    }

    @Transactional
    public void deleteRequest(Long id, User student) {
        RoommateRequest request = roommateRequestRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Roommate request not found with id: " + id));

        if (!request.getStudent().getId().equals(student.getId()) && student.getRole().name().equals("ADMIN")) {
            throw new RuntimeException("You are not authorized to delete this request.");
        }

        roommateRequestRepository.delete(request);
    }

    public List<RoommateRequest> getAllRequests() {
        return roommateRequestRepository.findAll();
    }

    public List<RoommateRequest> searchRequests(String location, Double budget, String gender) {
        if (location != null && !location.trim().isEmpty()) {
            return roommateRequestRepository.findByPreferredLocationContainingIgnoreCase(location);
        } else if (budget != null && budget > 0) {
            return roommateRequestRepository.findByBudgetLessThanEqual(budget);
        } else if (gender != null && !gender.trim().isEmpty()) {
            return roommateRequestRepository.findByGender(gender);
        } else {
            return roommateRequestRepository.findAll();
        }
    }
}
