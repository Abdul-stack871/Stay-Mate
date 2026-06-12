package com.staymate.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;

@Service
public class AIService {

    @Value("${gemini.api.key:}")
    private String geminiApiKey;

    @Value("${gemini.api.url}")
    private String geminiApiUrl;

    public String getAIRecommendation(String userQuery) {
        // If API key is empty or placeholder, use fallback mock advisor
        if (geminiApiKey == null || geminiApiKey.trim().isEmpty() || geminiApiKey.contains("YOUR_GEMINI_API_KEY")) {
            return getFallbackResponse(userQuery);
        }

        try {
            HttpClient client = HttpClient.newBuilder()
                    .connectTimeout(Duration.ofSeconds(10))
                    .build();

            // Prepare single prompt combining context instructions
            String promptText = "System instructions: You are StayMate Assistant, an expert student accommodation advisor. " +
                    "Help students discover rooms, estimate monthly expenses, and suggest safe neighborhoods around college hubs. " +
                    "Be concise, polite, and student-friendly. Use bullet points where appropriate.\\n\\n" +
                    "User request: " + userQuery.replace("\"", "\\\"");

            // Build request JSON
            String requestBody = "{"
                    + "\"contents\": [{"
                    + "  \"parts\": [{"
                    + "    \"text\": \"" + promptText + "\""
                    + "  }]"
                    + "}]"
                    + "}";

            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create(geminiApiUrl + "?key=" + geminiApiKey))
                    .header("Content-Type", "application/json")
                    .POST(HttpRequest.BodyPublishers.ofString(requestBody))
                    .build();

            HttpResponse<String> response = client.send(request, HttpResponse.BodyHandlers.ofString());

            if (response.statusCode() == 200) {
                return parseGeminiResponse(response.body());
            } else {
                System.err.println("Gemini API returned status " + response.statusCode() + ": " + response.body());
                return "AI Service is temporarily busy. " + getFallbackResponse(userQuery);
            }
        } catch (Exception e) {
            System.err.println("Error connecting to Gemini API: " + e.getMessage());
            return "Unable to connect to AI Advisor. " + getFallbackResponse(userQuery);
        }
    }

    private String parseGeminiResponse(String jsonResponse) {
        try {
            // Retrieve text value inside candidates[0].content.parts[0].text
            int textIndex = jsonResponse.indexOf("\"text\":");
            if (textIndex != -1) {
                int startQuote = jsonResponse.indexOf("\"", textIndex + 7);
                int endQuote = jsonResponse.indexOf("\"", startQuote + 1);
                
                // Keep searching for end quote while handling escaped characters
                while (endQuote != -1 && jsonResponse.charAt(endQuote - 1) == '\\') {
                    endQuote = jsonResponse.indexOf("\"", endQuote + 1);
                }

                if (startQuote != -1 && endQuote != -1) {
                    String rawText = jsonResponse.substring(startQuote + 1, endQuote);
                    // Decode standard escapes
                    return rawText
                            .replace("\\n", "\n")
                            .replace("\\t", "\t")
                            .replace("\\\"", "\"")
                            .replace("\\\\", "\\");
                }
            }
        } catch (Exception e) {
            System.err.println("Error parsing response: " + e.getMessage());
        }
        return "I processed your request, but had trouble styling the recommendation response text. Please try again!";
    }

    private String getFallbackResponse(String query) {
        String lower = query.toLowerCase();

        if (lower.contains("5000") || lower.contains("budget") || lower.contains("cheap") || lower.contains("affordable")) {
            return "### Affordable Housing Suggestions\n\n" +
                    "Based on a lower budget tier (under ₹5,000/month), here are my recommendations:\n" +
                    "1. **Shared Rooms / PGs**: Standard triple/quad sharing rooms near campuses (e.g. Peelamedu, Gandhipuram) typically range from ₹3,500 to ₹4,500 including basic electricity.\n" +
                    "2. **Outskirts Listings**: Flats slightly further from main city centers (about 3-5 km away) offer much larger space for a shared cost.\n" +
                    "3. **StayMate Recommendations**: Check out the 'Coimbatore PG' or 'PSG Shared Flat' on our Live Map, which fit directly under ₹5,000!";
        }

        if (lower.contains("college") || lower.contains("near") || lower.contains("university") || lower.contains("psg") || lower.contains("karpagam") || lower.contains("anna")) {
            return "### Recommendations Near Colleges\n\n" +
                    "Here are suitable local neighborhoods near the primary campus hubs:\n" +
                    "- **PSG Tech / PSG CAS**: Peelamedu, Hope College, and Avinashi Road are excellent. Rent ranges from ₹4,500 (sharing) to ₹12,000 (private 1BHK).\n" +
                    "- **Karpagam University**: Eachanari and Madukkarai areas offer affordable student hostels and individual rooms starting around ₹3,000.\n" +
                    "- **Anna University (Regional Campus)**: Maruthamalai Road and Navavoor Pirivu have multiple student flats. Safety rating is very high due to streetlights and active student crowds.";
        }

        if (lower.contains("expense") || lower.contains("cost") || lower.contains("monthly") || lower.contains("calculate")) {
            return "### Estimated Monthly Student Budget\n\n" +
                    "For a student living off-campus, here is a breakdown of typical monthly expenses:\n" +
                    "- **Rent (Sharing)**: ₹4,000 - ₹6,000\n" +
                    "- **Food/Mess**: ₹2,500 - ₹3,500\n" +
                    "- **Commute/Petrol**: ₹800 - ₹1,500\n" +
                    "- **Internet & Mobile**: ₹300 - ₹500\n" +
                    "- **Utilities (Electricity/Water)**: ₹400 - ₹800\n\n" +
                    "**Estimated Total**: ₹8,000 - ₹12,300/month. You can input these figures into our **Budget Calculator** tab to draw custom annual charts!";
        }

        return "### Welcome to StayMate Assistant!\n\n" +
                "I am here to help you navigate your accommodation hunt. You can ask me questions like:\n" +
                "- *'Suggest rooms under ₹5000'* \n" +
                "- *'Recommend accommodation near my college'* \n" +
                "- *'Estimate monthly living expenses'* \n\n" +
                "What can I help you with today?";
    }
}
