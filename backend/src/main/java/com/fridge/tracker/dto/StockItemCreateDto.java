package com.fridge.tracker.dto;

import com.fridge.tracker.entity.Unit;
import jakarta.validation.constraints.*;
import lombok.Data;

import java.time.LocalDate;

@Data
public class StockItemCreateDto {
    @NotNull private Long productId;
    @NotNull @Min(1) @Max(1000) private Integer quantity;
    @NotNull private Unit unit;
    @NotNull private LocalDate expiryDate;
    private String comment;
}
