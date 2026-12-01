package com.fridge.tracker.repository;

import com.fridge.tracker.entity.StockItem;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.List;

public interface StockItemRepository extends JpaRepository<StockItem, Long> {

    List<StockItem> findByProductId(Long productId);

    List<StockItem> findByProductCategoryId(Long categoryId);

    List<StockItem> findByProductFridgeId(Long fridgeId);

    List<StockItem> findByProductFridgeIdAndProductCategoryId(Long fridgeId, Long categoryId);

    @Query("SELECT i FROM StockItem i WHERE i.expiryDate BETWEEN :from AND :to ORDER BY i.expiryDate")
    List<StockItem> findByExpiryRange(@Param("from") LocalDate from, @Param("to") LocalDate to);

    /** Всё, что истекает не позже указанной даты (включая уже просроченное) — самое срочное сверху. */
    List<StockItem> findByExpiryDateLessThanEqualOrderByExpiryDateAsc(LocalDate date);

    List<StockItem> findByExpiryDateLessThanOrderByExpiryDateAsc(LocalDate date);
}
