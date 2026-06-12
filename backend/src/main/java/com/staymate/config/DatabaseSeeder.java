package com.staymate.config;

import com.staymate.model.*;
import com.staymate.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.util.Arrays;

@Component
public class DatabaseSeeder implements CommandLineRunner {

    private final UserRepository userRepository;
    private final PropertyRepository propertyRepository;
    private final PropertyImageRepository propertyImageRepository;
    private final RoommateRequestRepository roommateRequestRepository;
    private final CommunityPostRepository communityPostRepository;
    private final ReviewRepository reviewRepository;
    private final ChatMessageRepository chatMessageRepository;
    private final PasswordEncoder passwordEncoder;

    @Autowired
    public DatabaseSeeder(UserRepository userRepository,
                          PropertyRepository propertyRepository,
                          PropertyImageRepository propertyImageRepository,
                          RoommateRequestRepository roommateRequestRepository,
                          CommunityPostRepository communityPostRepository,
                          ReviewRepository reviewRepository,
                          ChatMessageRepository chatMessageRepository,
                          PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.propertyRepository = propertyRepository;
        this.propertyImageRepository = propertyImageRepository;
        this.roommateRequestRepository = roommateRequestRepository;
        this.communityPostRepository = communityPostRepository;
        this.reviewRepository = reviewRepository;
        this.chatMessageRepository = chatMessageRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) throws Exception {
        if (userRepository.count() > 0) {
            System.out.println("Database already seeded. Skipping seeder.");
            return;
        }

        System.out.println("Seeding database with staymate starter content...");

        // 1. Create Users
        User admin = new User("admin@staymate.com", passwordEncoder.encode("admin123"), "System Admin", "9988776655", Role.ADMIN);
        admin.setVerified(true);
        userRepository.save(admin);

        User owner1 = new User("owner1@staymate.com", passwordEncoder.encode("owner123"), "Kavitha Rajan", "9876543210", Role.OWNER);
        owner1.setVerified(true); // Verified owner
        userRepository.save(owner1);

        User owner2 = new User("owner2@staymate.com", passwordEncoder.encode("owner123"), "Sundar Singh", "9865432109", Role.OWNER);
        owner2.setVerified(false); // Unverified owner
        userRepository.save(owner2);

        User student1 = new User("student1@staymate.com", passwordEncoder.encode("student123"), "Abdul Rahman", "8765432109", Role.STUDENT);
        userRepository.save(student1);

        User student2 = new User("student2@staymate.com", passwordEncoder.encode("student123"), "Priya Sharma", "8654321098", Role.STUDENT);
        userRepository.save(student2);

        // 2. Create Properties
        Property p1 = new Property(
                "Cozy Peelamedu Student PG",
                "PG",
                "Affordable triple sharing rooms for boys/girls near PSG Tech. Includes 24/7 high-speed WiFi, hot water, safety lockers, and morning breakfast.",
                4500.0,
                10000.0,
                "Avinashi Road, Peelamedu, Coimbatore, TN 641004",
                11.0232,
                77.0016,
                "WiFi, Food, Laundry, Hot Water, CCTV",
                owner1
        );
        p1.setAverageRating(4.5);
        p1.setSafetyScore(4.8);
        propertyRepository.save(p1);

        Property p2 = new Property(
                "Karpagam Nearby Studio Rooms",
                "Room",
                "Single private studio rooms for postgraduate students and interns near Karpagam College of Engineering. Fully furnished with study table, wardrobe, and attached bathroom.",
                5500.0,
                15000.0,
                "Eachanari, Pollachi Road, Coimbatore, TN 641021",
                10.9382,
                76.9712,
                "WiFi, Attached Bathroom, Parking, Study Desk",
                owner1
        );
        p2.setAverageRating(4.0);
        p2.setSafetyScore(4.2);
        propertyRepository.save(p2);

        Property p3 = new Property(
                "Greenview 2BHK Flat Navavoor",
                "Flat",
                "Spacious semi-furnished 2BHK apartment ideal for group sharing. Located on Maruthamalai Road near Anna University regional campus. Peaceful neighborhood with active security.",
                12000.0,
                30000.0,
                "Navavoor Pirivu, Maruthamalai Road, Coimbatore, TN 641046",
                11.0315,
                76.9048,
                "Security Guard, Geyser, Kitchen, Water Filter, Parking",
                owner2
        );
        p3.setAverageRating(4.8);
        p3.setSafetyScore(4.9);
        propertyRepository.save(p3);

        // 3. Attach Media URLs
        propertyImageRepository.saveAll(Arrays.asList(
                new PropertyImage("https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&w=600&q=80", false, p1),
                new PropertyImage("https://images.unsplash.com/photo-1598928506311-c55ded91a20c?auto=format&fit=crop&w=600&q=80", false, p1),
                
                new PropertyImage("https://images.unsplash.com/photo-1505691938895-1758d7feb511?auto=format&fit=crop&w=600&q=80", false, p2),
                
                new PropertyImage("https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=600&q=80", false, p3),
                new PropertyImage("https://images.unsplash.com/photo-1484154218962-a197022b5858?auto=format&fit=crop&w=600&q=80", false, p3)
        ));

        // 4. Create Reviews
        reviewRepository.save(new Review(p1, student1, 4, 5, "Highly recommended PG! Very safe neighborhood, and the owner Kavitha is supportive. Food is decent."));
        reviewRepository.save(new Review(p1, student2, 5, 4, "Clean and tidy. Located right next to the bus stop. Value for money."));
        reviewRepository.save(new Review(p2, student1, 4, 4, "Nice single room with a peaceful atmosphere. Perfect for focused exam prep."));

        // 5. Create Roommate Requests
        roommateRequestRepository.save(new RoommateRequest(
                student1,
                "Peelamedu",
                5000.0,
                "Veg",
                "Non-Smoking",
                "Tamil, English",
                "Male",
                "Looking for a friendly roommate to share a 2BHK flat near PSG Tech. Must keep the space clean. Vegetarians preferred."
        ));
        roommateRequestRepository.save(new RoommateRequest(
                student2,
                "Eachanari",
                4000.0,
                "Any",
                "Non-Smoking",
                "Hindi, English",
                "Female",
                "Looking for a female roommate to share double occupancy room near Karpagam campus. Budget-friendly and flexible."
        ));

        // 6. Create Community Posts
        CommunityPost post1 = new CommunityPost(student1, "Best food mess near Peelamedu?",
                "Can anyone suggest some clean and budget-friendly food mess/canteen options near Hope College? The hostel food isn't that great.",
                "PSG Students");
        communityPostRepository.save(post1);

        CommunityPost post2 = new CommunityPost(student2, "Room vacancy in our Navavoor flat",
                "We have one vacancy in our 2BHK flat near Anna University. Rent is 3000/person (4 sharing). Let me know if anyone is interested!",
                "Anna University Students");
        communityPostRepository.save(post2);

        // 7. Seed Chats
        chatMessageRepository.save(new ChatMessage(student1, owner1, "Hello, is the Cozy Peelamedu PG still available for booking?"));
        chatMessageRepository.save(new ChatMessage(owner1, student1, "Yes! We have 2 slots vacant in triple-sharing. You can visit anytime between 9 AM and 6 PM."));

        System.out.println("StayMate database seeding finished successfully.");
    }
}
