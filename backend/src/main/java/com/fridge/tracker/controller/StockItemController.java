package com.fridge.tracker.controller;

import com.fridge.tracker.dto.ImportResultDto;
import com.fridge.tracker.dto.StockItemCreateDto;
import com.fridge.tracker.dto.StockItemDto;
import com.fridge.tracker.service.ImportService;
import com.fridge.tracker.service.StockItemService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/items")
@RequiredArgsConstructor
@Tag(name = "Содержимое холодильника", description = "Записи о закладке: что, сколько и до какого числа годно")
public class StockItemController {

    private final StockItemService itemService;
    private final ImportService importService;

    @Operation(summary = "Получить всё содержимое")
    @GetMapping
    public List<StockItemDto> findAll() {
        return itemService.findAll();
    }

    @Operation(summary = "Получить запись по ID")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Запись найдена"),
        @ApiResponse(responseCode = "404", description = "Запись не существует")
    })
    @GetMapping("/{id}")
    public StockItemDto findById(@Parameter(description = "ID записи", example = "1") @PathVariable Long id) {
        return itemService.findById(id);
    }

    @Operation(summary = "Записи по продукту")
    @GetMapping("/product/{productId}")
    public List<StockItemDto> findByProduct(@PathVariable Long productId) {
        return itemService.findByProduct(productId);
    }

    @Operation(summary = "Записи по категории")
    @GetMapping("/category/{categoryId}")
    public List<StockItemDto> findByCategory(@PathVariable Long categoryId) {
        return itemService.findByCategory(categoryId);
    }

    @Operation(summary = "Содержимое холодильника")
    @GetMapping("/fridge/{fridgeId}")
    public List<StockItemDto> findByFridge(@PathVariable Long fridgeId) {
        return itemService.findByFridge(fridgeId);
    }

    @Operation(summary = "Записи по холодильнику и категории", description = "Например, `?fridgeId=1&categoryId=2`.")
    @GetMapping(params = {"fridgeId", "categoryId"})
    public List<StockItemDto> findByFridgeAndCategory(@RequestParam Long fridgeId, @RequestParam Long categoryId) {
        return itemService.findByFridgeAndCategory(fridgeId, categoryId);
    }

    @Operation(summary = "Записи по сроку годности за период",
               description = "Даты в формате `YYYY-MM-DD`, например `?from=2026-12-01&to=2026-12-31`.")
    @GetMapping(params = {"from", "to"})
    public List<StockItemDto> findByExpiryRange(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to) {
        return itemService.findByExpiryRange(from, to);
    }

    @Operation(summary = "Скоро истекает",
               description = "Просроченное и то, что истекает в ближайшие N дней (по умолчанию 3). Самое срочное — сверху.")
    @GetMapping("/expiring")
    public List<StockItemDto> findExpiring(@RequestParam(defaultValue = "3") int days) {
        return itemService.findExpiring(days);
    }

    @Operation(summary = "Просрочено", description = "Записи, у которых срок годности уже прошёл.")
    @GetMapping("/expired")
    public List<StockItemDto> findExpired() {
        return itemService.findExpired();
    }

    @Operation(summary = "Добавить запись",
               description = "Количество от 1 до 1000, единица: PCS, KG, G, L, ML, PACK. Дата — `YYYY-MM-DD`.")
    @ApiResponses({
        @ApiResponse(responseCode = "201", description = "Запись создана"),
        @ApiResponse(responseCode = "400", description = "Невалидные данные"),
        @ApiResponse(responseCode = "404", description = "Продукт не найден")
    })
    @PostMapping
    public ResponseEntity<StockItemDto> create(@Valid @RequestBody StockItemCreateDto dto) {
        return ResponseEntity.status(HttpStatus.CREATED).body(itemService.create(dto));
    }

    @Operation(summary = "Изменить запись")
    @PutMapping("/{id}")
    public StockItemDto update(@PathVariable Long id, @Valid @RequestBody StockItemCreateDto dto) {
        return itemService.update(id, dto);
    }

    @Operation(summary = "Удалить запись", description = "Например, когда продукт съели или выбросили.")
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        itemService.delete(id);
        return ResponseEntity.noContent().build();
    }

    @Operation(
        summary = "Импортировать записи из CSV или Excel",
        description = "Загружает `.csv` или `.xlsx` и массово добавляет записи.\n\n" +
                      "**Формат** (первая строка — заголовок):\n" +
                      "```\nproduct_id,quantity,unit,expiry_date,comment\n1,2,L,2026-12-20,Открытая пачка\n```\n\n" +
                      "Единица: PCS, KG, G, L, ML, PACK или шт, кг, г, л, мл, уп."
    )
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Все записи импортированы"),
        @ApiResponse(responseCode = "207", description = "Часть записей пропущена — см. поле `errors`"),
        @ApiResponse(responseCode = "400", description = "Неподдерживаемый формат файла")
    })
    @PostMapping(value = "/import", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ImportResultDto> importItems(
            @Parameter(description = "Файл CSV или XLSX", content = @Content(mediaType = MediaType.MULTIPART_FORM_DATA_VALUE))
            @RequestParam("file") MultipartFile file) {
        ImportResultDto result = importService.importItems(file);
        HttpStatus status = result.getErrors().isEmpty() ? HttpStatus.OK : HttpStatus.MULTI_STATUS;
        return ResponseEntity.status(status).body(result);
    }
}
