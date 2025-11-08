package com.amrane.site_backend.repository;

import com.amrane.site_backend.entity.Order;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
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
    
    @Query("SELECT COUNT(o) FROM Order o WHERE o.createdAt >= :startOfDay AND o.createdAt < :endOfDay")
    Long countOrdersToday(@Param("startOfDay") LocalDateTime startOfDay, @Param("endOfDay") LocalDateTime endOfDay);
    
    @Query("SELECT COALESCE(SUM(o.total), 0) FROM Order o WHERE o.createdAt >= :startOfDay AND o.createdAt < :endOfDay")
    BigDecimal sumRevenueToday(@Param("startOfDay") LocalDateTime startOfDay, @Param("endOfDay") LocalDateTime endOfDay);
    
    @Query("SELECT COUNT(o) FROM Order o WHERE o.createdAt >= :startOfMonth AND o.createdAt < :endOfMonth")
    Long countOrdersThisMonth(@Param("startOfMonth") LocalDateTime startOfMonth, @Param("endOfMonth") LocalDateTime endOfMonth);
    
    @Query("SELECT COALESCE(SUM(o.total), 0) FROM Order o WHERE o.createdAt >= :startOfMonth AND o.createdAt < :endOfMonth")
    BigDecimal sumRevenueThisMonth(@Param("startOfMonth") LocalDateTime startOfMonth, @Param("endOfMonth") LocalDateTime endOfMonth);
    
    @Query("SELECT COALESCE(SUM(o.total), 0) FROM Order o WHERE o.status = :status AND o.createdAt >= :startOfMonth AND o.createdAt < :endOfMonth")
    BigDecimal sumConfirmedRevenueThisMonth(@Param("status") Order.OrderStatus status, @Param("startOfMonth") LocalDateTime startOfMonth, @Param("endOfMonth") LocalDateTime endOfMonth);
    
    @Query("SELECT COUNT(o) FROM Order o WHERE o.createdAt >= :startOfLastMonth AND o.createdAt < :endOfLastMonth")
    Long countOrdersLastMonth(@Param("startOfLastMonth") LocalDateTime startOfLastMonth, @Param("endOfLastMonth") LocalDateTime endOfLastMonth);
    
    @Query("SELECT COALESCE(SUM(o.total), 0) FROM Order o WHERE o.createdAt >= :startOfLastMonth AND o.createdAt < :endOfLastMonth")
    BigDecimal sumRevenueLastMonth(@Param("startOfLastMonth") LocalDateTime startOfLastMonth, @Param("endOfLastMonth") LocalDateTime endOfLastMonth);
    
    @Query("SELECT COUNT(o) FROM Order o WHERE o.status = :status AND o.createdAt >= :startOfMonth AND o.createdAt < :endOfMonth")
    Long countConfirmedOrdersThisMonth(@Param("status") Order.OrderStatus status, @Param("startOfMonth") LocalDateTime startOfMonth, @Param("endOfMonth") LocalDateTime endOfMonth);
    
    @Query("SELECT COUNT(o) FROM Order o WHERE o.status = :status AND o.createdAt >= :startOfLastMonth AND o.createdAt < :endOfLastMonth")
    Long countConfirmedOrdersLastMonth(@Param("status") Order.OrderStatus status, @Param("startOfLastMonth") LocalDateTime startOfLastMonth, @Param("endOfLastMonth") LocalDateTime endOfLastMonth);
    
    @Query("SELECT COUNT(o) FROM Order o WHERE o.status = :status AND o.createdAt >= :startOfYear AND o.createdAt < :endOfYear")
    Long countConfirmedOrdersThisYear(@Param("status") Order.OrderStatus status, @Param("startOfYear") LocalDateTime startOfYear, @Param("endOfYear") LocalDateTime endOfYear);
    
    @Query("SELECT COUNT(o) FROM Order o WHERE o.status = :status AND o.createdAt >= :startOfLastYear AND o.createdAt < :endOfLastYear")
    Long countConfirmedOrdersLastYear(@Param("status") Order.OrderStatus status, @Param("startOfLastYear") LocalDateTime startOfLastYear, @Param("endOfLastYear") LocalDateTime endOfLastYear);
    
    @Query("SELECT COALESCE(SUM(o.total), 0) FROM Order o WHERE o.createdAt >= :startOfYear AND o.createdAt < :endOfYear")
    BigDecimal sumRevenueThisYear(@Param("startOfYear") LocalDateTime startOfYear, @Param("endOfYear") LocalDateTime endOfYear);
    
    @Query("SELECT COALESCE(SUM(o.total), 0) FROM Order o WHERE o.status = :status AND o.createdAt >= :startOfYear AND o.createdAt < :endOfYear")
    BigDecimal sumConfirmedRevenueThisYear(@Param("status") Order.OrderStatus status, @Param("startOfYear") LocalDateTime startOfYear, @Param("endOfYear") LocalDateTime endOfYear);
    
    @Query("SELECT COALESCE(SUM(o.total), 0) FROM Order o WHERE o.status = :status AND YEAR(o.createdAt) = :year AND MONTH(o.createdAt) = :month")
    BigDecimal sumRevenueByMonth(@Param("status") Order.OrderStatus status, @Param("year") int year, @Param("month") int month);
    
    /**
     * Count orders by region (joining with Wilaya by name)
     * Returns a list of Object arrays: [region name, count]
     */
    @Query("SELECT w.region, COUNT(o) FROM Order o JOIN Wilaya w ON UPPER(TRIM(o.deliveryWilaya)) = UPPER(TRIM(w.name)) GROUP BY w.region")
    List<Object[]> countOrdersByRegion();
    
    /**
     * Count orders by day for the last 7 days
     * Returns a list of Object arrays: [date (as java.sql.Date), count]
     * Counts ALL orders regardless of status
     */
    @Query(value = "SELECT CAST(o.created_at AS DATE) as order_date, COUNT(o.id) as order_count " +
                   "FROM orders o " +
                   "WHERE o.created_at >= :startDate " +
                   "GROUP BY CAST(o.created_at AS DATE) " +
                   "ORDER BY CAST(o.created_at AS DATE) ASC", nativeQuery = true)
    List<Object[]> countOrdersByDay(@Param("startDate") LocalDateTime startDate);
    
    /**
     * Count confirmed orders by wilaya
     * Returns a list of Object arrays: [wilaya name, count]
     * Only counts orders with CONFIRMED status
     * Uses LEFT JOIN with Wilaya table to get official wilaya names
     * Matches by code first, then by name if code doesn't match
     */
    @Query("SELECT COALESCE(w.name, o.deliveryWilaya) as wilayaName, COUNT(o) as orderCount " +
           "FROM Order o " +
           "LEFT JOIN Wilaya w ON (UPPER(TRIM(o.deliveryWilaya)) = UPPER(TRIM(w.code)) OR " +
           "                        UPPER(TRIM(o.deliveryWilaya)) = UPPER(TRIM(w.name))) " +
           "WHERE o.status = :status " +
           "GROUP BY COALESCE(w.name, o.deliveryWilaya) " +
           "ORDER BY COUNT(o) DESC")
    List<Object[]> countConfirmedOrdersByWilaya(@Param("status") Order.OrderStatus status);
    
    /**
     * Search orders across all relevant fields with optional status filter
     * Searches in: orderNumber, deliveryNom, deliveryPrenom, deliveryEmail, 
     * deliveryTelephone, deliveryWilaya, deliveryCommune, deliveryAdresse
     */
    @Query("SELECT o FROM Order o WHERE " +
           "(:search IS NULL OR :search = '' OR " +
           "LOWER(o.orderNumber) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "LOWER(o.deliveryNom) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "LOWER(o.deliveryPrenom) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "LOWER(o.deliveryEmail) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "LOWER(o.deliveryTelephone) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "LOWER(o.deliveryWilaya) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "LOWER(o.deliveryCommune) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "LOWER(o.deliveryAdresse) LIKE LOWER(CONCAT('%', :search, '%'))) AND " +
           "(:status IS NULL OR o.status = :status) " +
           "ORDER BY o.createdAt DESC")
    Page<Order> searchOrders(@Param("search") String search, 
                             @Param("status") Order.OrderStatus status, 
                             Pageable pageable);
}
