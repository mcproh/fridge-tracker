package com.fridge.tracker.controller;

import com.fridge.tracker.dto.AuthRequest;
import com.fridge.tracker.dto.AuthResponse;
import com.fridge.tracker.dto.RegisterRequest;
import com.fridge.tracker.service.AuthService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
@Tag(name = "Авторизация", description = "Вход в систему и регистрация")
public class AuthController {

    private final AuthService authService;

    @Operation(
        summary = "Войти в систему",
        description = "Принимает логин и пароль, возвращает JWT-токен. " +
                      "Скопируйте значение поля `token` и вставьте его в кнопку **Authorize** (вверху справа)."
    )
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Успешный вход, токен в ответе"),
        @ApiResponse(responseCode = "401", description = "Неверный логин или пароль")
    })
    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(@Valid @RequestBody AuthRequest request) {
        return ResponseEntity.ok(authService.login(request));
    }

    @Operation(
        summary = "Зарегистрироваться",
        description = "Создаёт учётную запись с ролью ROLE_USER и сразу возвращает JWT-токен."
    )
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Пользователь создан, возвращает его токен"),
        @ApiResponse(responseCode = "400", description = "Логин уже занят или данные невалидны")
    })
    @PostMapping("/register")
    public ResponseEntity<AuthResponse> register(@Valid @RequestBody RegisterRequest request) {
        return ResponseEntity.ok(authService.register(request));
    }
}
