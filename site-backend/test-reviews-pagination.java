// Test script to verify reviews pagination
// Run this after starting the backend server
// Compile: javac test-reviews-pagination.java
// Run: java TestReviewsPagination

import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.net.URI;

public class TestReviewsPagination {
    public static void main(String[] args) throws Exception {
        HttpClient client = HttpClient.newHttpClient();
        
        System.out.println("=== TESTING REVIEWS PAGINATION ===\n");
        
        // Test 1: Get reviews with pagination (page=0, size=3)
        System.out.println("1. Testing paginated reviews endpoint...");
        System.out.println("URL: http://localhost:8080/api/reviews/product/1?page=0&size=3");
        HttpRequest request = HttpRequest.newBuilder()
            .uri(URI.create("http://localhost:8080/api/reviews/product/1?page=0&size=3"))
            .GET()
            .build();
            
        HttpResponse<String> response = client.send(request, HttpResponse.BodyHandlers.ofString());
        System.out.println("Status: " + response.statusCode());
        System.out.println("Response: " + response.body());
        System.out.println();
        
        // Test 2: Get reviews by rating with pagination
        System.out.println("2. Testing paginated reviews by rating endpoint...");
        System.out.println("URL: http://localhost:8080/api/reviews/product/1/rating/5?page=0&size=3");
        HttpRequest request2 = HttpRequest.newBuilder()
            .uri(URI.create("http://localhost:8080/api/reviews/product/1/rating/5?page=0&size=3"))
            .GET()
            .build();
            
        HttpResponse<String> response2 = client.send(request2, HttpResponse.BodyHandlers.ofString());
        System.out.println("Status: " + response2.statusCode());
        System.out.println("Response: " + response2.body());
        System.out.println();
        
        // Test 3: Get all reviews without pagination
        System.out.println("3. Testing all reviews without pagination...");
        System.out.println("URL: http://localhost:8080/api/reviews/product/1");
        HttpRequest request3 = HttpRequest.newBuilder()
            .uri(URI.create("http://localhost:8080/api/reviews/product/1"))
            .GET()
            .build();
            
        HttpResponse<String> response3 = client.send(request3, HttpResponse.BodyHandlers.ofString());
        System.out.println("Status: " + response3.statusCode());
        System.out.println("Response: " + response3.body());
        System.out.println();
        
        // Test 4: Test different page
        System.out.println("4. Testing different page (page=1, size=3)...");
        System.out.println("URL: http://localhost:8080/api/reviews/product/1?page=1&size=3");
        HttpRequest request4 = HttpRequest.newBuilder()
            .uri(URI.create("http://localhost:8080/api/reviews/product/1?page=1&size=3"))
            .GET()
            .build();
            
        HttpResponse<String> response4 = client.send(request4, HttpResponse.BodyHandlers.ofString());
        System.out.println("Status: " + response4.statusCode());
        System.out.println("Response: " + response4.body());
        System.out.println();
        
        // Test 5: Test dedicated paginated endpoint
        System.out.println("5. Testing dedicated paginated endpoint...");
        System.out.println("URL: http://localhost:8080/api/reviews/product/1/paged?page=0&size=3");
        HttpRequest request5 = HttpRequest.newBuilder()
            .uri(URI.create("http://localhost:8080/api/reviews/product/1/paged?page=0&size=3"))
            .GET()
            .build();
            
        HttpResponse<String> response5 = client.send(request5, HttpResponse.BodyHandlers.ofString());
        System.out.println("Status: " + response5.statusCode());
        System.out.println("Response: " + response5.body());
        
        System.out.println("\n=== TEST COMPLETED ===");
    }
}
