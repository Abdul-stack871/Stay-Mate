package com.staymate.repository;

import com.staymate.model.ChatMessage;
import com.staymate.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface ChatMessageRepository extends JpaRepository<ChatMessage, Long> {
    
    @Query("SELECT m FROM ChatMessage m WHERE " +
           "(m.sender.id = :user1Id AND m.receiver.id = :user2Id) OR " +
           "(m.sender.id = :user2Id AND m.receiver.id = :user1Id) " +
           "ORDER BY m.timestamp ASC")
    List<ChatMessage> findConversation(@Param("user1Id") Long user1Id, @Param("user2Id") Long user2Id);

    @Query("SELECT DISTINCT m.sender FROM ChatMessage m WHERE m.receiver.id = :userId UNION " +
           "SELECT DISTINCT m.receiver FROM ChatMessage m WHERE m.sender.id = :userId")
    List<User> findActiveChatPartners(@Param("userId") Long userId);
}
