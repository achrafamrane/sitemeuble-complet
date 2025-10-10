package com.amrane.site_backend.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

@Entity
@Table(name = "categories")
public class Category {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "name", nullable = false)
    @NotBlank(message = "Category name is required")
    private String name;

    @Column(name = "description", columnDefinition = "TEXT")
    private String description;

    @Column(name = "image")
    private String image;

    @Column(name = "icon")
    private String icon;

    @Column(name = "product_count")
    private Integer productCount = 0;

    @Column(name = "slug", unique = true, nullable = false)
    @NotBlank(message = "Category slug is required")
    @Size(min = 2, max = 100, message = "Slug must be between 2 and 100 characters")
    private String slug;

    @Column(name = "is_active", nullable = false)
    private Boolean active = true;

    // Constructors
    public Category() {}

    public Category(String name, String description, String image, String icon, Integer productCount, String slug) {
        this.name = name;
        this.description = description;
        this.image = image;
        this.icon = icon;
        this.productCount = productCount;
        this.slug = slug;
        this.active = true;
    }

    public Category(String name, String description, String image, String icon, Integer productCount, String slug, Boolean active) {
        this.name = name;
        this.description = description;
        this.image = image;
        this.icon = icon;
        this.productCount = productCount;
        this.slug = slug;
        this.active = active;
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

    public String getImage() {
        return image;
    }

    public void setImage(String image) {
        this.image = image;
    }

    public String getIcon() {
        return icon;
    }

    public void setIcon(String icon) {
        this.icon = icon;
    }

    public Integer getProductCount() {
        return productCount;
    }

    public void setProductCount(Integer productCount) {
        this.productCount = productCount;
    }

    public String getSlug() {
        return slug;
    }

    public void setSlug(String slug) {
        this.slug = slug;
    }

    public Boolean getActive() {
        return active;
    }

    public void setActive(Boolean active) {
        this.active = active;
    }

    @Override
    public String toString() {
        return "Category{" +
                "id=" + id +
                ", name='" + name + '\'' +
                ", description='" + description + '\'' +
                ", image='" + image + '\'' +
                ", icon='" + icon + '\'' +
                ", productCount=" + productCount +
                ", slug='" + slug + '\'' +
                ", active=" + active +
                '}';
    }
}