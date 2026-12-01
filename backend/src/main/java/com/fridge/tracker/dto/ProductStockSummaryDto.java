package com.fridge.tracker.dto;

import lombok.AllArgsConstructor;
import lombok.Data;

import java.time.LocalDate;
import java.util.Map;

@Data
@AllArgsConstructor
public class ProductStockSummaryDto {
    private Long productId;
    private String productName;
    /** Сколько записей о закладке есть у продукта */
    private int entries;
    /** Суммарное количество по каждой единице измерения: {"PCS": 6, "L": 2} */
    private Map<String, Integer> totalPerUnit;
    /** Ближайший срок годности среди записей (null, если записей нет) */
    private LocalDate nearestExpiry;
}
