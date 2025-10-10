package com.amrane.site_backend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import io.swagger.v3.oas.annotations.media.Schema;

public class DeliveryCompanyDTO {
    
    private Long id;
    
    @NotBlank(message = "Company name is required")
    @Size(max = 100, message = "Company name cannot exceed 100 characters")
    @Schema(description = "Name of the delivery company", example = "Yalidin")
    private String name;
    
    @Size(max = 200, message = "Description cannot exceed 200 characters")
    @Schema(description = "Description of the delivery company", example = "Fast and reliable delivery service")
    private String description;
    
    @Size(max = 20, message = "Code cannot exceed 20 characters")
    @Schema(description = "Unique code for the delivery company", example = "YALIDIN")
    private String code;
    
    @Schema(description = "Whether the delivery company is active", example = "true")
    private Boolean active = true;
    
    @Schema(description = "Delivery time in days", example = "2")
    private Integer deliveryTimeDays;
    
    @Schema(description = "Delivery cost", example = "500.0")
    private Double deliveryCost;
    
    @Schema(description = "Free delivery threshold amount", example = "10000.0")
    private Double freeDeliveryThreshold;
    
    @Schema(description = "Contact phone number", example = "+213 123 456 789")
    private String contactPhone;
    
    @Schema(description = "Contact email", example = "contact@yalidin.dz")
    private String contactEmail;
    
    @Schema(description = "Company website", example = "https://www.yalidin.dz")
    private String website;
    
    // Constructors
    public DeliveryCompanyDTO() {}
    
    public DeliveryCompanyDTO(String name, String description, String code) {
        this.name = name;
        this.description = description;
        this.code = code;
        this.active = true;
    }
    
    public DeliveryCompanyDTO(String name, String description, String code, Integer deliveryTimeDays, Double deliveryCost) {
        this.name = name;
        this.description = description;
        this.code = code;
        this.deliveryTimeDays = deliveryTimeDays;
        this.deliveryCost = deliveryCost;
        this.active = true;
    }
    
    public DeliveryCompanyDTO(Long id, String name, String description, String code, Boolean active, 
                             Integer deliveryTimeDays, Double deliveryCost, Double freeDeliveryThreshold,
                             String contactPhone, String contactEmail, String website) {
        this.id = id;
        this.name = name;
        this.description = description;
        this.code = code;
        this.active = active;
        this.deliveryTimeDays = deliveryTimeDays;
        this.deliveryCost = deliveryCost;
        this.freeDeliveryThreshold = freeDeliveryThreshold;
        this.contactPhone = contactPhone;
        this.contactEmail = contactEmail;
        this.website = website;
    }
    
    // Getters and Setters
    public Long getId() {
        return id;
    }
    
    public void setId(Long id) {
        this.id = id;
    }
    
    public String getName() {
        return name;
    }
    
    public void setName(String name) {
        this.name = name;
    }
    
    public String getDescription() {
        return description;
    }
    
    public void setDescription(String description) {
        this.description = description;
    }
    
    public String getCode() {
        return code;
    }
    
    public void setCode(String code) {
        this.code = code;
    }
    
    public Boolean getActive() {
        return active;
    }
    
    public void setActive(Boolean active) {
        this.active = active;
    }
    
    public Integer getDeliveryTimeDays() {
        return deliveryTimeDays;
    }
    
    public void setDeliveryTimeDays(Integer deliveryTimeDays) {
        this.deliveryTimeDays = deliveryTimeDays;
    }
    
    public Double getDeliveryCost() {
        return deliveryCost;
    }
    
    public void setDeliveryCost(Double deliveryCost) {
        this.deliveryCost = deliveryCost;
    }
    
    public Double getFreeDeliveryThreshold() {
        return freeDeliveryThreshold;
    }
    
    public void setFreeDeliveryThreshold(Double freeDeliveryThreshold) {
        this.freeDeliveryThreshold = freeDeliveryThreshold;
    }
    
    public String getContactPhone() {
        return contactPhone;
    }
    
    public void setContactPhone(String contactPhone) {
        this.contactPhone = contactPhone;
    }
    
    public String getContactEmail() {
        return contactEmail;
    }
    
    public void setContactEmail(String contactEmail) {
        this.contactEmail = contactEmail;
    }
    
    public String getWebsite() {
        return website;
    }
    
    public void setWebsite(String website) {
        this.website = website;
    }
    
    @Override
    public String toString() {
        return "DeliveryCompanyDTO{" +
                "id=" + id +
                ", name='" + name + '\'' +
                ", code='" + code + '\'' +
                ", active=" + active +
                ", deliveryTimeDays=" + deliveryTimeDays +
                ", deliveryCost=" + deliveryCost +
                '}';
    }
}
