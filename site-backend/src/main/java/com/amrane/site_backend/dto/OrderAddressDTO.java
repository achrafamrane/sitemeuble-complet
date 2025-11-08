package com.amrane.site_backend.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class OrderAddressDTO {
    private String nom;
    private String prenom;
    private String email;
    private String telephone;
    private String wilaya;
    private String commune;
    private String adresse;
}
