package com.amrane.site_backend.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import org.hibernate.annotations.Fetch;
import org.hibernate.annotations.FetchMode;
import java.util.List;

@Entity
@Table(name = "wilayas")
public class Wilaya {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(name = "code", unique = true, nullable = false, length = 2)
    @NotBlank(message = "Wilaya code is required")
    @Size(min = 2, max = 2, message = "Wilaya code must be exactly 2 characters")
    private String code;
    
    @Column(name = "name", nullable = false)
    @NotBlank(message = "Wilaya name is required")
    private String name;
    
    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "wilaya_communes", joinColumns = @JoinColumn(name = "wilaya_id"))
    @Column(name = "commune_name")
    @Fetch(FetchMode.JOIN)
    private List<String> communes;
    
    // Constructors
    public Wilaya() {}
    
    public Wilaya(String code, String name, List<String> communes) {
        this.code = code;
        this.name = name;
        this.communes = communes;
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
    
    @Override
    public String toString() {
        return "Wilaya{" +
                "id=" + id +
                ", code='" + code + '\'' +
                ", name='" + name + '\'' +
                ", communes=" + communes +
                '}';
    }
}
