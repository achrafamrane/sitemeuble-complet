# Database Migration Fix for Promotion Scope System

## Issue: 500 Internal Server Error

The 500 error is likely caused by database schema issues with the new promotion scope system.

### 🔍 **Root Cause:**
The Promotion entity now has a required `scope` field (`nullable = false`), but:
1. The database table might not have the `promotion_scope` column
2. Existing promotion records don't have the `scope` field set
3. The database schema needs to be updated

### 🛠️ **Solutions:**

#### **Option 1: Make Scope Field Optional (Quick Fix)**
```java
@Enumerated(EnumType.STRING)
@Column(name = "promotion_scope")
private PromotionScope scope; // Remove nullable = false
```

#### **Option 2: Database Migration (Recommended)**
1. Add the new column to the database
2. Set default values for existing records
3. Then make it required

#### **Option 3: Update DataInitializer (Temporary)**
Ensure all promotion records have the scope field set.

### 🔧 **Immediate Fix:**

Let me update the Promotion entity to make the scope field optional temporarily:
