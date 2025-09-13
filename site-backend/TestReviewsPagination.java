// Test script to verify reviews pagination
// Run this after starting the backend server

import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.net.URI;

public class TestReviewsPagination {
    public static void main(String[] args) throws Exception {
        HttpClient client = HttpClient.newHttpClient();
        
        // Test 1: Get reviews with pagination (page=0, size=3)
        System.out.println("Testing paginated reviews endpoint...");
        HttpRequest request = HttpRequest.newBuilder()
            .uri(URI.create("http://localhost:8080/api/reviews/product/1?page=0&size=3"))
            .GET()
            .build();
            
        HttpResponse<String> response = client.send(request, HttpResponse.BodyHandlers.ofString());
        System.out.println("Status: " + response.statusCode());
        System.out.println("Response: " + response.body());
        
        // Test 2: Get reviews by rating with pagination
        System.out.println("\nTesting paginated reviews by rating endpoint...");
        HttpRequest request2 = HttpRequest.newBuilder()
            .uri(URI.create("http://localhost:8080/api/reviews/product/1/rating/5?page=0&size=3"))
            .GET()
            .build();
            
        HttpResponse<String> response2 = client.send(request2, HttpResponse.BodyHandlers.ofString());
        System.out.println("Status: " + response2.statusCode());
        System.out.println("Response: " + response2.body());
        
        // Test 3: Get all reviews without pagination
        System.out.println("\nTesting all reviews without pagination...");
        HttpRequest request3 = HttpRequest.newBuilder()
            .uri(URI.create("http://localhost:8080/api/reviews/product/1"))
            .GET()
            .build();
            
        HttpResponse<String> response3 = client.send(request3, HttpResponse.BodyHandlers.ofString());
        System.out.println("Status: " + response3.statusCode());
        System.out.println("Response: " + response3.body());
    }
}
