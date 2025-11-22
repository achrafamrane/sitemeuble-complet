package com.amrane.site_backend.repository;

import com.amrane.site_backend.entity.Notification;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface NotificationRepository extends JpaRepository<Notification, Long> {
    
    /**
     * Find all notifications ordered by creation date (newest first)
     */
    List<Notification> findAllByOrderByCreatedAtDesc();
    
    /**
     * Find all notifications with pagination ordered by creation date (newest first)
     */
    Page<Notification> findAllByOrderByCreatedAtDesc(Pageable pageable);
    
    /**
     * Find unread notifications ordered by creation date (newest first)
     */
    List<Notification> findByReadFalseOrderByCreatedAtDesc();
    
    /**
     * Find unread notifications with pagination ordered by creation date (newest first)
     */
    Page<Notification> findByReadFalseOrderByCreatedAtDesc(Pageable pageable);
    
    /**
     * Count unread notifications
     */
    long countByReadFalse();
    
    /**
     * Find notifications by type ordered by creation date (newest first)
     */
    List<Notification> findByTypeOrderByCreatedAtDesc(Notification.NotificationType type);
    
    /**
     * Find notifications by type with pagination ordered by creation date (newest first)
     */
    Page<Notification> findByTypeOrderByCreatedAtDesc(Notification.NotificationType type, Pageable pageable);
    
    /**
     * Find notifications by order ID ordered by creation date (newest first)
     */
    List<Notification> findByOrderIdOrderByCreatedAtDesc(Long orderId);
    
    /**
     * Mark notification as read
     */
    @Modifying
    @Query("UPDATE Notification n SET n.read = true WHERE n.id = :id")
    void markAsRead(@Param("id") Long id);
    
    /**
     * Mark all notifications as read
     */
    @Modifying
    @Query("UPDATE Notification n SET n.read = true WHERE n.read = false")
    void markAllAsRead();
    
    /**
     * Delete old notifications (older than specified days)
     */
    @Modifying
    @Query("DELETE FROM Notification n WHERE n.createdAt < :cutoffDate")
    void deleteOldNotifications(@Param("cutoffDate") java.time.LocalDateTime cutoffDate);
}