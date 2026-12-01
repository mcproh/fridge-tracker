package com.fridge.tracker.service;

import com.fridge.tracker.dto.CategoryDto;
import com.fridge.tracker.entity.Category;
import com.fridge.tracker.exception.ResourceNotFoundException;
import com.fridge.tracker.repository.CategoryRepository;
import com.fridge.tracker.repository.ProductRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class CategoryService {

    private final CategoryRepository categoryRepository;
    private final ProductRepository productRepository;

    @Transactional(readOnly = true)
    public List<CategoryDto> findAll() {
        return categoryRepository.findAll().stream().map(this::toDto).toList();
    }

    @Transactional(readOnly = true)
    public CategoryDto findById(Long id) {
        return toDto(getOrThrow(id));
    }

    @Transactional
    public CategoryDto create(CategoryDto dto) {
        checkNameFree(dto.getName(), null);
        Category entity = new Category();
        entity.setName(dto.getName());
        entity.setDescription(dto.getDescription());
        return toDto(categoryRepository.save(entity));
    }

    @Transactional
    public CategoryDto update(Long id, CategoryDto dto) {
        Category entity = getOrThrow(id);
        checkNameFree(dto.getName(), id);
        entity.setName(dto.getName());
        entity.setDescription(dto.getDescription());
        return toDto(categoryRepository.save(entity));
    }

    @Transactional
    public void delete(Long id) {
        Category entity = getOrThrow(id);
        if (productRepository.existsByCategoryId(id)) {
            throw new IllegalArgumentException("Category is used by products and cannot be deleted");
        }
        categoryRepository.delete(entity);
    }

    private void checkNameFree(String name, Long ownId) {
        categoryRepository.findByNameIgnoreCase(name)
                .filter(c -> !c.getId().equals(ownId))
                .ifPresent(c -> { throw new IllegalArgumentException("Category already exists: " + name); });
    }

    private Category getOrThrow(Long id) {
        return categoryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Category", id));
    }

    private CategoryDto toDto(Category c) {
        CategoryDto dto = new CategoryDto();
        dto.setId(c.getId());
        dto.setName(c.getName());
        dto.setDescription(c.getDescription());
        return dto;
    }
}
