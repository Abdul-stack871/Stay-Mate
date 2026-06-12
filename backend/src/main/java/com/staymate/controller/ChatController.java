package com.staymate.controller;

import com.staymate.dto.MessageRequest;
import com.staymate.model.ChatMessage;
import com.staymate.model.User;
import com.staymate.security.UserDetailsImpl;
import com.staymate.service.ChatService;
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
@RequestMapping("/api/chat")
public class ChatController {

    private final ChatService chatService;

    @Autowired
    public ChatController(ChatService chatService) {
        this.chatService = chatService;
    }

    @PostMapping
    public ResponseEntity<?> sendMessage(@Valid @RequestBody MessageRequest request,
                                         @AuthenticationPrincipal UserDetailsImpl userDetails) {
        try {
            User sender = userDetails.getUser();
            ChatMessage message = chatService.sendMessage(request, sender);
            return ResponseEntity.ok(mapToResponse(message));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @GetMapping("/history/{partnerId}")
    public ResponseEntity<?> getChatHistory(@PathVariable Long partnerId,
                                            @AuthenticationPrincipal UserDetailsImpl userDetails) {
        try {
            User currentUser = userDetails.getUser();
            List<ChatMessage> history = chatService.getConversation(currentUser.getId(), partnerId);
            
            // Proactively mark received messages as read
            chatService.markMessagesAsRead(partnerId, currentUser.getId());

            List<Map<String, Object>> response = history.stream()
                    .map(this::mapToResponse)
                    .collect(Collectors.toList());
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @GetMapping("/contacts")
    public ResponseEntity<?> getContacts(@AuthenticationPrincipal UserDetailsImpl userDetails) {
        try {
            User currentUser = userDetails.getUser();
            List<User> contacts = chatService.getActiveChatPartners(currentUser.getId());
            List<Map<String, Object>> response = contacts.stream()
                    .map(c -> {
                        Map<String, Object> map = new HashMap<>();
                        map.put("id", c.getId());
                        map.put("name", c.getName());
                        map.put("email", c.getEmail());
                        map.put("role", c.getRole().name());
                        map.put("phone", c.getPhone());
                        map.put("isVerified", c.isVerified());
                        return map;
                    })
                    .collect(Collectors.toList());
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @PatchMapping("/read/{senderId}")
    public ResponseEntity<?> markAsRead(@PathVariable Long senderId,
                                        @AuthenticationPrincipal UserDetailsImpl userDetails) {
        try {
            User currentUser = userDetails.getUser();
            chatService.markMessagesAsRead(senderId, currentUser.getId());
            return ResponseEntity.ok("Messages marked as read.");
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    private Map<String, Object> mapToResponse(ChatMessage m) {
        Map<String, Object> map = new HashMap<>();
        map.put("id", m.getId());
        map.put("message", m.getMessage());
        map.put("timestamp", m.getTimestamp());
        map.put("isRead", m.getIsRead());

        Map<String, Object> sender = new HashMap<>();
        sender.put("id", m.getSender().getId());
        sender.put("name", m.getSender().getName());
        map.put("sender", sender);

        Map<String, Object> receiver = new HashMap<>();
        receiver.put("id", m.getReceiver().getId());
        receiver.put("name", m.getReceiver().getName());
        map.put("receiver", receiver);

        return map;
    }
}
