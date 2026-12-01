package com.fridge.tracker.repository;

import com.fridge.tracker.entity.Product;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ProductRepository extends JpaRepository<Product, Long> {

    List<Product> findByFridgeId(Long fridgeId);

    List<Product> findByNameContainingIgnoreCaseOrBrandContainingIgnoreCase(String name, String brand);

    boolean existsByCategoryId(Long categoryId);
}
