package com.staymate.repository;

import com.staymate.model.CommunityPost;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface CommunityPostRepository extends JpaRepository<CommunityPost, Long> {
    List<CommunityPost> findByCommunityNameOrderByCreatedAtDesc(String communityName);
    List<CommunityPost> findAllByOrderByCreatedAtDesc();
}
