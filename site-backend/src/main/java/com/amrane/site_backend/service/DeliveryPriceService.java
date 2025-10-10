package com.amrane.site_backend.service;

import com.amrane.site_backend.entity.DeliveryPrice;
import com.amrane.site_backend.entity.Pack;
import com.amrane.site_backend.entity.Product;
import com.amrane.site_backend.entity.Region;
import com.amrane.site_backend.entity.Wilaya;
import com.amrane.site_backend.repository.DeliveryPriceRepository;
import com.amrane.site_backend.repository.PackRepository;
import com.amrane.site_backend.repository.ProductRepository;
import com.amrane.site_backend.repository.WilayaRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

@Service
@Transactional
public class DeliveryPriceService {
    
    @Autowired
    private DeliveryPriceRepository deliveryPriceRepository;
    
    @Autowired
    private ProductRepository productRepository;
    
    @Autowired
    private PackRepository packRepository;
    
    @Autowired
    private WilayaRepository wilayaRepository;
    
    // Create delivery price for product and wilaya
    @Transactional
    public DeliveryPrice createDeliveryPriceForProductAndWilaya(Long productId, Long wilayaId, BigDecimal price) {
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new IllegalArgumentException("Product not found with id: " + productId));
        Wilaya wilaya = wilayaRepository.findById(wilayaId)
                .orElseThrow(() -> new IllegalArgumentException("Wilaya not found with id: " + wilayaId));
        
        // Check if delivery price already exists
        if (deliveryPriceRepository.existsByProductAndWilaya(product, wilaya)) {
            throw new IllegalArgumentException("Delivery price already exists for this product and wilaya");
        }
        
        DeliveryPrice deliveryPrice = new DeliveryPrice(product, wilaya, price);
        return deliveryPriceRepository.save(deliveryPrice);
    }
    
    // Create delivery price for product and wilaya with estimation
    @Transactional
    public DeliveryPrice createDeliveryPriceForProductAndWilaya(Long productId, Long wilayaId, BigDecimal price, 
                                                               Integer estimationMinDays, Integer estimationMaxDays) {
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new IllegalArgumentException("Product not found with id: " + productId));
        Wilaya wilaya = wilayaRepository.findById(wilayaId)
                .orElseThrow(() -> new IllegalArgumentException("Wilaya not found with id: " + wilayaId));
        
        // Check if delivery price already exists
        if (deliveryPriceRepository.existsByProductAndWilaya(product, wilaya)) {
            throw new IllegalArgumentException("Delivery price already exists for this product and wilaya");
        }
        
        DeliveryPrice deliveryPrice = new DeliveryPrice(product, wilaya, price, estimationMinDays, estimationMaxDays);
        return deliveryPriceRepository.save(deliveryPrice);
    }
    
    // Create delivery price for product and region
    @Transactional
    public DeliveryPrice createDeliveryPriceForProductAndRegion(Long productId, Region region, BigDecimal price) {
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new IllegalArgumentException("Product not found with id: " + productId));
        
        // Check if delivery price already exists
        if (deliveryPriceRepository.existsByProductAndRegion(product, region)) {
            throw new IllegalArgumentException("Delivery price already exists for this product and region");
        }
        
        DeliveryPrice deliveryPrice = new DeliveryPrice(product, region, price);
        return deliveryPriceRepository.save(deliveryPrice);
    }
    
    // Create delivery price for product and region with estimation
    @Transactional
    public DeliveryPrice createDeliveryPriceForProductAndRegion(Long productId, Region region, BigDecimal price,
                                                               Integer estimationMinDays, Integer estimationMaxDays) {
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new IllegalArgumentException("Product not found with id: " + productId));
        
        // Check if delivery price already exists
        if (deliveryPriceRepository.existsByProductAndRegion(product, region)) {
            throw new IllegalArgumentException("Delivery price already exists for this product and region");
        }
        
        DeliveryPrice deliveryPrice = new DeliveryPrice(product, region, price, estimationMinDays, estimationMaxDays);
        return deliveryPriceRepository.save(deliveryPrice);
    }
    
    // Create delivery price for pack and wilaya
    @Transactional
    public DeliveryPrice createDeliveryPriceForPackAndWilaya(Long packId, Long wilayaId, BigDecimal price) {
        Pack pack = packRepository.findById(packId)
                .orElseThrow(() -> new IllegalArgumentException("Pack not found with id: " + packId));
        Wilaya wilaya = wilayaRepository.findById(wilayaId)
                .orElseThrow(() -> new IllegalArgumentException("Wilaya not found with id: " + wilayaId));
        
        // Check if delivery price already exists
        if (deliveryPriceRepository.existsByPackAndWilaya(pack, wilaya)) {
            throw new IllegalArgumentException("Delivery price already exists for this pack and wilaya");
        }
        
        DeliveryPrice deliveryPrice = new DeliveryPrice(pack, wilaya, price);
        return deliveryPriceRepository.save(deliveryPrice);
    }
    
    // Create delivery price for pack and wilaya with estimation
    @Transactional
    public DeliveryPrice createDeliveryPriceForPackAndWilaya(Long packId, Long wilayaId, BigDecimal price,
                                                            Integer estimationMinDays, Integer estimationMaxDays) {
        Pack pack = packRepository.findById(packId)
                .orElseThrow(() -> new IllegalArgumentException("Pack not found with id: " + packId));
        Wilaya wilaya = wilayaRepository.findById(wilayaId)
                .orElseThrow(() -> new IllegalArgumentException("Wilaya not found with id: " + wilayaId));
        
        // Check if delivery price already exists
        if (deliveryPriceRepository.existsByPackAndWilaya(pack, wilaya)) {
            throw new IllegalArgumentException("Delivery price already exists for this pack and wilaya");
        }
        
        DeliveryPrice deliveryPrice = new DeliveryPrice(pack, wilaya, price, estimationMinDays, estimationMaxDays);
        return deliveryPriceRepository.save(deliveryPrice);
    }
    
    // Create delivery price for pack and region
    @Transactional
    public DeliveryPrice createDeliveryPriceForPackAndRegion(Long packId, Region region, BigDecimal price) {
        Pack pack = packRepository.findById(packId)
                .orElseThrow(() -> new IllegalArgumentException("Pack not found with id: " + packId));
        
        // Check if delivery price already exists
        if (deliveryPriceRepository.existsByPackAndRegion(pack, region)) {
            throw new IllegalArgumentException("Delivery price already exists for this pack and region");
        }
        
        DeliveryPrice deliveryPrice = new DeliveryPrice(pack, region, price);
        return deliveryPriceRepository.save(deliveryPrice);
    }
    
    // Create delivery price for pack and region with estimation
    @Transactional
    public DeliveryPrice createDeliveryPriceForPackAndRegion(Long packId, Region region, BigDecimal price,
                                                             Integer estimationMinDays, Integer estimationMaxDays) {
        Pack pack = packRepository.findById(packId)
                .orElseThrow(() -> new IllegalArgumentException("Pack not found with id: " + packId));
        
        // Check if delivery price already exists
        if (deliveryPriceRepository.existsByPackAndRegion(pack, region)) {
            throw new IllegalArgumentException("Delivery price already exists for this pack and region");
        }
        
        DeliveryPrice deliveryPrice = new DeliveryPrice(pack, region, price, estimationMinDays, estimationMaxDays);
        return deliveryPriceRepository.save(deliveryPrice);
    }
    
    // Get delivery price for product and wilaya
    @Transactional(readOnly = true)
    public Optional<DeliveryPrice> getDeliveryPriceForProductAndWilaya(Long productId, Long wilayaId) {
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new IllegalArgumentException("Product not found with id: " + productId));
        Wilaya wilaya = wilayaRepository.findById(wilayaId)
                .orElseThrow(() -> new IllegalArgumentException("Wilaya not found with id: " + wilayaId));
        
        return deliveryPriceRepository.findByProductAndWilaya(product, wilaya);
    }
    
    // Get delivery price for product and region
    @Transactional(readOnly = true)
    public Optional<DeliveryPrice> getDeliveryPriceForProductAndRegion(Long productId, Region region) {
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new IllegalArgumentException("Product not found with id: " + productId));
        
        return deliveryPriceRepository.findByProductAndRegion(product, region);
    }
    
    // Get delivery price for pack and wilaya
    @Transactional(readOnly = true)
    public Optional<DeliveryPrice> getDeliveryPriceForPackAndWilaya(Long packId, Long wilayaId) {
        Pack pack = packRepository.findById(packId)
                .orElseThrow(() -> new IllegalArgumentException("Pack not found with id: " + packId));
        Wilaya wilaya = wilayaRepository.findById(wilayaId)
                .orElseThrow(() -> new IllegalArgumentException("Wilaya not found with id: " + wilayaId));
        
        return deliveryPriceRepository.findByPackAndWilaya(pack, wilaya);
    }
    
    // Get delivery price for pack and region
    @Transactional(readOnly = true)
    public Optional<DeliveryPrice> getDeliveryPriceForPackAndRegion(Long packId, Region region) {
        Pack pack = packRepository.findById(packId)
                .orElseThrow(() -> new IllegalArgumentException("Pack not found with id: " + packId));
        
        return deliveryPriceRepository.findByPackAndRegion(pack, region);
    }
    
    // Get all delivery prices for a product
    @Transactional(readOnly = true)
    public List<DeliveryPrice> getDeliveryPricesForProduct(Long productId) {
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new IllegalArgumentException("Product not found with id: " + productId));
        
        return deliveryPriceRepository.findByProduct(product);
    }
    
    // Get all delivery prices for a pack
    @Transactional(readOnly = true)
    public List<DeliveryPrice> getDeliveryPricesForPack(Long packId) {
        Pack pack = packRepository.findById(packId)
                .orElseThrow(() -> new IllegalArgumentException("Pack not found with id: " + packId));
        
        return deliveryPriceRepository.findByPack(pack);
    }
    
    // Get all delivery prices for a wilaya
    @Transactional(readOnly = true)
    public List<DeliveryPrice> getDeliveryPricesForWilaya(Long wilayaId) {
        Wilaya wilaya = wilayaRepository.findById(wilayaId)
                .orElseThrow(() -> new IllegalArgumentException("Wilaya not found with id: " + wilayaId));
        
        return deliveryPriceRepository.findByWilaya(wilaya);
    }
    
    // Get all delivery prices for a region
    @Transactional(readOnly = true)
    public List<DeliveryPrice> getDeliveryPricesForRegion(Region region) {
        return deliveryPriceRepository.findByRegion(region);
    }
    
    // Get all active delivery prices
    @Transactional(readOnly = true)
    public List<DeliveryPrice> getAllActiveDeliveryPrices() {
        return deliveryPriceRepository.findActiveDeliveryPrices();
    }
    
    // Update delivery price
    @Transactional
    public DeliveryPrice updateDeliveryPrice(Long id, BigDecimal newPrice) {
        DeliveryPrice deliveryPrice = deliveryPriceRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Delivery price not found with id: " + id));
        
        deliveryPrice.setPrice(newPrice);
        return deliveryPriceRepository.save(deliveryPrice);
    }
    
    // Deactivate delivery price
    @Transactional
    public void deactivateDeliveryPrice(Long id) {
        DeliveryPrice deliveryPrice = deliveryPriceRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Delivery price not found with id: " + id));
        
        deliveryPrice.setActive(false);
        deliveryPriceRepository.save(deliveryPrice);
    }
    
    // Activate delivery price
    @Transactional
    public void activateDeliveryPrice(Long id) {
        DeliveryPrice deliveryPrice = deliveryPriceRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Delivery price not found with id: " + id));
        
        deliveryPrice.setActive(true);
        deliveryPriceRepository.save(deliveryPrice);
    }
    
    // Delete delivery price
    @Transactional
    public void deleteDeliveryPrice(Long id) {
        if (!deliveryPriceRepository.existsById(id)) {
            throw new IllegalArgumentException("Delivery price not found with id: " + id);
        }
        deliveryPriceRepository.deleteById(id);
    }
    
    // Get delivery price by ID
    @Transactional(readOnly = true)
    public Optional<DeliveryPrice> getDeliveryPriceById(Long id) {
        return deliveryPriceRepository.findById(id);
    }
    
    // Calculate delivery cost for multiple products and wilaya
    @Transactional(readOnly = true)
    public BigDecimal calculateDeliveryCostForProductsAndWilaya(String wilayaCode, List<Long> productIds, List<Long> packIds) {
        BigDecimal totalCost = BigDecimal.ZERO;
        
        // Find wilaya by code
        Optional<Wilaya> wilayaOpt = wilayaRepository.findByCode(wilayaCode);
        if (wilayaOpt.isEmpty()) {
            throw new IllegalArgumentException("Wilaya not found with code: " + wilayaCode);
        }
        
        Wilaya wilaya = wilayaOpt.get();
        
        // Calculate cost for products
        for (Long productId : productIds) {
            // Verify product exists
            if (!productRepository.existsById(productId)) {
                throw new IllegalArgumentException("Product not found with id: " + productId);
            }
            
            // Try to find delivery price for this product and wilaya
            Optional<DeliveryPrice> deliveryPriceOpt = getDeliveryPriceForProductAndWilaya(productId, wilaya.getId());
            
            if (deliveryPriceOpt.isPresent()) {
                totalCost = totalCost.add(deliveryPriceOpt.get().getPrice());
            } else {
                // Try to find delivery price for this product and region
                Optional<DeliveryPrice> regionDeliveryPriceOpt = getDeliveryPriceForProductAndRegion(productId, wilaya.getRegion());
                
                if (regionDeliveryPriceOpt.isPresent()) {
                    totalCost = totalCost.add(regionDeliveryPriceOpt.get().getPrice());
                }
                // If no delivery price found, skip this product (no cost added)
            }
        }
        
        // Calculate cost for packs
        for (Long packId : packIds) {
            // Verify pack exists
            if (!packRepository.existsById(packId)) {
                throw new IllegalArgumentException("Pack not found with id: " + packId);
            }
            
            // Try to find delivery price for this pack and wilaya
            Optional<DeliveryPrice> deliveryPriceOpt = getDeliveryPriceForPackAndWilaya(packId, wilaya.getId());
            
            if (deliveryPriceOpt.isPresent()) {
                totalCost = totalCost.add(deliveryPriceOpt.get().getPrice());
            } else {
                // Try to find delivery price for this pack and region
                Optional<DeliveryPrice> regionDeliveryPriceOpt = getDeliveryPriceForPackAndRegion(packId, wilaya.getRegion());
                
                if (regionDeliveryPriceOpt.isPresent()) {
                    totalCost = totalCost.add(regionDeliveryPriceOpt.get().getPrice());
                }
                // If no delivery price found, skip this pack (no cost added)
            }
        }
        
        return totalCost;
    }
}
