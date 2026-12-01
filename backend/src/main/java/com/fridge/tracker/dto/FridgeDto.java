package com.fridge.tracker.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class FridgeDto {
    private Long id;
    @NotBlank private String name;
    private String location;
    private int productCount;
}
