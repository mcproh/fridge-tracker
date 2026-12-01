package com.fridge.tracker.service;

import com.fridge.tracker.dto.FridgeDto;
import com.fridge.tracker.entity.Fridge;
import com.fridge.tracker.exception.ResourceNotFoundException;
import com.fridge.tracker.repository.FridgeRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class FridgeService {

    private final FridgeRepository fridgeRepository;

    @Transactional(readOnly = true)
    public List<FridgeDto> findAll() {
        return fridgeRepository.findAll().stream().map(this::toDto).toList();
    }

    @Transactional(readOnly = true)
    public FridgeDto findById(Long id) {
        return toDto(getOrThrow(id));
    }

    @Transactional(readOnly = true)
    public List<FridgeDto> findByLocation(String location) {
        return fridgeRepository.findByLocationContainingIgnoreCase(location).stream().map(this::toDto).toList();
    }

    @Transactional
    public FridgeDto create(FridgeDto dto) {
        checkNameFree(dto.getName(), null);
        Fridge entity = new Fridge();
        entity.setName(dto.getName());
        entity.setLocation(dto.getLocation());
        return toDto(fridgeRepository.save(entity));
    }

    @Transactional
    public FridgeDto update(Long id, FridgeDto dto) {
        Fridge entity = getOrThrow(id);
        checkNameFree(dto.getName(), id);
        entity.setName(dto.getName());
        entity.setLocation(dto.getLocation());
        return toDto(fridgeRepository.save(entity));
    }

    @Transactional
    public void delete(Long id) {
        fridgeRepository.delete(getOrThrow(id));
    }

    private void checkNameFree(String name, Long ownId) {
        fridgeRepository.findByNameIgnoreCase(name)
                .filter(f -> !f.getId().equals(ownId))
                .ifPresent(f -> { throw new IllegalArgumentException("Fridge already exists: " + name); });
    }

    private Fridge getOrThrow(Long id) {
        return fridgeRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Fridge", id));
    }

    private FridgeDto toDto(Fridge f) {
        FridgeDto dto = new FridgeDto();
        dto.setId(f.getId());
        dto.setName(f.getName());
        dto.setLocation(f.getLocation());
        dto.setProductCount(f.getProducts().size());
        return dto;
    }
}
