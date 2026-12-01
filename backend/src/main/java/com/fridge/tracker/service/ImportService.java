package com.fridge.tracker.service;

import com.fridge.tracker.dto.ImportResultDto;
import com.fridge.tracker.dto.StockItemCreateDto;
import com.fridge.tracker.entity.Unit;
import com.opencsv.CSVReader;
import lombok.RequiredArgsConstructor;
import org.apache.poi.ss.usermodel.*;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.InputStreamReader;
import java.nio.charset.StandardCharsets;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.List;

/**
 * Импорт записей о закладке из CSV или Excel.
 *
 * Формат файла (первая строка — заголовок, обязательна):
 *   product_id, quantity, unit, expiry_date (yyyy-MM-dd), comment (необязательно)
 *
 * Пример CSV:
 *   product_id,quantity,unit,expiry_date,comment
 *   1,2,L,2026-12-20,Открытая пачка
 *   3,500,г,2026-12-05,
 */
@Service
@RequiredArgsConstructor
public class ImportService {

    private static final DateTimeFormatter DATE_FMT = DateTimeFormatter.ofPattern("yyyy-MM-dd");

    private final StockItemService itemService;

    public ImportResultDto importItems(MultipartFile file) {
        String filename = file.getOriginalFilename() != null ? file.getOriginalFilename().toLowerCase() : "";
        if (filename.endsWith(".csv")) {
            return importCsv(file);
        } else if (filename.endsWith(".xlsx")) {
            return importExcel(file);
        } else {
            throw new IllegalArgumentException("Unsupported file type. Use .csv or .xlsx");
        }
    }

    // ─── CSV ────────────────────────────────────────────────────────────────

    private ImportResultDto importCsv(MultipartFile file) {
        ImportResultDto result = new ImportResultDto();
        try (CSVReader reader = new CSVReader(
                new InputStreamReader(file.getInputStream(), StandardCharsets.UTF_8))) {

            List<String[]> rows = reader.readAll();
            // пропускаем заголовок
            for (int i = 1; i < rows.size(); i++) {
                processRow(rows.get(i), i + 1, result);
            }
        } catch (Exception e) {
            result.getErrors().add("Failed to read CSV: " + e.getMessage());
        }
        return result;
    }

    // ─── Excel ──────────────────────────────────────────────────────────────

    private ImportResultDto importExcel(MultipartFile file) {
        ImportResultDto result = new ImportResultDto();
        try (Workbook workbook = new XSSFWorkbook(file.getInputStream())) {
            Sheet sheet = workbook.getSheetAt(0);
            boolean headerSkipped = false;
            for (Row row : sheet) {
                if (!headerSkipped) { headerSkipped = true; continue; }
                if (isRowEmpty(row)) continue;

                String[] values = new String[5];
                for (int c = 0; c < 5; c++) {
                    Cell cell = row.getCell(c);
                    values[c] = cell == null ? "" : getCellValue(cell);
                }
                processRow(values, row.getRowNum() + 1, result);
            }
        } catch (Exception e) {
            result.getErrors().add("Failed to read Excel: " + e.getMessage());
        }
        return result;
    }

    // ─── Общая логика строки ─────────────────────────────────────────────────

    private void processRow(String[] cols, int lineNum, ImportResultDto result) {
        try {
            if (cols.length < 4) {
                result.getErrors().add("Line " + lineNum + ": not enough columns (need 4+)");
                result.setSkipped(result.getSkipped() + 1);
                return;
            }

            StockItemCreateDto dto = new StockItemCreateDto();
            dto.setProductId(Long.parseLong(cols[0].trim()));
            dto.setQuantity(Integer.parseInt(cols[1].trim()));
            dto.setUnit(Unit.parse(cols[2]));
            dto.setExpiryDate(LocalDate.parse(cols[3].trim(), DATE_FMT));
            String comment = cols.length > 4 ? cols[4].trim() : "";
            dto.setComment(comment.isEmpty() ? null : comment);

            itemService.create(dto);
            result.setImported(result.getImported() + 1);

        } catch (Exception e) {
            result.getErrors().add("Line " + lineNum + ": " + e.getMessage());
            result.setSkipped(result.getSkipped() + 1);
        }
    }

    private String getCellValue(Cell cell) {
        return switch (cell.getCellType()) {
            case NUMERIC -> {
                // ячейка с датой Excel хранит число — превращаем обратно в yyyy-MM-dd
                if (DateUtil.isCellDateFormatted(cell)) {
                    yield cell.getLocalDateTimeCellValue().toLocalDate().toString();
                }
                double v = cell.getNumericCellValue();
                yield v == Math.floor(v) ? String.valueOf((long) v) : String.valueOf(v);
            }
            case BOOLEAN -> String.valueOf(cell.getBooleanCellValue());
            case FORMULA -> cell.getCellFormula();
            default      -> cell.getStringCellValue().trim();
        };
    }

    private boolean isRowEmpty(Row row) {
        if (row == null) return true;
        for (Cell cell : row) {
            if (cell.getCellType() != CellType.BLANK) return false;
        }
        return true;
    }
}
