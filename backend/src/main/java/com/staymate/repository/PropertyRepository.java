package com.staymate.repository;

import com.staymate.model.Property;
import com.staymate.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface PropertyRepository extends JpaRepository<Property, Long> {
    List<Property> findByOwner(User owner);
    List<Property> findByRentAmountLessThanEqual(Double rentAmount);
    List<Property> findByAddressContainingIgnoreCase(String location);
    List<Property> findByRentAmountLessThanEqualAndAddressContainingIgnoreCase(Double rentAmount, String location);
}
