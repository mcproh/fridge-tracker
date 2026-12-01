package com.fridge.tracker.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class ProductDto {
    private Long id;
    @NotBlank private String name;
    private String brand;
    @NotNull private Long categoryId;
    private String categoryName;
    @NotNull private Long fridgeId;
    private String fridgeName;
}
