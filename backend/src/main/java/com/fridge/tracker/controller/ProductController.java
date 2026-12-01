package com.fridge.tracker.controller;

import com.fridge.tracker.dto.ProductDto;
import com.fridge.tracker.dto.ProductStockSummaryDto;
import com.fridge.tracker.service.ProductService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/products")
@RequiredArgsConstructor
@Tag(name = "Продукты", description = "Справочник продуктов, привязанных к холодильникам")
public class ProductController {

    private final ProductService productService;

    @Operation(summary = "Получить все продукты")
    @GetMapping
    public List<ProductDto> findAll() {
        return productService.findAll();
    }

    @Operation(summary = "Получить продукт по ID")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Продукт найден"),
        @ApiResponse(responseCode = "404", description = "Продукт не существует")
    })
    @GetMapping("/{id}")
    public ProductDto findById(@Parameter(description = "ID продукта", example = "1") @PathVariable Long id) {
        return productService.findById(id);
    }

    @Operation(summary = "Получить продукты холодильника")
    @GetMapping("/fridge/{fridgeId}")
    public List<ProductDto> findByFridge(@PathVariable Long fridgeId) {
        return productService.findByFridge(fridgeId);
    }

    @Operation(summary = "Поиск продуктов по названию или бренду",
               description = "Без учёта регистра. Например, `?q=молоко`.")
    @GetMapping("/search")
    public List<ProductDto> search(@Parameter(description = "Строка для поиска", example = "молоко")
                                   @RequestParam String q) {
        return productService.search(q);
    }

    @Operation(summary = "Сводка по продукту",
               description = "Сколько продукта лежит в сумме (по единицам измерения) и когда истекает ближайший срок.")
    @GetMapping("/{id}/summary")
    public ProductStockSummaryDto getSummary(@PathVariable Long id) {
        return productService.getSummary(id);
    }

    @Operation(summary = "Создать продукт (только ADMIN)")
    @ApiResponses({
        @ApiResponse(responseCode = "201", description = "Продукт создан"),
        @ApiResponse(responseCode = "403", description = "Требуется роль ROLE_ADMIN")
    })
    @PostMapping
    @PreAuthorize("hasAuthority('ROLE_ADMIN')")
    public ResponseEntity<ProductDto> create(@Valid @RequestBody ProductDto dto) {
        return ResponseEntity.status(HttpStatus.CREATED).body(productService.create(dto));
    }

    @Operation(summary = "Обновить продукт (только ADMIN)")
    @PutMapping("/{id}")
    @PreAuthorize("hasAuthority('ROLE_ADMIN')")
    public ProductDto update(@PathVariable Long id, @Valid @RequestBody ProductDto dto) {
        return productService.update(id, dto);
    }

    @Operation(summary = "Удалить продукт (только ADMIN)", description = "Удаляет продукт и все его записи.")
    @DeleteMapping("/{id}")
    @PreAuthorize("hasAuthority('ROLE_ADMIN')")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        productService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
