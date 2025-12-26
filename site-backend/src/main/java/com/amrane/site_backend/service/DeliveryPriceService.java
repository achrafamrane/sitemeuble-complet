package com.amrane.site_backend.service;

import com.amrane.site_backend.dto.DeliveryCalculationResponseDTO;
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
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.ArrayList;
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
    
    // Get all delivery prices for a product with pagination
    @Transactional(readOnly = true)
    public Page<DeliveryPrice> getDeliveryPricesForProduct(Long productId, Pageable pageable) {
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new IllegalArgumentException("Product not found with id: " + productId));
        
        return deliveryPriceRepository.findByProduct(product, pageable);
    }
    
    // Get all delivery prices for a pack
    @Transactional(readOnly = true)
    public List<DeliveryPrice> getDeliveryPricesForPack(Long packId) {
        Pack pack = packRepository.findById(packId)
                .orElseThrow(() -> new IllegalArgumentException("Pack not found with id: " + packId));
        
        return deliveryPriceRepository.findByPack(pack);
    }
    
    // Get all delivery prices for a pack with pagination
    @Transactional(readOnly = true)
    public Page<DeliveryPrice> getDeliveryPricesForPack(Long packId, Pageable pageable) {
        Pack pack = packRepository.findById(packId)
                .orElseThrow(() -> new IllegalArgumentException("Pack not found with id: " + packId));
        
        return deliveryPriceRepository.findByPack(pack, pageable);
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
    
    // Get all active delivery prices with pagination
    @Transactional(readOnly = true)
    public Page<DeliveryPrice> getAllActiveDeliveryPrices(Pageable pageable) {
        return deliveryPriceRepository.findActiveDeliveryPrices(pageable);
    }
    
    // Get active delivery prices count
    @Transactional(readOnly = true)
    public long getActiveDeliveryPricesCount() {
        return deliveryPriceRepository.countByActive(true);
    }
    
    // Update delivery price
    @Transactional
    public DeliveryPrice updateDeliveryPrice(Long id, BigDecimal newPrice) {
        DeliveryPrice deliveryPrice = deliveryPriceRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Delivery price not found with id: " + id));
        
        deliveryPrice.setPrice(newPrice);
        return deliveryPriceRepository.save(deliveryPrice);
    }
    
    // Update delivery price with all fields
    @Transactional
    public DeliveryPrice updateDeliveryPriceWithEstimation(Long id, BigDecimal newPrice, Integer estimationMinDays, Integer estimationMaxDays) {
        DeliveryPrice deliveryPrice = deliveryPriceRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Delivery price not found with id: " + id));
        
        deliveryPrice.setPrice(newPrice);
        if (estimationMinDays != null) {
            deliveryPrice.setEstimationMinDays(estimationMinDays);
        }
        if (estimationMaxDays != null) {
            deliveryPrice.setEstimationMaxDays(estimationMaxDays);
        }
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
        DeliveryCalculationResponseDTO result = calculateDeliveryCostWithEstimation(wilayaCode, productIds, packIds);
        return result.getTotalDeliveryCost();
    }
    
    // Calculate delivery cost with estimation days for multiple products and wilaya
    @Transactional(readOnly = true)
    public DeliveryCalculationResponseDTO calculateDeliveryCostWithEstimation(String wilayaCode, List<Long> productIds, List<Long> packIds) {
        try {
            System.out.println("DeliveryPriceService: Calculating delivery cost for wilaya: " + wilayaCode + 
                             ", products: " + productIds + ", packs: " + packIds);
            
            BigDecimal totalCost = BigDecimal.ZERO;
            List<Integer> minDaysList = new ArrayList<>();
            List<Integer> maxDaysList = new ArrayList<>();
            
            // Validate inputs
            if (wilayaCode == null || wilayaCode.trim().isEmpty()) {
                throw new IllegalArgumentException("Wilaya code cannot be null or empty");
            }
            
            if (productIds == null) {
                productIds = new ArrayList<>();
            }
            
            if (packIds == null) {
                packIds = new ArrayList<>();
            }
            
            // Find wilaya by code
            Optional<Wilaya> wilayaOpt = wilayaRepository.findByCode(wilayaCode);
            if (wilayaOpt.isEmpty()) {
                System.err.println("DeliveryPriceService: Wilaya not found with code: " + wilayaCode);
                throw new IllegalArgumentException("Wilaya not found with code: " + wilayaCode);
            }
            
            Wilaya wilaya = wilayaOpt.get();
            System.out.println("DeliveryPriceService: Found wilaya: " + wilaya.getName() + " (ID: " + wilaya.getId() + ")");
            
            // Calculate cost for products
            for (Long productId : productIds) {
                try {
                    System.out.println("DeliveryPriceService: Processing product ID: " + productId);
                    
                    // Verify product exists
                    if (!productRepository.existsById(productId)) {
                        System.err.println("DeliveryPriceService: Product not found with id: " + productId);
                        throw new IllegalArgumentException("Product not found with id: " + productId);
                    }
                    
                    // Try to find delivery price for this product and wilaya
                    Optional<DeliveryPrice> deliveryPriceOpt = getDeliveryPriceForProductAndWilaya(productId, wilaya.getId());
                    
                    if (deliveryPriceOpt.isPresent()) {
                        DeliveryPrice dp = deliveryPriceOpt.get();
                        BigDecimal price = dp.getPrice();
                        totalCost = totalCost.add(price);
                        if (dp.getEstimationMinDays() != null) {
                            minDaysList.add(dp.getEstimationMinDays());
                        }
                        if (dp.getEstimationMaxDays() != null) {
                            maxDaysList.add(dp.getEstimationMaxDays());
                        }
                        System.out.println("DeliveryPriceService: Found delivery price for product " + productId + ": " + price);
                    } else {
                        // Try to find delivery price for this product and region
                        Optional<DeliveryPrice> regionDeliveryPriceOpt = getDeliveryPriceForProductAndRegion(productId, wilaya.getRegion());
                        
                        if (regionDeliveryPriceOpt.isPresent()) {
                            DeliveryPrice dp = regionDeliveryPriceOpt.get();
                            BigDecimal price = dp.getPrice();
                            totalCost = totalCost.add(price);
                            if (dp.getEstimationMinDays() != null) {
                                minDaysList.add(dp.getEstimationMinDays());
                            }
                            if (dp.getEstimationMaxDays() != null) {
                                maxDaysList.add(dp.getEstimationMaxDays());
                            }
                            System.out.println("DeliveryPriceService: Found region delivery price for product " + productId + ": " + price);
                        } else {
                            System.out.println("DeliveryPriceService: No delivery price found for product " + productId + " in wilaya " + wilaya.getName());
                        }
                        // If no delivery price found, skip this product (no cost added)
                    }
                } catch (Exception e) {
                    System.err.println("DeliveryPriceService: Error processing product " + productId + ": " + e.getMessage());
                    throw e;
                }
            }
            
            // Calculate cost for packs
            for (Long packId : packIds) {
                try {
                    System.out.println("DeliveryPriceService: Processing pack ID: " + packId);
                    
                    // Verify pack exists
                    if (!packRepository.existsById(packId)) {
                        System.err.println("DeliveryPriceService: Pack not found with id: " + packId);
                        throw new IllegalArgumentException("Pack not found with id: " + packId);
                    }
                    
                    // Try to find delivery price for this pack and wilaya
                    Optional<DeliveryPrice> deliveryPriceOpt = getDeliveryPriceForPackAndWilaya(packId, wilaya.getId());
                    
                    if (deliveryPriceOpt.isPresent()) {
                        DeliveryPrice dp = deliveryPriceOpt.get();
                        BigDecimal price = dp.getPrice();
                        totalCost = totalCost.add(price);
                        if (dp.getEstimationMinDays() != null) {
                            minDaysList.add(dp.getEstimationMinDays());
                        }
                        if (dp.getEstimationMaxDays() != null) {
                            maxDaysList.add(dp.getEstimationMaxDays());
                        }
                        System.out.println("DeliveryPriceService: Found delivery price for pack " + packId + ": " + price);
                    } else {
                        // Try to find delivery price for this pack and region
                        Optional<DeliveryPrice> regionDeliveryPriceOpt = getDeliveryPriceForPackAndRegion(packId, wilaya.getRegion());
                        
                        if (regionDeliveryPriceOpt.isPresent()) {
                            DeliveryPrice dp = regionDeliveryPriceOpt.get();
                            BigDecimal price = dp.getPrice();
                            totalCost = totalCost.add(price);
                            if (dp.getEstimationMinDays() != null) {
                                minDaysList.add(dp.getEstimationMinDays());
                            }
                            if (dp.getEstimationMaxDays() != null) {
                                maxDaysList.add(dp.getEstimationMaxDays());
                            }
                            System.out.println("DeliveryPriceService: Found region delivery price for pack " + packId + ": " + price);
                        } else {
                            System.out.println("DeliveryPriceService: No delivery price found for pack " + packId + " in wilaya " + wilaya.getName());
                        }
                        // If no delivery price found, skip this pack (no cost added)
                    }
                } catch (Exception e) {
                    System.err.println("DeliveryPriceService: Error processing pack " + packId + ": " + e.getMessage());
                    throw e;
                }
            }
            
            // Calculate min and max estimation days
            Integer estimationMinDays = null;
            Integer estimationMaxDays = null;
            if (!minDaysList.isEmpty()) {
                estimationMinDays = minDaysList.stream().min(Integer::compareTo).orElse(null);
            }
            if (!maxDaysList.isEmpty()) {
                estimationMaxDays = maxDaysList.stream().max(Integer::compareTo).orElse(null);
            }
            
            System.out.println("DeliveryPriceService: Total delivery cost: " + totalCost + 
                             ", Estimation: " + estimationMinDays + "-" + estimationMaxDays + " days");
            
            return new DeliveryCalculationResponseDTO(wilayaCode, productIds, packIds, totalCost, 
                                                     estimationMinDays, estimationMaxDays);
        } catch (Exception e) {
            System.err.println("DeliveryPriceService: Unexpected error in calculateDeliveryCostWithEstimation: " + e.getMessage());
            e.printStackTrace();
            throw e;
        }
    }
    
    // Get all products without delivery prices
    @Transactional(readOnly = true)
    public List<Product> getProductsWithoutDeliveryPrices() {
        List<Long> productIdsWithPrices = deliveryPriceRepository.findAllProductIdsWithDeliveryPrices();
        List<Product> allProducts = productRepository.findAll();
        
        return allProducts.stream()
                .filter(product -> !productIdsWithPrices.contains(product.getId()))
                .toList();
    }
    
    // Get all packs without delivery prices
    @Transactional(readOnly = true)
    public List<Pack> getPacksWithoutDeliveryPrices() {
        List<Long> packIdsWithPrices = deliveryPriceRepository.findAllPackIdsWithDeliveryPrices();
        List<Pack> allPacks = packRepository.findAll();
        
        return allPacks.stream()
                .filter(pack -> !packIdsWithPrices.contains(pack.getId()))
                .toList();
    }
    
    // Copy all delivery prices from one product to another
    @Transactional
    public void copyDeliveryPricesFromProductToProduct(Long sourceProductId, Long targetProductId) {
        Product sourceProduct = productRepository.findById(sourceProductId)
                .orElseThrow(() -> new IllegalArgumentException("Source product not found with id: " + sourceProductId));
        Product targetProduct = productRepository.findById(targetProductId)
                .orElseThrow(() -> new IllegalArgumentException("Target product not found with id: " + targetProductId));
        
        // Get all delivery prices for the source product
        List<DeliveryPrice> sourcePrices = getDeliveryPricesForProduct(sourceProductId);
        
        // Copy each delivery price to the target product
        for (DeliveryPrice sourcePrice : sourcePrices) {
            // Check if a delivery price already exists for the target product with the same wilaya/region
            boolean exists = false;
            if (sourcePrice.getWilaya() != null) {
                exists = deliveryPriceRepository.existsByProductAndWilaya(targetProduct, sourcePrice.getWilaya());
            } else if (sourcePrice.getRegion() != null) {
                exists = deliveryPriceRepository.existsByProductAndRegion(targetProduct, sourcePrice.getRegion());
            }
            
            if (!exists) {
                DeliveryPrice newPrice = new DeliveryPrice();
                newPrice.setProduct(targetProduct);
                newPrice.setWilaya(sourcePrice.getWilaya());
                newPrice.setRegion(sourcePrice.getRegion());
                newPrice.setPrice(sourcePrice.getPrice());
                newPrice.setActive(sourcePrice.getActive());
                newPrice.setEstimationMinDays(sourcePrice.getEstimationMinDays());
                newPrice.setEstimationMaxDays(sourcePrice.getEstimationMaxDays());
                
                // Save the new delivery price
                deliveryPriceRepository.save(newPrice);
            }
        }
    }
    
    // Copy all delivery prices from one pack to another
    @Transactional
    public void copyDeliveryPricesFromPackToPack(Long sourcePackId, Long targetPackId) {
        Pack sourcePack = packRepository.findById(sourcePackId)
                .orElseThrow(() -> new IllegalArgumentException("Source pack not found with id: " + sourcePackId));
        Pack targetPack = packRepository.findById(targetPackId)
                .orElseThrow(() -> new IllegalArgumentException("Target pack not found with id: " + targetPackId));
        
        // Get all delivery prices for the source pack
        List<DeliveryPrice> sourcePrices = getDeliveryPricesForPack(sourcePackId);
        
        // Copy each delivery price to the target pack
        for (DeliveryPrice sourcePrice : sourcePrices) {
            // Check if a delivery price already exists for the target pack with the same wilaya/region
            boolean exists = false;
            if (sourcePrice.getWilaya() != null) {
                exists = deliveryPriceRepository.existsByPackAndWilaya(targetPack, sourcePrice.getWilaya());
            } else if (sourcePrice.getRegion() != null) {
                exists = deliveryPriceRepository.existsByPackAndRegion(targetPack, sourcePrice.getRegion());
            }
            
            if (!exists) {
                DeliveryPrice newPrice = new DeliveryPrice();
                newPrice.setPack(targetPack);
                newPrice.setWilaya(sourcePrice.getWilaya());
                newPrice.setRegion(sourcePrice.getRegion());
                newPrice.setPrice(sourcePrice.getPrice());
                newPrice.setActive(sourcePrice.getActive());
                newPrice.setEstimationMinDays(sourcePrice.getEstimationMinDays());
                newPrice.setEstimationMaxDays(sourcePrice.getEstimationMaxDays());
                
                // Save the new delivery price
                deliveryPriceRepository.save(newPrice);
            }
        }
    }
    
    // Copy all delivery prices from a product to a pack
    @Transactional
    public void copyDeliveryPricesFromProductToPack(Long sourceProductId, Long targetPackId) {
        Product sourceProduct = productRepository.findById(sourceProductId)
                .orElseThrow(() -> new IllegalArgumentException("Source product not found with id: " + sourceProductId));
        Pack targetPack = packRepository.findById(targetPackId)
                .orElseThrow(() -> new IllegalArgumentException("Target pack not found with id: " + targetPackId));
        
        // Get all delivery prices for the source product
        List<DeliveryPrice> sourcePrices = getDeliveryPricesForProduct(sourceProductId);
        
        // Copy each delivery price to the target pack
        for (DeliveryPrice sourcePrice : sourcePrices) {
            // Check if a delivery price already exists for the target pack with the same wilaya/region
            boolean exists = false;
            if (sourcePrice.getWilaya() != null) {
                exists = deliveryPriceRepository.existsByPackAndWilaya(targetPack, sourcePrice.getWilaya());
            } else if (sourcePrice.getRegion() != null) {
                exists = deliveryPriceRepository.existsByPackAndRegion(targetPack, sourcePrice.getRegion());
            }
            
            if (!exists) {
                DeliveryPrice newPrice = new DeliveryPrice();
                newPrice.setProduct(null); // Clear product reference
                newPrice.setPack(targetPack);
                newPrice.setWilaya(sourcePrice.getWilaya());
                newPrice.setRegion(sourcePrice.getRegion());
                newPrice.setPrice(sourcePrice.getPrice());
                newPrice.setActive(sourcePrice.getActive());
                newPrice.setEstimationMinDays(sourcePrice.getEstimationMinDays());
                newPrice.setEstimationMaxDays(sourcePrice.getEstimationMaxDays());
                
                // Save the new delivery price
                deliveryPriceRepository.save(newPrice);
            }
        }
    }
    
    // Copy all delivery prices from a pack to a product
    @Transactional
    public void copyDeliveryPricesFromPackToProduct(Long sourcePackId, Long targetProductId) {
        Pack sourcePack = packRepository.findById(sourcePackId)
                .orElseThrow(() -> new IllegalArgumentException("Source pack not found with id: " + sourcePackId));
        Product targetProduct = productRepository.findById(targetProductId)
                .orElseThrow(() -> new IllegalArgumentException("Target product not found with id: " + targetProductId));
        
        // Get all delivery prices for the source pack
        List<DeliveryPrice> sourcePrices = getDeliveryPricesForPack(sourcePackId);
        
        // Copy each delivery price to the target product
        for (DeliveryPrice sourcePrice : sourcePrices) {
            // Check if a delivery price already exists for the target product with the same wilaya/region
            boolean exists = false;
            if (sourcePrice.getWilaya() != null) {
                exists = deliveryPriceRepository.existsByProductAndWilaya(targetProduct, sourcePrice.getWilaya());
            } else if (sourcePrice.getRegion() != null) {
                exists = deliveryPriceRepository.existsByProductAndRegion(targetProduct, sourcePrice.getRegion());
            }
            
            if (!exists) {
                DeliveryPrice newPrice = new DeliveryPrice();
                newPrice.setPack(null); // Clear pack reference
                newPrice.setProduct(targetProduct);
                newPrice.setWilaya(sourcePrice.getWilaya());
                newPrice.setRegion(sourcePrice.getRegion());
                newPrice.setPrice(sourcePrice.getPrice());
                newPrice.setActive(sourcePrice.getActive());
                newPrice.setEstimationMinDays(sourcePrice.getEstimationMinDays());
                newPrice.setEstimationMaxDays(sourcePrice.getEstimationMaxDays());
                
                // Save the new delivery price
                deliveryPriceRepository.save(newPrice);
            }
        }
    }
}
