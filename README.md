# Fridge Tracker — учёт содержимого холодильника

Монорепозиторий из двух частей:

- `backend/` — REST API: Java 17, Spring Boot 3.2, MySQL 8, JWT, Swagger.
- `frontend/` — веб-интерфейс: React 19, Vite, Redux Toolkit, React Router, TanStack Table.

Проект сделан по образцу школьного журнала оценок: та же архитектура, другая предметная область.

## Как соотносится с журналом оценок

| Было (журнал оценок) | Стало (холодильник) | Что это |
|---|---|---|
| `SchoolClass` (класс) | `Fridge` | Холодильник: Кухонный, Морозилка, Дачный |
| `Subject` (предмет) | `Category` | Категория: молочные, овощи, мясо… |
| `Student` (ученик) | `Product` | Продукт из справочника, лежит в холодильнике |
| `Grade` (оценка 1–5) | `StockItem` | Запись о закладке: количество, единица, срок годности |
| средний балл ученика | сводка по продукту | суммарное количество и ближайший срок |
| импорт оценок | импорт записей | CSV / XLSX |

Новое: у каждой записи считается `daysLeft` и `status` (`EXPIRED`, `EXPIRING_SOON` — осталось 3 дня или меньше, `FRESH`), есть эндпоинты `/api/items/expiring` и `/api/items/expired`, а таблица подсвечивает просроченное красным и скоро истекающее жёлтым.

## Запуск

### 1. Бэкенд + MySQL (Docker)

```bash
cd backend
cp .env.example .env        # задайте свои DB_PASSWORD и JWT_SECRET
docker compose up --build
```

API: http://localhost:8080, Swagger: http://localhost:8080/swagger-ui.html

### 2. Фронтенд

```bash
cd frontend
npm install
npm run dev
```

Откройте http://localhost:5173 (запросы `/api` проксируются на `localhost:8080`).

### Тестовые пользователи

| Логин | Пароль | Роль |
|---|---|---|
| `admin` | `admin123` | `ROLE_ADMIN` |
| `user` | `user123` | `ROLE_USER` |

При первом запуске создаются 3 холодильника, 5 категорий, 10 продуктов и 12 записей. Сроки годности считаются от сегодняшней даты, поэтому в демо всегда есть просроченные и скоро истекающие продукты.

## Права доступа

- Вход и регистрация (`/api/auth/*`) открыты. Регистрация создаёт только `ROLE_USER`.
- Все остальные эндпоинты требуют JWT-токен. Фронтенд получает его при входе и отправляет в заголовке `Authorization`.
- Создавать, менять и удалять холодильники, категории и продукты может только `ROLE_ADMIN`.
- Записи о содержимом (`/api/items`) может добавлять, менять и удалять любой вошедший пользователь.

## API (кратко)

| Метод | Путь | Описание |
|---|---|---|
| POST | `/api/auth/login`, `/api/auth/register` | вход / регистрация |
| GET | `/api/items` | всё содержимое |
| GET | `/api/items/expiring?days=3` | просрочено и скоро истекает |
| GET | `/api/items/expired` | только просроченное |
| GET | `/api/items/fridge/{id}`, `/category/{id}`, `/product/{id}` | фильтры |
| GET | `/api/items?fridgeId=1&categoryId=2` | холодильник + категория |
| GET | `/api/items?from=2027-01-01&to=2027-01-31` | по сроку годности за период |
| POST / PUT / DELETE | `/api/items`, `/api/items/{id}` | добавить / изменить / удалить |
| POST | `/api/items/import` | импорт CSV/XLSX, пример — `sample-import.csv` |
| GET | `/api/products`, `/search?q=`, `/{id}/summary` | продукты, поиск, сводка |
| CRUD | `/api/fridges`, `/api/categories` | справочники |

Формат импорта: `product_id,quantity,unit,expiry_date,comment`, единица — `PCS, KG, G, L, ML, PACK` или `шт, кг, г, л, мл, уп`, дата — `yyyy-MM-dd`.

## Структура

```
backend/src/main/java/com/fridge/tracker/
├── config/       SecurityConfig, DataInitializer, OpenApiConfig
├── controller/   REST-контроллеры
├── dto/          Request/Response DTO
├── entity/       JPA-сущности
├── exception/    GlobalExceptionHandler
├── repository/   Spring Data JPA
├── security/     JWT + UserDetailsService
└── service/      бизнес-логика + ImportService
frontend/src/
├── components/   Button, Field, Select, Spinner, ProtectedLayout, AuthGate…
├── pages/        Login, Register, ItemsPage, ProductsPage
├── store/        Redux: itemsSlice, productsSlice, selectors
├── api.js        запросы к бэкенду (с JWT)
└── auth.js       вход, регистрация, хранение токена
```

## Что стоит знать

- Конфигурация (пароль БД, JWT-секрет) читается из переменных окружения; значения по умолчанию в `application.yml` годятся только для разработки.
- `ddl-auto: update` удобен для учебного проекта, для продакшена лучше миграции (Flyway/Liquibase).
- Токен хранится в `localStorage`. Для учебного проекта это нормально, для продакшена лучше httpOnly-cookie.
