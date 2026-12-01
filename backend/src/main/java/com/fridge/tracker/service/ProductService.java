package com.fridge.tracker.service;

import com.fridge.tracker.dto.ProductDto;
import com.fridge.tracker.dto.ProductStockSummaryDto;
import com.fridge.tracker.entity.Category;
import com.fridge.tracker.entity.Fridge;
import com.fridge.tracker.entity.Product;
import com.fridge.tracker.entity.StockItem;
import com.fridge.tracker.exception.ResourceNotFoundException;
import com.fridge.tracker.repository.CategoryRepository;
import com.fridge.tracker.repository.FridgeRepository;
import com.fridge.tracker.repository.ProductRepository;
import com.fridge.tracker.repository.StockItemRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class ProductService {

    private final ProductRepository productRepository;
    private final FridgeRepository fridgeRepository;
    private final CategoryRepository categoryRepository;
    private final StockItemRepository stockItemRepository;

    @Transactional(readOnly = true)
    public List<ProductDto> findAll() {
        return productRepository.findAll().stream().map(this::toDto).toList();
    }

    @Transactional(readOnly = true)
    public ProductDto findById(Long id) {
        return toDto(getOrThrow(id));
    }

    @Transactional(readOnly = true)
    public List<ProductDto> findByFridge(Long fridgeId) {
        return productRepository.findByFridgeId(fridgeId).stream().map(this::toDto).toList();
    }

    @Transactional(readOnly = true)
    public List<ProductDto> search(String query) {
        return productRepository
                .findByNameContainingIgnoreCaseOrBrandContainingIgnoreCase(query, query)
                .stream().map(this::toDto).toList();
    }

    /** Сколько продукта лежит в сумме (по единицам измерения) и когда истекает ближайший срок. */
    @Transactional(readOnly = true)
    public ProductStockSummaryDto getSummary(Long productId) {
        Product product = getOrThrow(productId);
        List<StockItem> items = stockItemRepository.findByProductId(productId);

        Map<String, Integer> totals = new LinkedHashMap<>();
        LocalDate nearest = null;
        for (StockItem item : items) {
            totals.merge(item.getUnit().name(), item.getQuantity(), Integer::sum);
            if (nearest == null || item.getExpiryDate().isBefore(nearest)) {
                nearest = item.getExpiryDate();
            }
        }
        return new ProductStockSummaryDto(productId, product.getName(), items.size(), totals, nearest);
    }

    @Transactional
    public ProductDto create(ProductDto dto) {
        Product entity = new Product();
        fillEntity(entity, dto);
        return toDto(productRepository.save(entity));
    }

    @Transactional
    public ProductDto update(Long id, ProductDto dto) {
        Product entity = getOrThrow(id);
        fillEntity(entity, dto);
        return toDto(productRepository.save(entity));
    }

    @Transactional
    public void delete(Long id) {
        productRepository.delete(getOrThrow(id));
    }

    private void fillEntity(Product entity, ProductDto dto) {
        entity.setName(dto.getName());
        entity.setBrand(dto.getBrand());
        Category category = categoryRepository.findById(dto.getCategoryId())
                .orElseThrow(() -> new ResourceNotFoundException("Category", dto.getCategoryId()));
        Fridge fridge = fridgeRepository.findById(dto.getFridgeId())
                .orElseThrow(() -> new ResourceNotFoundException("Fridge", dto.getFridgeId()));
        entity.setCategory(category);
        entity.setFridge(fridge);
    }

    private Product getOrThrow(Long id) {
        return productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product", id));
    }

    public ProductDto toDto(Product p) {
        ProductDto dto = new ProductDto();
        dto.setId(p.getId());
        dto.setName(p.getName());
        dto.setBrand(p.getBrand());
        dto.setCategoryId(p.getCategory().getId());
        dto.setCategoryName(p.getCategory().getName());
        dto.setFridgeId(p.getFridge().getId());
        dto.setFridgeName(p.getFridge().getName());
        return dto;
    }
}
