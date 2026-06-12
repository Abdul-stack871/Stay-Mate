package com.staymate.repository;

import com.staymate.model.Property;
import com.staymate.model.User;
import com.staymate.model.Wishlist;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface WishlistRepository extends JpaRepository<Wishlist, Long> {
    List<Wishlist> findByStudent(User student);
    Optional<Wishlist> findByStudentAndProperty(User student, Property property);
    Boolean existsByStudentAndProperty(User student, Property property);
    void deleteByStudentAndProperty(User student, Property property);
}
