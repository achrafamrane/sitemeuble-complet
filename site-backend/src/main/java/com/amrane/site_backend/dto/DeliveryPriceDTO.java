package com.amrane.site_backend.dto;

import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@NoArgsConstructor
public class DeliveryPriceDTO {
    
    private Long id;
    
    private Long productId;
    private String productName;
    
    private Long packId;
    private String packName;
    
    private Long wilayaId;
    private String wilayaName;
    private String wilayaCode;
    
    private String region;
    
    private BigDecimal price;
    
    private Boolean active;
    
    private Integer estimationMinDays;
    private Integer estimationMaxDays;
    
    // Constructor for product with wilaya
    public DeliveryPriceDTO(Long id, Long productId, String productName, Long wilayaId, 
                           String wilayaName, String wilayaCode, BigDecimal price, Boolean active) {
        this.id = id;
        this.productId = productId;
        this.productName = productName;
        this.wilayaId = wilayaId;
        this.wilayaName = wilayaName;
        this.wilayaCode = wilayaCode;
        this.price = price;
        this.active = active;
    }
    
    // Constructor for product with region
    public DeliveryPriceDTO(Long id, Long productId, String productName, String region, 
                           BigDecimal price, Boolean active) {
        this.id = id;
        this.productId = productId;
        this.productName = productName;
        this.region = region;
        this.price = price;
        this.active = active;
    }
    
    // Constructor for pack with wilaya
    public DeliveryPriceDTO(Long id, Long packId, String packName, Long wilayaId, 
                           String wilayaName, String wilayaCode, BigDecimal price, Boolean active, boolean isPack) {
        this.id = id;
        this.packId = packId;
        this.packName = packName;
        this.wilayaId = wilayaId;
        this.wilayaName = wilayaName;
        this.wilayaCode = wilayaCode;
        this.price = price;
        this.active = active;
    }
    
    // Constructor for pack with region
    public DeliveryPriceDTO(Long id, Long packId, String packName, String region, 
                           BigDecimal price, Boolean active, boolean isPack) {
        this.id = id;
        this.packId = packId;
        this.packName = packName;
        this.region = region;
        this.price = price;
        this.active = active;
    }
}
