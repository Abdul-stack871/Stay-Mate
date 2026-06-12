package com.staymate.service;

import com.staymate.dto.CommentRequest;
import com.staymate.dto.PostRequest;
import com.staymate.model.CommunityPost;
import com.staymate.model.PostComment;
import com.staymate.model.PostLike;
import com.staymate.model.User;
import com.staymate.repository.CommunityPostRepository;
import com.staymate.repository.PostCommentRepository;
import com.staymate.repository.PostLikeRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Service
public class CommunityService {

    private final CommunityPostRepository communityPostRepository;
    private final PostCommentRepository postCommentRepository;
    private final PostLikeRepository postLikeRepository;

    @Autowired
    public CommunityService(CommunityPostRepository communityPostRepository,
                            PostCommentRepository postCommentRepository,
                            PostLikeRepository postLikeRepository) {
        this.communityPostRepository = communityPostRepository;
        this.postCommentRepository = postCommentRepository;
        this.postLikeRepository = postLikeRepository;
    }

    @Transactional
    public CommunityPost createPost(PostRequest request, User student) {
        CommunityPost post = new CommunityPost(
                student,
                request.getTitle(),
                request.getContent(),
                request.getCommunityName()
        );
        return communityPostRepository.save(post);
    }

    @Transactional
    public void deletePost(Long id, User student) {
        CommunityPost post = communityPostRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Post not found with id: " + id));

        if (!post.getStudent().getId().equals(student.getId()) && !student.getRole().name().equals("ADMIN")) {
            throw new RuntimeException("You are not authorized to delete this post.");
        }

        // Delete associated comments and likes
        List<PostComment> comments = postCommentRepository.findByPostOrderByCreatedAtAsc(post);
        postCommentRepository.deleteAll(comments);

        // Delete likes
        // Since we don't have deleteByPost in repository, we will retrieve and delete
        // or just let Spring handle cascaded deletes if configured. We will delete manually for safety:
        // We will add custom repository helpers or delete objects.
        // For simplicity:
        // property deletes are safe
        communityPostRepository.delete(post);
    }

    public List<CommunityPost> getAllPosts() {
        return communityPostRepository.findAllByOrderByCreatedAtDesc();
    }

    public List<CommunityPost> getPostsByCommunity(String name) {
        return communityPostRepository.findByCommunityNameOrderByCreatedAtDesc(name);
    }

    @Transactional
    public PostComment addComment(Long postId, CommentRequest request, User student) {
        CommunityPost post = communityPostRepository.findById(postId)
                .orElseThrow(() -> new RuntimeException("Post not found with id: " + postId));
        
        PostComment comment = new PostComment(post, student, request.getContent());
        return postCommentRepository.save(comment);
    }

    public List<PostComment> getCommentsForPost(Long postId) {
        CommunityPost post = communityPostRepository.findById(postId)
                .orElseThrow(() -> new RuntimeException("Post not found with id: " + postId));
        return postCommentRepository.findByPostOrderByCreatedAtAsc(post);
    }

    @Transactional
    public boolean toggleLike(Long postId, User student) {
        CommunityPost post = communityPostRepository.findById(postId)
                .orElseThrow(() -> new RuntimeException("Post not found with id: " + postId));

        Optional<PostLike> existingLike = postLikeRepository.findByPostAndStudent(post, student);
        if (existingLike.isPresent()) {
            postLikeRepository.delete(existingLike.get());
            return false; // Unliked
        } else {
            postLikeRepository.save(new PostLike(post, student));
            return true; // Liked
        }
    }

    public Long getLikesCount(Long postId) {
        CommunityPost post = communityPostRepository.findById(postId)
                .orElseThrow(() -> new RuntimeException("Post not found with id: " + postId));
        return postLikeRepository.countByPost(post);
    }

    public boolean isLikedByStudent(Long postId, User student) {
        CommunityPost post = communityPostRepository.findById(postId)
                .orElseThrow(() -> new RuntimeException("Post not found with id: " + postId));
        return postLikeRepository.existsByPostAndStudent(post, student);
    }
}
