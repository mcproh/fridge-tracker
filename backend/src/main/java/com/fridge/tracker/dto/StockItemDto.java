package com.fridge.tracker.dto;

import com.fridge.tracker.entity.Unit;
import lombok.Data;

import java.time.LocalDate;

@Data
public class StockItemDto {
    private Long id;
    private Long productId;
    private String productName;
    private String categoryName;
    private Long fridgeId;
    private String fridgeName;
    private Long addedById;
    private String addedByFullName;
    private Integer quantity;
    private Unit unit;
    private LocalDate expiryDate;
    /** Дней до конца срока годности; отрицательное число — уже просрочено */
    private long daysLeft;
    /** EXPIRED, EXPIRING_SOON (осталось 3 дня или меньше) или FRESH */
    private String status;
    private String comment;
}
