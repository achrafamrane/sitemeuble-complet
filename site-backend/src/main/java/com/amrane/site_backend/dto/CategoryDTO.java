package com.amrane.site_backend.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

@Schema(description = "Category Data Transfer Object")
public class CategoryDTO {

    @Schema(description = "Unique identifier of the category", example = "1")
    private Long id;

    @Schema(description = "Name of the category", example = "Living Room Furniture", required = true)
    @NotBlank(message = "Category name is required")
    private String name;

    @Schema(description = "Detailed description of the category", example = "High-quality furniture for your living room")
    private String description;

    @Schema(description = "URL to the category's image", example = "https://example.com/images/living-room.jpg")
    private String image;

    @Schema(description = "URL to the category's icon", example = "https://example.com/icons/living-room.png")
    private String icon;

    @Schema(description = "Number of products in this category", example = "42")
    private Integer productCount = 0;

    @Schema(description = "URL-friendly version of the category name", example = "living-room-furniture", required = true)
    @NotBlank(message = "Category slug is required")
    @Size(min = 2, max = 100, message = "Slug must be between 2 and 100 characters")
    private String slug;

    @Schema(description = "Whether the category is active or not", example = "true")
    private Boolean active = true;

    // Constructors
    public CategoryDTO() {}

    public CategoryDTO(Long id, String name, String description, String image, String icon, Integer productCount, String slug) {
        this.id = id;
        this.name = name;
        this.description = description;
        this.image = image;
        this.icon = icon;
        this.productCount = productCount;
        this.slug = slug;
        this.active = true;
    }

    public CategoryDTO(Long id, String name, String description, String image, String icon, Integer productCount, String slug, Boolean active) {
        this.id = id;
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
        return "CategoryDTO{" +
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