package com.amrane.site_backend.service;

import com.amrane.site_backend.dto.CategoryDTO;
import com.amrane.site_backend.dto.ColorDTO;
import com.amrane.site_backend.dto.DeliveryPriceDTO;
import com.amrane.site_backend.dto.OrderAddressDTO;
import com.amrane.site_backend.dto.OrderDTO;
import com.amrane.site_backend.dto.OrderItemDTO;
import com.amrane.site_backend.dto.PackDTO;
import com.amrane.site_backend.dto.ProductDTO;
import com.amrane.site_backend.dto.PromotionDTO;
import com.amrane.site_backend.entity.Category;
import com.amrane.site_backend.entity.DeliveryPrice;
import com.amrane.site_backend.entity.Order;
import com.amrane.site_backend.entity.OrderItem;
import com.amrane.site_backend.entity.Pack;
import com.amrane.site_backend.entity.Product;
import com.amrane.site_backend.entity.ProductColor;
import com.amrane.site_backend.entity.ProductImage;
import com.amrane.site_backend.entity.Promotion;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class MappingService {
    
    @Autowired
    @org.springframework.context.annotation.Lazy
    private PromotionService promotionService;
    
    public ProductDTO toProductDTO(Product product) {
        if (product == null) return null;
        
        ProductDTO dto = new ProductDTO();
        dto.setId(product.getId());
        dto.setName(product.getName());
        dto.setDescription(product.getDescription());
        dto.setPrice(product.getPrice());
        dto.setDiscountPrice(product.getDiscountPrice());
        dto.setOriginalPrice(product.getOriginalPrice());
        dto.setImage(product.getImage());
        dto.setImages(product.getImages() != null ? 
                     product.getImages().stream()
                            .map(ProductImage::getImageUrl)
                            .collect(Collectors.toList()) : null);
        dto.setCategory(product.getCategory() != null ? product.getCategory().getSlug() : null);
        dto.setInStock(product.getInStock());
        dto.setRating(product.getRating());
        dto.setReviewCount(product.getReviewCount());
        dto.setFeatured(product.getFeatured());
        dto.setAvailableColors(product.getAvailableColors() != null ?
                              product.getAvailableColors().stream()
                                     .map(this::toColorDTO)
                                     .collect(Collectors.toList()) : null);
        
        // Debug logging
        System.out.println("Mapping product: " + product.getName() + ", colors count: " + 
                          (product.getAvailableColors() != null ? product.getAvailableColors().size() : 0));
        dto.setSpecifications(product.getSpecifications());
        dto.setFeatures(product.getFeatures() != null ? 
                       List.of(product.getFeatures().split(", ")) : null);
        dto.setDimensions(product.getDimensions());
        dto.setMaterial(product.getMaterial());
        dto.setDoorsDrawers(product.getDoorsDrawers());
        dto.setWardrobeType(product.getWardrobeType());
        dto.setAdditionalOptions(product.getAdditionalOptions());
        dto.setStyle(product.getStyle());
        dto.setStorage(product.getStorage());
        dto.setIdealUse(product.getIdealUse());
        dto.setConditionPaiement(product.getConditionPaiement() != null ? product.getConditionPaiement().name() : null);
        dto.setActive(product.getActive());
        dto.setDeliveryCompany(product.getDeliveryCompany() != null ? product.getDeliveryCompany().getName() : null);
        dto.setDeliveryCompanyId(product.getDeliveryCompany() != null ? product.getDeliveryCompany().getId() : null);
        
        // Debug logging for delivery company
        System.out.println("MappingService: Product '" + product.getName() + "' delivery company: " + 
                          (product.getDeliveryCompany() != null ? product.getDeliveryCompany().getName() : "NULL"));
        
        // Calculate and add promotion information
        try {
            Long categoryId = product.getCategory() != null ? product.getCategory().getId() : null;
            BigDecimal currentPrice = product.getPrice();
            
            System.out.println("MappingService: Calculating promotion for product ID: " + product.getId() + 
                              ", Category ID: " + categoryId + ", Price: " + currentPrice);
            
            Optional<Promotion> bestPromotion = promotionService.getBestPromotionForProduct(product.getId(), categoryId, currentPrice);
            
            if (bestPromotion.isPresent()) {
                Promotion promotion = bestPromotion.get();
                dto.setHasPromotion(true);
                dto.setPromotionType(promotion.getType().name());
                dto.setPromotionDiscount(promotion.getDiscount());
                
                // Calculate promotion amount and promotional price based on current price
                BigDecimal promotionAmount = promotionService.calculatePromotionAmount(promotion, currentPrice);
                BigDecimal promotionalPrice = promotionService.calculatePromotionalPrice(promotion, currentPrice);
                
                dto.setPromotionAmount(promotionAmount);
                dto.setPromotionalPrice(promotionalPrice);
                
                System.out.println("MappingService: Product '" + product.getName() + "' has promotion: " + 
                                  promotion.getType() + " - " + promotion.getDiscount() + 
                                  ", Amount: " + promotionAmount + ", Promotional Price: " + promotionalPrice);
            } else {
                dto.setHasPromotion(false);
                System.out.println("MappingService: No promotion found for product '" + product.getName() + "'");
            }
        } catch (Exception e) {
            System.err.println("Error calculating promotion for product '" + product.getName() + "': " + e.getMessage());
            e.printStackTrace();
            dto.setHasPromotion(false);
        }
        
        return dto;
    }
    
    public ColorDTO toColorDTO(ProductColor color) {
        if (color == null) return null;
        return new ColorDTO(color.getName(), color.getHex());
    }
    
    public CategoryDTO toCategoryDTO(Category category) {
        if (category == null) return null;
        
        CategoryDTO dto = new CategoryDTO();
        dto.setId(category.getId());
        dto.setName(category.getName());
        dto.setDescription(category.getDescription());
        dto.setImage(category.getImage());
        dto.setIcon(category.getIcon());
        dto.setProductCount(category.getProductCount());
        dto.setSlug(category.getSlug());
        dto.setActive(category.getActive());
        
        return dto;
    }
    
    public PromotionDTO toPromotionDTO(Promotion promotion) {
        if (promotion == null) return null;
        
        PromotionDTO dto = new PromotionDTO();
        dto.setId(promotion.getId());
        dto.setTitle(promotion.getTitle());
        dto.setDescription(promotion.getDescription());
        dto.setImage(promotion.getImage());
        dto.setType(promotion.getType());
        dto.setDiscount(promotion.getDiscount());
        dto.setCode(promotion.getCode());
        dto.setValidFrom(promotion.getValidFrom());
        dto.setValidUntil(promotion.getValidUntil());
        dto.setIsActive(promotion.getIsActive());
        dto.setApplicableCategories(promotion.getApplicableCategories() != null ?
                                   promotion.getApplicableCategories().stream()
                                           .map(Category::getSlug)
                                           .collect(Collectors.toList()) : null);
        dto.setMinOrderAmount(promotion.getMinOrderAmount());
        
        return dto;
    }
    
    public PackDTO toPackDTO(Pack pack) {
        if (pack == null) return null;
        
        PackDTO dto = new PackDTO();
        dto.setId(pack.getId());
        dto.setName(pack.getName());
        dto.setDescription(pack.getDescription());
        dto.setImage(pack.getImage());
        dto.setProducts(pack.getProducts() != null ?
                       pack.getProducts().stream()
                           .map(pp -> pp.getProduct().getName())
                           .collect(Collectors.toList()) : null);
        dto.setOriginalPrice(pack.getOriginalPrice());
        dto.setPackPrice(pack.getPackPrice());
        dto.setSavings(pack.getSavings());
        dto.setFeatures(pack.getFeatures() != null && !pack.getFeatures().isEmpty() ?
                       List.of(pack.getFeatures().split("\n")) : null);
        dto.setIsAvailable(pack.getIsAvailable());
        dto.setValidUntil(pack.getValidUntil());
        dto.setDeliveryCompany(pack.getDeliveryCompany() != null ? pack.getDeliveryCompany().getName() : null);
        
        // Calculate and add promotion information
        try {
            BigDecimal currentPrice = pack.getPackPrice();
            Optional<Promotion> bestPromotion = promotionService.getBestPromotionForPack(currentPrice);
            
            if (bestPromotion.isPresent()) {
                Promotion promotion = bestPromotion.get();
                dto.setHasPromotion(true);
                dto.setPromotionType(promotion.getType().name());
                dto.setPromotionDiscount(promotion.getDiscount());
                
                // Calculate promotion amount and promotional price based on pack price
                BigDecimal promotionAmount = promotionService.calculatePromotionAmount(promotion, currentPrice);
                BigDecimal promotionalPrice = promotionService.calculatePromotionalPrice(promotion, currentPrice);
                
                dto.setPromotionAmount(promotionAmount);
                dto.setPromotionalPrice(promotionalPrice);
                
                System.out.println("MappingService: Pack '" + pack.getName() + "' has promotion: " + 
                                  promotion.getType() + " - " + promotion.getDiscount() + 
                                  ", Amount: " + promotionAmount + ", Promotional Price: " + promotionalPrice);
            } else {
                dto.setHasPromotion(false);
            }
        } catch (Exception e) {
            System.err.println("Error calculating promotion for pack: " + e.getMessage());
            dto.setHasPromotion(false);
        }
        
        return dto;
    }
    
    public OrderDTO toOrderDTO(Order order) {
        if (order == null) return null;
        
        OrderDTO dto = new OrderDTO();
        dto.setId(order.getId());
        dto.setOrderNumber(order.getOrderNumber());
        dto.setTotal(order.getTotal());
        dto.setShippingCost(order.getShippingCost());
        dto.setStatus(order.getStatus() != null ? order.getStatus().name() : null);
        dto.setCreatedAt(order.getCreatedAt());
        dto.setDeliveryDays(order.getDeliveryDays());
        dto.setDeliveryCompany(order.getDeliveryCompany() != null ? order.getDeliveryCompany().getName() : null);
        
        // Convertir l'adresse
        OrderAddressDTO addressDTO = new OrderAddressDTO();
        addressDTO.setNom(order.getDeliveryNom());
        addressDTO.setPrenom(order.getDeliveryPrenom());
        addressDTO.setEmail(order.getDeliveryEmail());
        addressDTO.setTelephone(order.getDeliveryTelephone());
        addressDTO.setWilaya(order.getDeliveryWilaya());
        addressDTO.setCommune(order.getDeliveryCommune());
        addressDTO.setAdresse(order.getDeliveryAdresse());
        dto.setAddress(addressDTO);
        
        // Convertir les items
        List<OrderItemDTO> itemDTOs = order.getItems().stream()
                .map(this::toOrderItemDTO)
                .collect(Collectors.toList());
        dto.setItems(itemDTOs);
        
        return dto;
    }
    
    public OrderItemDTO toOrderItemDTO(OrderItem orderItem) {
        if (orderItem == null) return null;
        
        OrderItemDTO dto = new OrderItemDTO();
        dto.setId(orderItem.getId());
        dto.setQuantity(orderItem.getQuantity());
        dto.setUnitPrice(orderItem.getUnitPrice());
        dto.setTotalPrice(orderItem.getTotalPrice());
        dto.setSelectedColor(orderItem.getSelectedColor());
        
        if (orderItem.getProduct() != null) {
            dto.setProductId(orderItem.getProduct().getId());
            dto.setProduct(toProductDTO(orderItem.getProduct()));
        }
        
        if (orderItem.getPack() != null) {
            dto.setPackId(orderItem.getPack().getId());
        }
        
        return dto;
    }
    
    public DeliveryPriceDTO toDeliveryPriceDTO(DeliveryPrice deliveryPrice) {
        if (deliveryPrice == null) return null;
        
        DeliveryPriceDTO dto = new DeliveryPriceDTO();
        dto.setId(deliveryPrice.getId());
        dto.setPrice(deliveryPrice.getPrice());
        dto.setActive(deliveryPrice.getActive());
        dto.setEstimationMinDays(deliveryPrice.getEstimationMinDays());
        dto.setEstimationMaxDays(deliveryPrice.getEstimationMaxDays());
        
        // Set product info if present
        if (deliveryPrice.getProduct() != null) {
            dto.setProductId(deliveryPrice.getProduct().getId());
            dto.setProductName(deliveryPrice.getProduct().getName());
        }
        
        // Set pack info if present
        if (deliveryPrice.getPack() != null) {
            dto.setPackId(deliveryPrice.getPack().getId());
            dto.setPackName(deliveryPrice.getPack().getName());
        }
        
        // Set wilaya info if present
        if (deliveryPrice.getWilaya() != null) {
            dto.setWilayaId(deliveryPrice.getWilaya().getId());
            dto.setWilayaName(deliveryPrice.getWilaya().getName());
            dto.setWilayaCode(deliveryPrice.getWilaya().getCode());
        }
        
        // Set region info if present
        if (deliveryPrice.getRegion() != null) {
            dto.setRegion(deliveryPrice.getRegion().name());
        }
        
        return dto;
    }
}
