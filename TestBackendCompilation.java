// Simple test to verify backend compilation
// This file can be deleted after testing

import com.amrane.site_backend.dto.OrderDTO;
import com.amrane.site_backend.dto.OrderItemDTO;
import com.amrane.site_backend.service.OrderMappingService;

public class TestBackendCompilation {
    public static void main(String[] args) {
        System.out.println("Testing backend compilation...");
        
        // Test DTOs
        OrderDTO orderDTO = new OrderDTO();
        OrderItemDTO itemDTO = new OrderItemDTO();
        
        System.out.println("DTOs created successfully");
        System.out.println("Backend compilation test completed");
    }
}
