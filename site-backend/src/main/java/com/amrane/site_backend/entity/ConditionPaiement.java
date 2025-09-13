package com.amrane.site_backend.entity;

/**
 * Enumération pour les conditions de paiement des produits
 */
public enum ConditionPaiement {
    APRES_LIVRAISON("Paiement après livraison"),
    SUR_COMMANDE("Paiement sur commande"),
    AVANT_LIVRAISON("Paiement avant livraison");
    
    private final String displayName;
    
    ConditionPaiement(String displayName) {
        this.displayName = displayName;
    }
    
    public String getDisplayName() {
        return displayName;
    }
}
