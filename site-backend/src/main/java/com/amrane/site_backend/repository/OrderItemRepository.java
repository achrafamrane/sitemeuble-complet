package com.amrane.site_backend.repository;

import com.amrane.site_backend.entity.OrderItem;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface OrderItemRepository extends JpaRepository<OrderItem, Long> {
    
    List<OrderItem> findByOrderId(Long orderId);
    
    @Query("SELECT oi FROM OrderItem oi WHERE oi.product.id = :productId")
    List<OrderItem> findByProductId(@Param("productId") Long productId);
    
    @Query("SELECT oi FROM OrderItem oi WHERE oi.order.id = :orderId")
    List<OrderItem> findByOrderIdWithProduct(@Param("orderId") Long orderId);
    
    @Query("SELECT oi.product.id, oi.product.name, SUM(oi.quantity) as totalQuantity " +
           "FROM OrderItem oi " +
           "JOIN oi.order o " +
           "WHERE oi.product IS NOT NULL AND o.status = :status " +
           "GROUP BY oi.product.id, oi.product.name " +
           "ORDER BY totalQuantity DESC")
    List<Object[]> findTopSellingProducts(@Param("status") com.amrane.site_backend.entity.Order.OrderStatus status);
    
    @Query("SELECT oi.pack.id, oi.pack.name, SUM(oi.quantity) as totalQuantity " +
           "FROM OrderItem oi " +
           "JOIN oi.order o " +
           "WHERE oi.pack IS NOT NULL AND o.status = :status " +
           "GROUP BY oi.pack.id, oi.pack.name " +
           "ORDER BY totalQuantity DESC")
    List<Object[]> findTopSellingPacks(@Param("status") com.amrane.site_backend.entity.Order.OrderStatus status);
}
