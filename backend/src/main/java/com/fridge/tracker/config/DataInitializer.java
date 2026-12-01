package com.fridge.tracker.config;

import com.fridge.tracker.entity.*;
import com.fridge.tracker.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;

/**
 * Наполняет базу начальными данными при первом запуске.
 *
 * Пользователи:
 *   admin / admin123 — ROLE_ADMIN
 *   user  / user123  — ROLE_USER
 *
 * Сроки годности считаются от сегодняшней даты, поэтому в демо всегда есть
 * просроченные, скоро истекающие и свежие продукты.
 * Повторный запуск безопасен — данные создаются только если их ещё нет.
 */
@Slf4j
@Component
@RequiredArgsConstructor
public class DataInitializer implements CommandLineRunner {

    private final UserRepository      userRepository;
    private final FridgeRepository    fridgeRepository;
    private final CategoryRepository  categoryRepository;
    private final ProductRepository   productRepository;
    private final StockItemRepository itemRepository;
    private final PasswordEncoder     passwordEncoder;

    @Override
    @Transactional
    public void run(String... args) {
        createUserIfAbsent("admin", "admin123", "System", "Admin", Role.ROLE_ADMIN);
        User user = createUserIfAbsent("user", "user123", "Иван", "Петров", Role.ROLE_USER);

        if (fridgeRepository.count() > 0) {
            log.info("Database already seeded, skipping test data.");
            return;
        }

        // ── Холодильники ──────────────────────────────────────────────────────
        Fridge kitchen = saveFridge("Кухонный", "Кухня");
        Fridge freezer = saveFridge("Морозилка", "Кухня");
        Fridge dacha   = saveFridge("Дачный", "Дача");

        // ── Категории ─────────────────────────────────────────────────────────
        Category dairy  = saveCategory("Молочные продукты", "Молоко, сыр, йогурты");
        Category veg    = saveCategory("Овощи и фрукты", "Свежие овощи, зелень, фрукты");
        Category meat   = saveCategory("Мясо и рыба", "Мясо, птица, рыба, колбасы");
        Category drinks = saveCategory("Напитки", "Соки, газировка, вода");
        Category sauces = saveCategory("Соусы и заготовки", "Кетчуп, майонез, консервы");

        // ── Продукты ──────────────────────────────────────────────────────────
        Product milk    = saveProduct("Молоко 3,2%", "Простоквашино", dairy, kitchen);
        Product cheese  = saveProduct("Сыр Гауда", "Valio", dairy, kitchen);
        Product yogurt  = saveProduct("Йогурт натуральный", "Danone", dairy, kitchen);
        Product cucumb  = saveProduct("Огурцы", null, veg, kitchen);
        Product greens  = saveProduct("Зелень (укроп, петрушка)", null, veg, kitchen);
        Product chicken = saveProduct("Куриное филе", "Мираторг", meat, freezer);
        Product fish    = saveProduct("Сёмга стейк", null, meat, freezer);
        Product berries = saveProduct("Ягоды замороженные", "Frutty", veg, freezer);
        Product juice   = saveProduct("Яблочный сок", "J7", drinks, dacha);
        Product ketchup = saveProduct("Кетчуп", "Heinz", sauces, dacha);

        // ── Записи о закладке (срок = сегодня + N дней) ──────────────────────
        saveItem(milk,    user, 2,   Unit.L,    -2,  "Открытая пачка");
        saveItem(milk,    user, 1,   Unit.L,    6,   null);
        saveItem(cheese,  user, 300, Unit.G,    14,  null);
        saveItem(yogurt,  user, 4,   Unit.PCS,  1,   "Взять на завтрак");
        saveItem(yogurt,  user, 2,   Unit.PCS,  9,   null);
        saveItem(cucumb,  user, 5,   Unit.PCS,  3,   null);
        saveItem(greens,  user, 1,   Unit.PACK, -1,  "Уже вялая");
        saveItem(chicken, user, 2,   Unit.KG,   90,  "Заморожено в пакетах");
        saveItem(fish,    user, 4,   Unit.PCS,  45,  null);
        saveItem(berries, user, 1,   Unit.KG,   120, null);
        saveItem(juice,   user, 3,   Unit.L,    30,  null);
        saveItem(ketchup, user, 1,   Unit.PCS,  60,  "Открыт месяц назад");

        log.info("Test data seeded: 3 fridges, 5 categories, 10 products, 12 stock items.");
    }

    // ── Вспомогательные методы ────────────────────────────────────────────────

    private User createUserIfAbsent(String username, String password,
                                    String firstName, String lastName, Role role) {
        return userRepository.findByUsername(username).orElseGet(() -> {
            User u = User.builder()
                    .username(username)
                    .password(passwordEncoder.encode(password))
                    .firstName(firstName)
                    .lastName(lastName)
                    .role(role)
                    .build();
            userRepository.save(u);
            log.info("User created: {} ({})", username, role);
            return u;
        });
    }

    private Fridge saveFridge(String name, String location) {
        return fridgeRepository.save(Fridge.builder().name(name).location(location).build());
    }

    private Category saveCategory(String name, String description) {
        return categoryRepository.save(Category.builder().name(name).description(description).build());
    }

    private Product saveProduct(String name, String brand, Category category, Fridge fridge) {
        return productRepository.save(Product.builder()
                .name(name).brand(brand).category(category).fridge(fridge).build());
    }

    private void saveItem(Product product, User user, int quantity, Unit unit,
                          int daysUntilExpiry, String comment) {
        itemRepository.save(StockItem.builder()
                .product(product)
                .addedBy(user)
                .quantity(quantity)
                .unit(unit)
                .expiryDate(LocalDate.now().plusDays(daysUntilExpiry))
                .comment(comment)
                .build());
    }
}
