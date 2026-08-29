# files-clean — design

Дата: 2026-08-29  
Статус: approved / implemented

## Цель

CLI-утилита: рекурсивно переименовывает **только файлы** в каталоге из `.env`, убирая спецсимволы и приводя имя к нижнему регистру. Основа поведения — старый C# RemoveSpecial (`docs/old/RemoveSpecial`), стек и стиль конфигов — `docs/old/project`, логгер — `docs/old/logger.service.ts`.

## Решения (зафиксировано)

| Тема | Выбор |
|------|--------|
| Правила очистки | Как в C#: оставить ASCII + кириллицу (`\u0000–\u007F`, `\u0400–\u04FF`), остальное удалить; пробелы схлопнуть в один; trim + lowercase |
| Объект | Только файлы (каталоги не переименовывать) |
| Коллизии имён | Суффикс `_2`, `_3`, … перед расширением |
| Dry-run | Нет — сразу `rename` |
| Архитектура | Минимальный CLI без фреймворка |
| Логи | Winston: консоль + DailyRotateFile в фиксированный `./logs` (без `LOG_DIR` в env) |
| Путь | `TARGET_DIR` в `.env` |

## Toolchain

- Node.js `24.20.0`
- pnpm
- TypeScript (strict, по образцу `docs/old/project/tsconfig.json`)
- Biome (по образцу `docs/old/project/biome.json`)
- Запуск в dev: `tsx` (`pnpm start`)
- Сборка: `tsdown` → `dist/` (`pnpm build`); прод-запуск через `node dist/...`

### Зависимости

- runtime: `dotenv`, `zod`, `winston`, `winston-daily-rotate-file`
- dev: `@biomejs/biome`, `typescript`, `tsx`, `tsdown`, `@types/node` (под Node 24)

Новые библиотеки сверх этого — только по явной просьбе.

## Структура

```
AGENTS.md
package.json
pnpm-lock.yaml
tsconfig.json
tsdown.config.ts
biome.json
.env.example          # TARGET_DIR=
.gitignore
src/
  main.ts             # entry
  config.ts           # dotenv + zod → TARGET_DIR
  logger.ts           # адаптация docs/old/logger.service.ts
  sanitize.ts
  sanitize.test.ts
  rename.ts
  rename.test.ts
dist/                 # gitignore; результат pnpm build
logs/                 # gitignore; создаётся при запуске
```

## Алгоритм

1. Загрузить `.env`, провалидировать `TARGET_DIR` (непустая строка, каталог существует). Иначе — лог error, exit `1`.
2. Инициализировать logger (консоль + `./logs/files-clean-%DATE%.log`, ротация как в образце).
3. Рекурсивно получить список файлов под `TARGET_DIR`.
4. Для каждого файла:
   - `newName = sanitize(basename)`
   - если `newName === basename` → skip
   - если `join(dir, newName)` занят → `base_2.ext`, `base_3.ext`, … пока свободно
   - `fs.rename`; успех → info; ошибка → error, `failed++`, продолжить
5. Итог: `renamed` / `skipped` / `failed` в лог.

`sanitize(input)`:

1. Удалить символы вне `\u0000–\u007F` и `\u0400–\u04FF`
2. Заменить последовательности whitespace на один пробел
3. `trim()` + `toLowerCase()`

## Логирование

По образцу `docs/old/logger.service.ts`:

- transports: Console (colorize) + DailyRotateFile в `./logs`
- имя файла: `files-clean-%DATE%.log`
- `datePattern: YYYY-MM-DD`, `maxSize: 20m`, `maxFiles: 30d`, `zippedArchive: true`
- exceptionHandlers на оба транспорта, `exitOnError: false`
- без env `LOG_DIR` — путь всегда `path.join(process.cwd(), 'logs')` (или эквивалент относительно корня проекта)

## Ошибки

| Ситуация | Поведение |
|----------|-----------|
| Нет / пустой / несуществующий `TARGET_DIR` | error + exit 1 до обхода |
| Ошибка одного rename | error + failed++, остальные файлы обрабатываются |
| Uncaught exception | Winston exceptionHandlers |

## Тесты

`tsx --test`:

- **sanitize:** спецсимволы вырезаются; кириллица и ASCII сохраняются; пробелы схлопываются; регистр → lower; уже чистое имя без изменений
- **rename:** temp-dir — переименование; skip без изменений; коллизия даёт `_2`

## Скрипты package.json

- `start` — `tsx src/main.ts`
- `build` — `tsdown` (выход в `dist/`)
- `lint` / `format` — biome
- `typecheck` — `tsc --noEmit`
- `test` — `tsx --test`
- `check` — lint → typecheck → test → build

## Вне scope

- Переименование каталогов
- Dry-run / `--apply`
- Фреймворк (Inversify и т.п.)
- Публикация пакета в npm
- Настройка `LOG_DIR` через env

## Self-review

- Placeholders / TBD: нет
- Противоречий с решениями пользователя: нет (`LOG_DIR` исключён)
- Scope: одна CLI-утилита, один план реализации
- Коллизии: суффикс перед расширением — явно
