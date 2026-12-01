package com.fridge.tracker.controller;

import com.fridge.tracker.dto.FridgeDto;
import com.fridge.tracker.service.FridgeService;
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
@RequestMapping("/api/fridges")
@RequiredArgsConstructor
@Tag(name = "Холодильники", description = "Управление холодильниками (кухонный, морозилка, дачный)")
public class FridgeController {

    private final FridgeService fridgeService;

    @Operation(summary = "Получить все холодильники")
    @GetMapping
    public List<FridgeDto> findAll() {
        return fridgeService.findAll();
    }

    @Operation(summary = "Получить холодильник по ID")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Холодильник найден"),
        @ApiResponse(responseCode = "404", description = "Холодильник не существует")
    })
    @GetMapping("/{id}")
    public FridgeDto findById(@Parameter(description = "ID холодильника", example = "1") @PathVariable Long id) {
        return fridgeService.findById(id);
    }

    @Operation(summary = "Найти холодильники по месту", description = "Например, `?location=кухня`.")
    @GetMapping(params = "location")
    public List<FridgeDto> findByLocation(@RequestParam String location) {
        return fridgeService.findByLocation(location);
    }

    @Operation(summary = "Создать холодильник (только ADMIN)")
    @ApiResponses({
        @ApiResponse(responseCode = "201", description = "Создан"),
        @ApiResponse(responseCode = "400", description = "Невалидные данные или название занято"),
        @ApiResponse(responseCode = "403", description = "Требуется роль ROLE_ADMIN")
    })
    @PostMapping
    @PreAuthorize("hasAuthority('ROLE_ADMIN')")
    public ResponseEntity<FridgeDto> create(@Valid @RequestBody FridgeDto dto) {
        return ResponseEntity.status(HttpStatus.CREATED).body(fridgeService.create(dto));
    }

    @Operation(summary = "Обновить холодильник (только ADMIN)")
    @PutMapping("/{id}")
    @PreAuthorize("hasAuthority('ROLE_ADMIN')")
    public FridgeDto update(@PathVariable Long id, @Valid @RequestBody FridgeDto dto) {
        return fridgeService.update(id, dto);
    }

    @Operation(summary = "Удалить холодильник (только ADMIN)",
               description = "Вместе с холодильником удаляются его продукты и все записи о них.")
    @DeleteMapping("/{id}")
    @PreAuthorize("hasAuthority('ROLE_ADMIN')")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        fridgeService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
