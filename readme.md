# files-clean

CLI-утилита: рекурсивно переименовывает **файлы** в каталоге из `.env` — убирает символы вне ASCII и кириллицы, схлопывает пробелы, приводит имя к нижнему регистру.

Каталоги не трогает. Dry-run нет: переименование выполняется сразу. При совпадении имён добавляется суффикс `_2`, `_3`, … перед расширением.

## Требования

- Node.js `22.23.4` or newer
- pnpm `10.34.5` (через Corepack)

## Установка

```bash
corepack enable
pnpm install
cp .env.example .env
```

В `.env` укажи каталог:

```env
TARGET_DIR=D:/path/to/files
```

## Запуск

```bash
pnpm start
```

Сборка и запуск из `dist/` (зависимости уже внутри `main.mjs`, `node_modules` не нужны):

```bash
pnpm build
node dist/main.mjs
```

Либо двойной клик / вызов `files-clean.bat` — запускает `d:\Prog\files-clean\main.mjs` (рядом должны лежать `.env` и каталог `logs`).

Логи пишутся в консоль и в `./logs/files-clean-YYYY-MM-DD.log`.

## Правила имён

1. Оставляются символы ASCII (`U+0000–U+007F`) и кириллицы (`U+0400–U+04FF`), остальное удаляется.
2. Последовательности пробелов схлопываются в один пробел.
3. Обрезка краёв и перевод в нижний регистр.
4. Если целевое имя уже занято другим файлом — `name_2.ext`, `name_3.ext`, …

## Команды

| Команда | Описание |
|---------|----------|
| `pnpm start` | Запуск через tsx |
| `pnpm build` | Сборка в `dist/main.mjs` |
| `pnpm reset-data` | Очистить `data/` и скопировать из `d:\Prog\copyNames\out` |
| `pnpm test` | Тесты |
| `pnpm lint` / `pnpm format` | Biome |
| `pnpm typecheck` | Проверка типов |
| `pnpm check` | lint → typecheck → test → build |

## Структура

```
src/main.ts      # точка входа
src/config.ts    # TARGET_DIR из .env
src/logger.ts    # Winston
src/sanitize.ts  # очистка имени
src/rename.ts    # обход и rename
```

Для агентов и соглашения по коду см. [AGENTS.md](AGENTS.md).
