package com.amrane.site_backend.repository;

import com.amrane.site_backend.entity.PackProduct;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface PackProductRepository extends JpaRepository<PackProduct, Long> {
    
    List<PackProduct> findByPackId(Long packId);
    
    List<PackProduct> findByProductId(Long productId);
    
    @Query("SELECT pp FROM PackProduct pp WHERE pp.pack.id = :packId")
    List<PackProduct> findByPackIdWithProduct(@Param("packId") Long packId);
    
    @Query("SELECT pp FROM PackProduct pp WHERE pp.product.id = :productId")
    List<PackProduct> findByProductIdWithPack(@Param("productId") Long productId);
}
