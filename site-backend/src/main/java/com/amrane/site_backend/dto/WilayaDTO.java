package com.amrane.site_backend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.util.List;

public class WilayaDTO {
    
    private Long id;
    
    @NotBlank(message = "Wilaya code is required")
    @Size(min = 2, max = 2, message = "Wilaya code must be exactly 2 characters")
    private String code;
    
    @NotBlank(message = "Wilaya name is required")
    private String name;
    
    private List<String> communes;
    
    @NotNull(message = "Region is required")
    private String region;
    
    // Constructors
    public WilayaDTO() {}
    
    public WilayaDTO(Long id, String code, String name, List<String> communes) {
        this.id = id;
        this.code = code;
        this.name = name;
        this.communes = communes;
    }
    
    public WilayaDTO(String code, String name, List<String> communes) {
        this.code = code;
        this.name = name;
        this.communes = communes;
    }
    
    public WilayaDTO(Long id, String code, String name, List<String> communes, String region) {
        this.id = id;
        this.code = code;
        this.name = name;
        this.communes = communes;
        this.region = region;
    }
    
    public WilayaDTO(String code, String name, List<String> communes, String region) {
        this.code = code;
        this.name = name;
        this.communes = communes;
        this.region = region;
    }
    
    // Getters and Setters
    public Long getId() {
        return id;
    }
    
    public void setId(Long id) {
        this.id = id;
    }
    
    public String getCode() {
        return code;
    }
    
    public void setCode(String code) {
        this.code = code;
    }
    
    public String getName() {
        return name;
    }
    
    public void setName(String name) {
        this.name = name;
    }
    
    public List<String> getCommunes() {
        return communes;
    }
    
    public void setCommunes(List<String> communes) {
        this.communes = communes;
    }
    
    public String getRegion() {
        return region;
    }
    
    public void setRegion(String region) {
        this.region = region;
    }
    
    @Override
    public String toString() {
        return "WilayaDTO{" +
                "id=" + id +
                ", code='" + code + '\'' +
                ", name='" + name + '\'' +
                ", communes=" + communes +
                ", region='" + region + '\'' +
                '}';
    }
}
