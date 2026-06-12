package com.staymate.repository;

import com.staymate.model.CommunityPost;
import com.staymate.model.PostLike;
import com.staymate.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.Optional;

@Repository
public interface PostLikeRepository extends JpaRepository<PostLike, Long> {
    Long countByPost(CommunityPost post);
    Optional<PostLike> findByPostAndStudent(CommunityPost post, User student);
    Boolean existsByPostAndStudent(CommunityPost post, User student);
}
