package com.amrane.site_backend.service;

import com.amrane.site_backend.dto.OrderNotificationDTO;
import com.amrane.site_backend.entity.Notification;
import com.amrane.site_backend.entity.Order;
import com.amrane.site_backend.repository.NotificationRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
@Transactional
public class NotificationService {
    
    private static final Logger logger = LoggerFactory.getLogger(NotificationService.class);
    private static final String ORDER_NOTIFICATIONS_TOPIC = "/topic/orders";
    
    private final SimpMessagingTemplate messagingTemplate;
    private final NotificationRepository notificationRepository;
    
    @Autowired
    public NotificationService(SimpMessagingTemplate messagingTemplate, NotificationRepository notificationRepository) {
        this.messagingTemplate = messagingTemplate;
        this.notificationRepository = notificationRepository;
    }
    
    /**
     * Send a notification when a new order is created
     */
    public void notifyNewOrder(Order order) {
        try {
            logger.info("🔔 Preparing to send notification for order: {}", order.getOrderNumber());
            
            String message = String.format(
                "Nouvelle commande reçue: %s - %s %s - %.2f DA",
                order.getOrderNumber(),
                order.getDeliveryNom(),
                order.getDeliveryPrenom(),
                order.getTotal().doubleValue()
            );
            
            String title = "Nouvelle commande";
            
            // Save notification to database
            Notification notification = new Notification();
            notification.setType(Notification.NotificationType.NEW_ORDER);
            notification.setTitle(title);
            notification.setMessage(message);
            notification.setOrderId(order.getId());
            notification.setOrderNumber(order.getOrderNumber());
            notification.setTotal(order.getTotal());
            notification.setShippingCost(order.getShippingCost());
            notification.setStatus(order.getStatus().name());
            notification.setDeliveryNom(order.getDeliveryNom());
            notification.setDeliveryPrenom(order.getDeliveryPrenom());
            notification.setDeliveryEmail(order.getDeliveryEmail());
            notification.setDeliveryTelephone(order.getDeliveryTelephone());
            notification.setDeliveryWilaya(order.getDeliveryWilaya());
            notification.setDeliveryCommune(order.getDeliveryCommune());
            notification.setDeliveryDays(order.getDeliveryDays());
            notification.setRead(false);
            notification.setCreatedAt(LocalDateTime.now());
            
            Notification savedNotification = notificationRepository.save(notification);
            logger.info("💾 Notification saved to database with ID: {}", savedNotification.getId());
            
            // Create DTO for WebSocket
            OrderNotificationDTO notificationDTO = OrderNotificationDTO.fromOrder(
                order,
                "NEW_ORDER",
                message
            );
            
            logger.info("📤 Sending notification to topic: {} with data: orderNumber={}, type={}", 
                ORDER_NOTIFICATIONS_TOPIC, notificationDTO.getOrderNumber(), notificationDTO.getType());
            
            // Send notification to all subscribed clients via WebSocket
            messagingTemplate.convertAndSend(ORDER_NOTIFICATIONS_TOPIC, notificationDTO);
            
            logger.info("✅ Notification sent successfully for new order: {}", order.getOrderNumber());
        } catch (Exception e) {
            logger.error("❌ Error sending order notification for order: {}", order.getOrderNumber(), e);
            e.printStackTrace();
        }
    }
    
    /**
     * Send a notification when an order status is updated
     */
    public void notifyOrderStatusUpdate(Order order) {
        try {
            logger.info("🔔 Preparing to send order status update notification for order: {}", order.getOrderNumber());
            
            String message = String.format(
                "Commande %s mise à jour: Statut changé en %s",
                order.getOrderNumber(),
                order.getStatus().name()
            );
            
            String title = "Commande mise à jour";
            
            // Save notification to database
            Notification notification = new Notification();
            notification.setType(Notification.NotificationType.ORDER_UPDATED);
            notification.setTitle(title);
            notification.setMessage(message);
            notification.setOrderId(order.getId());
            notification.setOrderNumber(order.getOrderNumber());
            notification.setTotal(order.getTotal());
            notification.setShippingCost(order.getShippingCost());
            notification.setStatus(order.getStatus().name());
            notification.setDeliveryNom(order.getDeliveryNom());
            notification.setDeliveryPrenom(order.getDeliveryPrenom());
            notification.setDeliveryEmail(order.getDeliveryEmail());
            notification.setDeliveryTelephone(order.getDeliveryTelephone());
            notification.setDeliveryWilaya(order.getDeliveryWilaya());
            notification.setDeliveryCommune(order.getDeliveryCommune());
            notification.setDeliveryDays(order.getDeliveryDays());
            notification.setRead(false);
            notification.setCreatedAt(LocalDateTime.now());
            
            Notification savedNotification = notificationRepository.save(notification);
            logger.info("💾 Notification saved to database with ID: {}", savedNotification.getId());
            
            // Create DTO for WebSocket
            OrderNotificationDTO notificationDTO = OrderNotificationDTO.fromOrder(
                order,
                "ORDER_UPDATED",
                message
            );
            
            logger.info("📤 Sending order status update notification to topic: {} with data: orderNumber={}, type={}", 
                ORDER_NOTIFICATIONS_TOPIC, notificationDTO.getOrderNumber(), notificationDTO.getType());
            
            messagingTemplate.convertAndSend(ORDER_NOTIFICATIONS_TOPIC, notificationDTO);
            
            logger.info("✅ Notification sent successfully for order status update: {}", order.getOrderNumber());
        } catch (Exception e) {
            logger.error("❌ Error sending order status update notification for order: {}", order.getOrderNumber(), e);
            e.printStackTrace();
        }
    }
    
    /**
     * Get all notifications with pagination
     */
    public Page<Notification> getAllNotifications(Pageable pageable) {
        return notificationRepository.findAllByOrderByCreatedAtDesc(pageable);
    }
    
    /**
     * Get all notifications
     */
    public List<Notification> getAllNotifications() {
        return notificationRepository.findAllByOrderByCreatedAtDesc();
    }
    
    /**
     * Get unread notifications
     */
    public List<Notification> getUnreadNotifications() {
        return notificationRepository.findByReadFalseOrderByCreatedAtDesc();
    }
    
    /**
     * Get unread notifications with pagination
     */
    public Page<Notification> getUnreadNotifications(Pageable pageable) {
        return notificationRepository.findByReadFalseOrderByCreatedAtDesc(pageable);
    }
    
    /**
     * Get notifications by type
     */
    public List<Notification> getNotificationsByType(Notification.NotificationType type) {
        return notificationRepository.findByTypeOrderByCreatedAtDesc(type);
    }
    
    /**
     * Get notifications by type with pagination
     */
    public Page<Notification> getNotificationsByType(Notification.NotificationType type, Pageable pageable) {
        return notificationRepository.findByTypeOrderByCreatedAtDesc(type, pageable);
    }
    
    /**
     * Get unread count
     */
    public long getUnreadCount() {
        return notificationRepository.countByReadFalse();
    }
    
    /**
     * Mark notification as read
     */
    public void markAsRead(Long id) {
        Optional<Notification> notification = notificationRepository.findById(id);
        if (notification.isPresent()) {
            notification.get().setRead(true);
            notificationRepository.save(notification.get());
            logger.info("✅ Notification {} marked as read", id);
        }
    }
    
    /**
     * Mark all notifications as read
     */
    public void markAllAsRead() {
        notificationRepository.markAllAsRead();
        logger.info("✅ All notifications marked as read");
    }
    
    /**
     * Delete notification
     */
    public void deleteNotification(Long id) {
        notificationRepository.deleteById(id);
        logger.info("✅ Notification {} deleted", id);
    }
    
    /**
     * Get notification by ID
     */
    public Optional<Notification> getNotificationById(Long id) {
        return notificationRepository.findById(id);
    }
}