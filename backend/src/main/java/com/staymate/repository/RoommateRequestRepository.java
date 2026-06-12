package com.staymate.repository;

import com.staymate.model.RoommateRequest;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface RoommateRequestRepository extends JpaRepository<RoommateRequest, Long> {
    List<RoommateRequest> findByPreferredLocationContainingIgnoreCase(String location);
    List<RoommateRequest> findByBudgetLessThanEqual(Double budget);
    List<RoommateRequest> findByGender(String gender);
}
