package com.amrane.site_backend.repository;

import com.amrane.site_backend.entity.Order;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface OrderRepository extends JpaRepository<Order, Long> {
    
    Optional<Order> findByOrderNumber(String orderNumber);
    
    @Query("SELECT o FROM Order o WHERE o.deliveryEmail = :email ORDER BY o.createdAt DESC")
    List<Order> findByEmail(@Param("email") String email);
    
    @Query("SELECT o FROM Order o WHERE o.deliveryEmail = :email ORDER BY o.createdAt DESC")
    Page<Order> findByEmailPaged(@Param("email") String email, Pageable pageable);
    
    @Query("SELECT o FROM Order o WHERE o.deliveryTelephone = :phone ORDER BY o.createdAt DESC")
    Page<Order> findByPhone(@Param("phone") String phone, Pageable pageable);
    
    @Query("SELECT o FROM Order o WHERE o.status = :status")
    Page<Order> findByStatus(@Param("status") Order.OrderStatus status, Pageable pageable);
    
    @Query("SELECT o FROM Order o WHERE o.createdAt BETWEEN :startDate AND :endDate")
    List<Order> findByDateRange(@Param("startDate") LocalDateTime startDate, 
                               @Param("endDate") LocalDateTime endDate);
    
    @Query("SELECT o FROM Order o WHERE o.deliveryEmail = :email AND o.status = :status")
    List<Order> findByEmailAndStatus(@Param("email") String email, 
                                   @Param("status") Order.OrderStatus status);
    
    @Query("SELECT COUNT(o) FROM Order o WHERE o.status = :status")
    Long countByStatus(@Param("status") Order.OrderStatus status);
    
    @Query("SELECT o FROM Order o ORDER BY o.createdAt DESC")
    Page<Order> findAllOrderByCreatedAtDesc(Pageable pageable);
    
    boolean existsByOrderNumber(String orderNumber);
}
