package com.staymate.service;

import com.staymate.dto.MessageRequest;
import com.staymate.model.ChatMessage;
import com.staymate.model.User;
import com.staymate.repository.ChatMessageRepository;
import com.staymate.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class ChatService {

    private final ChatMessageRepository chatMessageRepository;
    private final UserRepository userRepository;

    @Autowired
    public ChatService(ChatMessageRepository chatMessageRepository, UserRepository userRepository) {
        this.chatMessageRepository = chatMessageRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public ChatMessage sendMessage(MessageRequest request, User sender) {
        User receiver = userRepository.findById(request.getReceiverId())
                .orElseThrow(() -> new RuntimeException("Receiver user not found with id: " + request.getReceiverId()));

        ChatMessage chatMessage = new ChatMessage(sender, receiver, request.getMessage());
        return chatMessageRepository.save(chatMessage);
    }

    public List<ChatMessage> getConversation(Long user1Id, Long user2Id) {
        return chatMessageRepository.findConversation(user1Id, user2Id);
    }

    public List<User> getActiveChatPartners(Long userId) {
        return chatMessageRepository.findActiveChatPartners(userId);
    }

    @Transactional
    public void markMessagesAsRead(Long senderId, Long receiverId) {
        List<ChatMessage> conversation = chatMessageRepository.findConversation(senderId, receiverId);
        boolean updated = false;
        for (ChatMessage msg : conversation) {
            // If sender sent this message and receiver is reading, set read
            if (msg.getSender().getId().equals(senderId) && msg.getReceiver().getId().equals(receiverId) && !msg.getIsRead()) {
                msg.setIsRead(true);
                updated = true;
            }
        }
        if (updated) {
            chatMessageRepository.saveAll(conversation);
        }
    }
}
