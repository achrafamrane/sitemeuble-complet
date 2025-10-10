package com.amrane.site_backend.entity;

public enum Region {
    NORD("Nord"),
    SUD("Sud"),
    EST("Est"),
    OUEST("Ouest");
    
    private final String displayName;
    
    Region(String displayName) {
        this.displayName = displayName;
    }
    
    public String getDisplayName() {
        return displayName;
    }
    
    @Override
    public String toString() {
        return displayName;
    }
}
