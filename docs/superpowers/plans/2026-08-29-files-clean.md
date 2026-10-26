# files-clean Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans (inline; user requested immediate implementation). Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** CLI that recursively renames files under `TARGET_DIR` (from `.env`): strip non-ASCII/non-Cyrillic, collapse spaces, lowercase; collision suffixes `_2`, `_3`; Winston logs to console + `./logs`.

**Architecture:** Flat `src/` modules without a framework: `config` → `logger` → `sanitize` → `rename` → `main`. Build with tsdown.

**Tech Stack:** Node 22.23.4 or newer, pnpm, TypeScript, Biome, dotenv, zod, winston, winston-daily-rotate-file, tsx, tsdown

## Global Constraints

- Node.js `22.23.4` or newer; packageManager pnpm
- Allowed deps only: dotenv, zod, winston, winston-daily-rotate-file (+ listed devDeps)
- Arrow functions; destructure params in body; async/await
- No `LOG_DIR` env; logs always `./logs`
- Only rename files, not directories; no dry-run
- Do not commit unless user asks
- Follow `AGENTS.md`

---

### Task 1: Scaffold

**Files:**
- Create: `package.json`, `tsconfig.json`, `biome.json`, `tsdown.config.ts`, `.gitignore`, `.env.example`

- [ ] **Step 1: Write scaffold files** (engines node >=22.23.4; scripts start/build/lint/format/typecheck/test/check; deps as in AGENTS.md)
- [ ] **Step 2: `pnpm install`**
- [ ] **Step 3: Verify `pnpm typecheck` succeeds on empty/minimal src later**

---

### Task 2: sanitize (TDD)

**Files:**
- Create: `src/sanitize.test.ts`, `src/sanitize.ts`
- Produces: `sanitize(input: string): string`

- [ ] **Step 1: Write failing tests** (specials stripped; ASCII+Cyrillic kept; spaces collapsed; lower; already clean)
- [ ] **Step 2: Run tests — expect FAIL**
- [ ] **Step 3: Implement `sanitize`**
- [ ] **Step 4: Run tests — expect PASS**

---

### Task 3: rename (TDD)

**Files:**
- Create: `src/rename.ts`, `src/rename.test.ts`
- Consumes: `sanitize`
- Produces: `renameFiles(rootDir: string, log?: Pick<Logger,'info'|'warn'|'error'>): Promise<{renamed,skipped,failed}>`

- [ ] **Step 1: Failing tests** (temp dir: rename, skip, collision → `_2`)
- [ ] **Step 2: Run — FAIL**
- [ ] **Step 3: Implement recursive rename + unique name helper**
- [ ] **Step 4: Run — PASS**

---

### Task 4: logger, config, main, build

**Files:**
- Create: `src/logger.ts`, `src/config.ts`, `src/main.ts`

- [ ] **Step 1: logger** (Winston console + DailyRotateFile `files-clean-%DATE%.log` in `./logs`)
- [ ] **Step 2: config** (dotenv + zod; TARGET_DIR exists)
- [ ] **Step 3: main** (load config → renameFiles → summary; exit 1 on config error)
- [ ] **Step 4: `pnpm check`**

---

### Self-review

- Spec coverage: sanitize rules, files only, collisions, Winston, TARGET_DIR, build script, tests — all tasked
- No placeholders
- Types: `sanitize`, `renameFiles` consistent
