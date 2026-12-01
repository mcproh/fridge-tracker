package com.fridge.tracker.service;

import com.fridge.tracker.dto.StockItemCreateDto;
import com.fridge.tracker.dto.StockItemDto;
import com.fridge.tracker.entity.Product;
import com.fridge.tracker.entity.StockItem;
import com.fridge.tracker.entity.User;
import com.fridge.tracker.exception.ResourceNotFoundException;
import com.fridge.tracker.repository.ProductRepository;
import com.fridge.tracker.repository.StockItemRepository;
import com.fridge.tracker.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.List;

@Service
@RequiredArgsConstructor
public class StockItemService {

    /** Сколько дней до конца срока считаем "скоро истекает". */
    public static final int EXPIRING_SOON_DAYS = 3;

    private final StockItemRepository itemRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;

    @Transactional(readOnly = true)
    public List<StockItemDto> findAll() {
        return itemRepository.findAll().stream().map(this::toDto).toList();
    }

    @Transactional(readOnly = true)
    public StockItemDto findById(Long id) {
        return toDto(getOrThrow(id));
    }

    @Transactional(readOnly = true)
    public List<StockItemDto> findByProduct(Long productId) {
        return itemRepository.findByProductId(productId).stream().map(this::toDto).toList();
    }

    @Transactional(readOnly = true)
    public List<StockItemDto> findByCategory(Long categoryId) {
        return itemRepository.findByProductCategoryId(categoryId).stream().map(this::toDto).toList();
    }

    @Transactional(readOnly = true)
    public List<StockItemDto> findByFridge(Long fridgeId) {
        return itemRepository.findByProductFridgeId(fridgeId).stream().map(this::toDto).toList();
    }

    @Transactional(readOnly = true)
    public List<StockItemDto> findByFridgeAndCategory(Long fridgeId, Long categoryId) {
        return itemRepository.findByProductFridgeIdAndProductCategoryId(fridgeId, categoryId)
                .stream().map(this::toDto).toList();
    }

    @Transactional(readOnly = true)
    public List<StockItemDto> findByExpiryRange(LocalDate from, LocalDate to) {
        return itemRepository.findByExpiryRange(from, to).stream().map(this::toDto).toList();
    }

    /** Просроченное и то, что истекает в ближайшие {@code days} дней. */
    @Transactional(readOnly = true)
    public List<StockItemDto> findExpiring(int days) {
        return itemRepository.findByExpiryDateLessThanEqualOrderByExpiryDateAsc(LocalDate.now().plusDays(days))
                .stream().map(this::toDto).toList();
    }

    @Transactional(readOnly = true)
    public List<StockItemDto> findExpired() {
        return itemRepository.findByExpiryDateLessThanOrderByExpiryDateAsc(LocalDate.now())
                .stream().map(this::toDto).toList();
    }

    @Transactional
    public StockItemDto create(StockItemCreateDto dto) {
        StockItem item = new StockItem();
        item.setAddedBy(getCurrentUser());
        fillEntity(item, dto);
        return toDto(itemRepository.save(item));
    }

    @Transactional
    public StockItemDto update(Long id, StockItemCreateDto dto) {
        StockItem item = getOrThrow(id);
        fillEntity(item, dto);
        return toDto(itemRepository.save(item));
    }

    @Transactional
    public void delete(Long id) {
        itemRepository.delete(getOrThrow(id));
    }

    private void fillEntity(StockItem item, StockItemCreateDto dto) {
        Product product = productRepository.findById(dto.getProductId())
                .orElseThrow(() -> new ResourceNotFoundException("Product", dto.getProductId()));
        item.setProduct(product);
        item.setQuantity(dto.getQuantity());
        item.setUnit(dto.getUnit());
        item.setExpiryDate(dto.getExpiryDate());
        item.setComment(dto.getComment());
    }

    private StockItem getOrThrow(Long id) {
        return itemRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("StockItem", id));
    }

    private User getCurrentUser() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !auth.isAuthenticated() || auth.getName() == null) {
            throw new IllegalStateException("No authenticated user");
        }
        return userRepository.findByUsername(auth.getName())
                .orElseThrow(() -> new ResourceNotFoundException("Current user not found in DB: " + auth.getName()));
    }

    public StockItemDto toDto(StockItem i) {
        long daysLeft = ChronoUnit.DAYS.between(LocalDate.now(), i.getExpiryDate());
        Product p = i.getProduct();

        StockItemDto dto = new StockItemDto();
        dto.setId(i.getId());
        dto.setProductId(p.getId());
        dto.setProductName(p.getName());
        dto.setCategoryName(p.getCategory().getName());
        dto.setFridgeId(p.getFridge().getId());
        dto.setFridgeName(p.getFridge().getName());
        dto.setAddedById(i.getAddedBy().getId());
        dto.setAddedByFullName(i.getAddedBy().getFirstName() + " " + i.getAddedBy().getLastName());
        dto.setQuantity(i.getQuantity());
        dto.setUnit(i.getUnit());
        dto.setExpiryDate(i.getExpiryDate());
        dto.setDaysLeft(daysLeft);
        dto.setStatus(daysLeft < 0 ? "EXPIRED" : daysLeft <= EXPIRING_SOON_DAYS ? "EXPIRING_SOON" : "FRESH");
        dto.setComment(i.getComment());
        return dto;
    }
}
