package com.staymate.controller;

import com.staymate.dto.CommentRequest;
import com.staymate.dto.PostRequest;
import com.staymate.model.CommunityPost;
import com.staymate.model.PostComment;
import com.staymate.model.User;
import com.staymate.security.UserDetailsImpl;
import com.staymate.service.CommunityService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/community")
public class CommunityController {

    private final CommunityService communityService;

    @Autowired
    public CommunityController(CommunityService communityService) {
        this.communityService = communityService;
    }

    @PostMapping
    public ResponseEntity<?> createPost(@Valid @RequestBody PostRequest request,
                                         @AuthenticationPrincipal UserDetailsImpl userDetails) {
        try {
            User student = userDetails.getUser();
            CommunityPost post = communityService.createPost(request, student);
            return ResponseEntity.ok(mapToResponse(post, student));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deletePost(@PathVariable Long id,
                                         @AuthenticationPrincipal UserDetailsImpl userDetails) {
        try {
            User student = userDetails.getUser();
            communityService.deletePost(id, student);
            return ResponseEntity.ok("Post deleted successfully.");
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @GetMapping("/posts")
    public ResponseEntity<List<Map<String, Object>>> getPosts(
            @RequestParam(required = false) String group,
            @AuthenticationPrincipal UserDetailsImpl userDetails) {
        User student = userDetails.getUser();
        List<CommunityPost> posts;
        if (group != null && !group.trim().isEmpty()) {
            posts = communityService.getPostsByCommunity(group);
        } else {
            posts = communityService.getAllPosts();
        }
        
        List<Map<String, Object>> response = posts.stream()
                .map(p -> mapToResponse(p, student))
                .collect(Collectors.toList());
        return ResponseEntity.ok(response);
    }

    @PostMapping("/posts/{id}/like")
    public ResponseEntity<?> toggleLike(@PathVariable Long id,
                                         @AuthenticationPrincipal UserDetailsImpl userDetails) {
        try {
            User student = userDetails.getUser();
            boolean liked = communityService.toggleLike(id, student);
            Map<String, Object> result = new HashMap<>();
            result.put("liked", liked);
            result.put("likesCount", communityService.getLikesCount(id));
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @PostMapping("/posts/{id}/comment")
    public ResponseEntity<?> addComment(@PathVariable Long id,
                                         @Valid @RequestBody CommentRequest request,
                                         @AuthenticationPrincipal UserDetailsImpl userDetails) {
        try {
            User student = userDetails.getUser();
            PostComment comment = communityService.addComment(id, request, student);
            return ResponseEntity.ok(mapCommentToResponse(comment));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @GetMapping("/posts/{id}/comments")
    public ResponseEntity<?> getComments(@PathVariable Long id) {
        try {
            List<PostComment> comments = communityService.getCommentsForPost(id);
            List<Map<String, Object>> response = comments.stream()
                    .map(this::mapCommentToResponse)
                    .collect(Collectors.toList());
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    private Map<String, Object> mapToResponse(CommunityPost p, User user) {
        Map<String, Object> map = new HashMap<>();
        map.put("id", p.getId());
        map.put("title", p.getTitle());
        map.put("content", p.getContent());
        map.put("communityName", p.getCommunityName());
        map.put("createdAt", p.getCreatedAt());

        Map<String, Object> author = new HashMap<>();
        author.put("id", p.getStudent().getId());
        author.put("name", p.getStudent().getName());
        author.put("email", p.getStudent().getEmail());
        map.put("student", author);

        map.put("likesCount", communityService.getLikesCount(p.getId()));
        map.put("isLiked", communityService.isLikedByStudent(p.getId(), user));

        return map;
    }

    private Map<String, Object> mapCommentToResponse(PostComment c) {
        Map<String, Object> map = new HashMap<>();
        map.put("id", c.getId());
        map.put("content", c.getContent());
        map.put("createdAt", c.getCreatedAt());

        Map<String, Object> author = new HashMap<>();
        author.put("id", c.getStudent().getId());
        author.put("name", c.getStudent().getName());
        map.put("student", author);

        return map;
    }
}
