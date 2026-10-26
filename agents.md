# Repository Guidelines

Перед изменениями в репозитории читай этот файл и актуальный дизайн:

- [`docs/superpowers/specs/2026-08-29-files-clean-design.md`](docs/superpowers/specs/2026-08-29-files-clean-design.md) — требования и поведение CLI.

Референсы (не код продакшена): `docs/old/RemoveSpecial`, `docs/old/project`, `docs/old/logger.service.ts`.

## Назначение

CLI `files-clean`: рекурсивно переименовывает **только файлы** в каталоге `TARGET_DIR` из `.env` — убирает символы вне ASCII/кириллицы, схлопывает пробелы, приводит имя к нижнему регистру. При коллизии имён добавляет суффикс `_2`, `_3`, … перед расширением. Каталоги не переименовывает. Dry-run нет.

## Toolchain

- Node.js `22.23.4` or newer, pnpm, TypeScript (strict), Biome
- Dev-запуск: `tsx` (`pnpm start`)
- Сборка: `tsdown` → `dist/` (`pnpm build`); runtime-зависимости бандлятся в `main.mjs`
- Тесты: `tsx --test`
- Логи: Winston (консоль + DailyRotateFile в `./logs`), без `LOG_DIR` в env

### Команды

| Script | Назначение |
|--------|------------|
| `pnpm start` | Запуск через tsx |
| `pnpm build` | Сборка в `dist/` |
| `pnpm reset-data` | Очистить `data/` и скопировать из `d:\Prog\copyNames\out` |
| `pnpm lint` / `pnpm format` | Biome check / write |
| `pnpm typecheck` | `tsc --noEmit` |
| `pnpm test` | Unit-тесты |
| `pnpm check` | lint → typecheck → test → build |

### Зависимости

Разрешены: `dotenv`, `zod`, `winston`, `winston-daily-rotate-file` (+ dev: biome, typescript, tsx, tsdown, `@types/node`, `rimraf`, `cpy`).  
Не добавляй и не устанавливай новые библиотеки без явной просьбы пользователя. Фреймворков (Inversify и т.п.) нет.

## Структура

```
src/main.ts       # entry
src/config.ts     # dotenv + zod → TARGET_DIR
src/logger.ts     # Winston
src/sanitize.ts   # правила очистки имени
src/rename.ts     # обход и rename
*.test.ts         # рядом с модулем
```

Конфиг: `TARGET_DIR` в `.env` (см. `.env.example`). Секреты и реальные пути в git не коммитить.

## Code Style

- Стрелочные функции вместо `function` declarations / expressions.
- Деструктуризацию параметров делай в теле функции, не в списке параметров.
- Предпочитай `async`/`await`, а не цепочки `.then`.
- Типы и интерфейсы — в соответствующем `*.types.ts`, если модуль разрастается; для маленьких модулей допустимы типы в том же файле.
- Константы — в `*.constants.ts`; хелперы — в `*.util.ts` (когда есть смысл выделять).
- Короткие понятные имена функций.
- Имена переменных — преимущественно многобуквенные и говорящие; однобуквенные (`i`, `j` и т.п.) — только в крайнем случае (например, счётчики циклов).
- Не выноси однострочные хелперы только ради логирования — логируй inline.
- Перед кастомным кодом проверь, есть ли нужное в уже подключённых зависимостях.

## Поведение и безопасность

- Меняй только имена файлов внутри `TARGET_DIR`; не трогай содержимое файлов и структуру каталогов.
- Ошибка одного `rename` не должна останавливать весь прогон; итог — счётчики renamed / skipped / failed.
- Не коммить `.env`, ключи, дампы, `logs/`, `dist/`, `node_modules/`.
- Коммит и push — только по явной просьбе пользователя.

## Тестирование

Перед заявлением «готово» прогони релевантные проверки (`pnpm test`, при необходимости `pnpm check`). Покрывай `sanitize` и сценарии rename (в т.ч. коллизии) на временной директории.
