package com.amrane.site_backend.entity;

public enum Region {
    NORD("NORD"),
    SUD("SUD"),
    EST("EST"),
    OUEST("OUEST"),
    CENTRE("CENTRE");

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
