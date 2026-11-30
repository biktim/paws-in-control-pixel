# Paws in Control Pixel — Renderer (Plan 1 of 2) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Create `paws-in-control-pixel`: a copy of Paws in Control whose 3D scene is replaced by a light Canvas 2D pixel-art office, with the same live behavior, and prove it is at least twice as cheap as the 3D version.

**Architecture:** Keep all logic (`store.js`, `live.js`, `sim.js`, `layout.js`, `pathfinding.js`, `crew.js`, `routines.js`, `alarms.js`, `i18n.js`, `Modals.jsx`) and the whole `plugin/office/` backend. Replace `Office.jsx`/R3F with `app/src/pixel/*`: pure, unit-tested modules (palette, sprites, camera, tiles, animals, loop, text) behind one `Renderer.js` that draws a cached static layer plus a small dynamic layer onto one canvas.

**Tech Stack:** Node 18+ (`node --test`), React 18, zustand 5, Vite 5, Canvas 2D, `@fontsource/pixelify-sans`.

**Spec:** Project doc `claude/Paws in Control Pixel — Design (v1.0.0 draft).md` (claude.ai Project "paws in control"). Owner approved it as written. Guardrail modules, Sherlock Holmes and the Security Map panel are **Plan 2** (`2026-11-29-pixel-guardrails.md`), written after Task 11 passes, per the spec's order "first drawing, then guardrails".

## Paths

`$SRC` = `D:\github\dup paw\paws-in-control` (read-only, never modified). `$PIXEL` = `D:\github\dup paw\paws-in-control-pixel` (all work happens here; no `git push`).

## Decisions made in this plan (not in the spec; the owner can veto)

- **Logical grid stays 140×140; no room compression.** The spec proposed ~8×6 tiles per room. `layout.js` `furnish()` hard-codes every room's furniture on a 10×10 interior, so compressing means rewriting 41 KB of furnishing. Instead the renderer draws at an integer pixels-per-cell scale chosen to fit the window (overview) and a larger integer scale when a room is clicked (zoom). "Fits on one screen" and "click a room to zoom" from the spec still hold; `layout.js` is not edited.
- Port `4797`, home folder `~/.paws-in-control-pixel`, env vars `PAWS_PIXEL_PORT` / `PAWS_PIXEL_HOME`. In the original all of these are shared by name (`4777`, `~/.agent-office`, `AGENT_OFFICE_*`), including the vault key file `kasa/kasa.json`; the spec says to give the new project its own path if shared, and it is.
- Pixel font: `@fontsource/pixelify-sans` bundled in the package. Mandarin falls back to a system CJK font because no pixel font covers it.
- `sun.js`, `nature-layout.js` and the sun/sky fields of `store.js` are dropped (spec: no sun simulation). Theme `auto` follows `prefers-color-scheme`.

## Global Constraints

- Claude Code plugin; Node 18+; no package store, plugin is read from the folder.
- Version `1.0.0`, fixed.
- Languages TR, EN, FR, ES, DE, Mandarin, RU, PT (existing `i18n.js` kept); light and dark theme.
- Server listens on `127.0.0.1` only; the page makes no external request (fonts bundled).
- Single Canvas 2D; no WebGL, no post-processing.
- Original `paws-in-control` is never touched.
- Sprites come only from the generic `crew.js` look fields (skin, hair, style, outfit, top, shirt, pants, shoes, hat, prop, accessories); no film or TV costumes.
- The 8 security layers must not weaken (door, double approval, leak shield, hash chain, integrity watch, cat guardrails, traps, sealed record). Plan 1 only moves them to new paths and port.
- Performance budget: ≤4 fps ambient when no events, ≤12 fps with events, 0 when the tab is hidden. Acceptance: CPU and GPU at least 50% lower than the 3D version, memory lower. Not complete until measured.

## Review Focus

- Tiny windows, 4K windows and non-integer `devicePixelRatio`: integer scale ≥ 1, no `NaN`, canvas stays crisp (Task 5; resize in Task 9).
- Roles with missing or unknown look fields (hashed pool people, `backend-api` style ids, custom roles from `.agent-office.json`) must still draw (Task 4).
- Mandarin and Russian speech bubbles, and very long tool text (hundreds of characters, emoji) must wrap, truncate and never break a surrogate pair (Task 9).
- Hidden tab then return, double `start()`, and a huge frame gap must not burst-draw, double the rate, or teleport animals (Tasks 7 and 8).
- Layout or theme changing while running (`/yeni-agent`, edited `.agent-office.json`, theme switch) must invalidate the cached static layer (Task 6).

## File Structure

```
$PIXEL/
  .claude-plugin/marketplace.json      (copied, renamed)
  plugin/                              (copied minus ui/; net.mjs, common.mjs, kasa.mjs, plugin.json edited)
  ofis-sablonu/  docs/en/  characters.json  KARAKTERLER.md  EXAMPLES.md  EXAMPLES.tr.md  KURULUM.md  README*.md  SECURITY.md  LICENSE  .gitignore
  app/
    package.json  vite.config.js  index.html
    src/  (carried unchanged) crew.js layout.js pathfinding.js sim.js live.js routines.js alarms.js severity.js replay.js i18n.js sound.js Modals.jsx styles.css(+pixel rules)
    src/store.js            (carried, sun/sky removed)
    src/main.jsx  App.jsx   (new / rewritten without 3D)
    src/pixel/  palette.js sprites.js camera.js tiles.js animals.js loop.js text.js Renderer.js PixelCanvas.jsx
    test/  setup.mjs logic.test.mjs palette.test.mjs sprites.test.mjs camera.test.mjs tiles.test.mjs animals.test.mjs loop.test.mjs text.test.mjs renderer.test.mjs bundle.test.mjs
  plugin/office/identity.test.mjs  docs.test.mjs
  docs/PERF.md
```

---

### Task 1: Repository scaffold and side-by-side isolation

**Files:**
- Create: `$PIXEL/` by copying from `$SRC`: `.gitignore LICENSE SECURITY.md README.md README.tr.md KURULUM.md EXAMPLES.md EXAMPLES.tr.md characters.json KARAKTERLER.md .claude-plugin/ ofis-sablonu/ docs/en/ plugin/` (exclude `plugin/ui/`, `.git`, `blender/`, `app/`, `docs/index.html`, `docs/img`)
- Modify: `plugin/.claude-plugin/plugin.json`, `.claude-plugin/marketplace.json`, `plugin/office/net.mjs` (lines 3, 9–13), `plugin/office/common.mjs` (lines 41, 57, 59), `plugin/office/kasa.mjs` (line 22)
- Test: `plugin/office/identity.test.mjs`

**Interfaces:**
- Produces: `DEFAULT_PORT === 4797` and `HOME_DIR` ending `.paws-in-control-pixel` from `net.mjs`; env names `PAWS_PIXEL_PORT`, `PAWS_PIXEL_HOME`.

- [ ] **Step 1: Copy.** From `D:\github\dup paw`: `robocopy paws-in-control paws-in-control-pixel /E /XD .git blender app ui img /XF index.html`, then `git init` in `$PIXEL`. (Without a shell on the user's machine: `device_stage_files` + `device_commit_files`, ≤50 files per call.)
- [ ] **Step 2: Write the failing test** `identity.test.mjs` with these tests: `plugin.json name is paws-in-control-pixel and version 1.0.0`; `marketplace names plugin paws-in-control-pixel with source ./plugin`; `net.mjs defaults` (delete both env vars, dynamic-import `./net.mjs`; assert `DEFAULT_PORT === 4797`, `PORTS.length === 14`, `HOME_DIR.endsWith('.paws-in-control-pixel')`); `no shared names left` (read every `plugin/office/*.mjs` except `*.test.mjs`; assert none matches `/AGENT_OFFICE_(HOME|PORT)/` or `/['"]\.agent-office['"]/`; `.agent-office.json` must remain allowed); `kasa file lives under the pixel home` (import `kasa.mjs`, assert `KASA_FILE` starts with `HOME_DIR`).
- [ ] **Step 3: Run** `node --test plugin/office/identity.test.mjs` → Expected: FAIL (names still original).
- [ ] **Step 4: Implement.** Rename identity strings (`name`, `displayName` "Paws in Control Pixel (local 2D pixel agent office)", description mentions pixel/2D and 30 characters is **not** claimed yet, keywords `pixel`,`2d`, `version` `1.0.0`); in the three `.mjs` files replace `AGENT_OFFICE_HOME`→`PAWS_PIXEL_HOME`, `AGENT_OFFICE_PORT`→`PAWS_PIXEL_PORT`, default folder `.agent-office`→`.paws-in-control-pixel`, default port `4777`→`4797`, and the two comments.
- [ ] **Step 5: Run** `node --test plugin/office/` → Expected: PASS, including the carried `severity.test.mjs` unchanged.
- [ ] **Step 6: Commit** `git add -A && git commit -m "feat: scaffold paws-in-control-pixel with isolated port and home"`

---

### Task 2: App skeleton with carried logic and no sun/3D

**Files:**
- Create: `app/package.json`, `app/vite.config.js`, `app/test/setup.mjs`
- Copy unchanged from `$SRC/app/src/`: `crew.js layout.js pathfinding.js sim.js live.js routines.js alarms.js severity.js replay.js i18n.js sound.js Modals.jsx styles.css`
- Modify (copy then edit): `app/src/store.js` — remove `import { computeSky }`, and `sky`, `timeOffsetH`, `sunInfo`, `setTimeOffset`; `setThemeMode` becomes `set({ themeMode })`
- Test: `app/test/logic.test.mjs`

**Interfaces:**
- Produces: `useOffice` and `positions` from `store.js` without sky fields; `test/setup.mjs` (import it first in every test: stubs `localStorage`, `navigator.language='en'`, `location.origin`, `matchMedia`).
- `package.json`: name `paws-in-control-pixel-ui`, version `1.0.0`, `type: module`, deps `react ^18.3.1`, `react-dom ^18.3.1`, `zustand ^5.0.1`, `@fontsource/inter ^5.3.0`, `@fontsource/jetbrains-mono ^5.3.0`, `@fontsource/pixelify-sans`; dev `vite ^5.4.11`, `@vitejs/plugin-react ^4.3.4`; scripts `dev`, `build`, `server`, `test` (`node --test test/`). `vite.config.js`: `base './'`, `outDir '../plugin/ui'`, `emptyOutDir true`, `chunkSizeWarningLimit 400`, dev port 5174.

- [ ] **Step 1: Write the failing test** `logic.test.mjs` (first line `import './setup.mjs'`): `layout keeps the original 140x140 logical grid` (`layout.W === 140 && layout.H === 140`); `store has no sun state` (`'sky'`, `'sunInfo'`, `'timeOffsetH'`, `'setTimeOffset'` all absent from `getState()`); `theme mode still settable` (`setThemeMode('dark')` → `themeMode === 'dark'`); `manager walks from spawn to desk` (`findPath(L, L.spawn[0], L.desks.manager.seat)` non-empty and last point passes `L.isFree`); `no 3D imports under src` (scan `src/**` for `/from ['"](three|@react-three|postprocessing)/` → none); `every staffed team member has an agent` (agents keys = `manager` + `staffed(DEFAULT_TEAM)` ids).
- [ ] **Step 2: Run** `cd app && node --test test/logic.test.mjs` → Expected: FAIL (files missing).
- [ ] **Step 3: Implement** copy + the `store.js` edits above; `npm install`.
- [ ] **Step 4: Run** `npm test` → Expected: PASS.
- [ ] **Step 5: Commit** `git add -A && git commit -m "feat: carry logic layer, drop sun simulation"`

---

### Task 3: Palette and theme

**Files:**
- Create: `app/src/pixel/palette.js`
- Test: `app/test/palette.test.mjs`

**Interfaces:**
- Consumes: `KIND_COLOR` from `layout.js`; `buildLayout` rooms' `floor` strings (`'carpet:#rrggbb'`, `'parquet'`, `'marble'`, `'dark'`, `'dark-blue'`, `'dark-green'`, `'neon'`, `'checker'`, `'soil'`, `'terrazzo'`, `'confetti'`, `'tatami'`, `'concrete'`, `'server'`, `'disco'`, `'deck'`, `'stone'`, `'grass'`).
- Produces: `type Theme = 'light'|'dark'`;
  `resolveTheme(mode: 'auto'|'light'|'dark', prefersDark: boolean): Theme`;
  `paletteFor(theme): { bg, wall, wallShade, text, bubbleBg, bubbleText, yin, yang, label }` (all `#rrggbb`);
  `floorColors(floor: string, theme): [string, string]` (base, alt; equal for flat floors; unknown string → neutral fallback);
  `kindColor(kind: string, theme): string` (unknown kind → `generic`);
  `contrast(fg: string, bg: string): number`.

- [ ] **Step 1: Write the failing test:** `resolveTheme('auto', true) === 'dark'`, `('auto', false) === 'light'`, explicit modes ignore `prefersDark`; `every floor produced by buildLayout maps to two hex colors in both themes` (collect `L.rooms.map(r => r.floor)`); `unknown floor 'zzz' falls back without throwing`; `every KIND_COLOR key plus 'whatever' resolves to #rrggbb in both themes`; `bubble text contrast >= 4.5 in both themes`; `dark bg is darker than light bg`.
- [ ] **Step 2: Run** `node --test test/palette.test.mjs` → Expected: FAIL.
- [ ] **Step 3: Implement** `palette.js`. Style: warm pastel 16-bit palette; the dark theme darkens and desaturates floors by a fixed factor rather than a second table (builder picks exact hexes).
- [ ] **Step 4: Run** same → Expected: PASS.
- [ ] **Step 5: Commit** `git commit -am "feat(pixel): palette and theme"`

---

### Task 4: Sprites (people and animals)

**Files:**
- Create: `app/src/pixel/sprites.js`
- Test: `app/test/sprites.test.mjs`

**Interfaces:**
- Consumes: `crewFor(id)` look objects from `crew.js`.
- Produces: `SPRITE_W = 16`, `SPRITE_H = 24`, `ANIMAL_W = 16`, `ANIMAL_H = 12`; `type Dir = 'n'|'e'|'s'|'w'`; `type Px = { w: number; h: number; data: Uint8ClampedArray }` (RGBA);
  `spritePixels(look: object, dir: Dir, frame: 0|1|2): Px`;
  `animalPixels(kind: 'cat'|'dog', coat: string, dir: Dir, frame: 0|1): Px`;
  `frameFor(moving: boolean, timeMs: number): 0|1|2`;
  `toCanvas(px: Px): HTMLCanvasElement` (browser only; callers memoize).

- [ ] **Step 1: Write the failing test:** `person sprite is 16x24 and contains the look's skin and top colors` (use `crewFor('proje')`); `direction and walk frame change pixels`; `deterministic`; `name does not affect pixels` (same look, two different `name` values → equal `data`; proves the sprite uses generic fields only); `hashed pool people draw` (`crewFor('backend-api')`) and `unknown outfit 'xyz' draws` and `empty look {}` — none throws, each has ≥1 opaque pixel in torso rows 10–17; `animals` (`'cat'`, `'dog'`, all dirs/frames) have the stated size and ≥1 opaque pixel; `frameFor(false, t) === 0`, and `frameFor(true, t)` over `t = 0..1000` step 50 returns only 0/1/2 and includes both 1 and 2.
- [ ] **Step 2: Run** `node --test test/sprites.test.mjs` → Expected: FAIL.
- [ ] **Step 3: Implement.** Compose the sprite from rectangles per body part from a small outfit→shape table (`suit`, `blazer`, `vest`, `cardigan`, `dress`, `smock`, `jacket`, `polo`, `coat`, `shirtTie`, `tee`, `apron`, `turtleneck`, `hoodie`, `robe`, `labcoat`, `coach`, `hawaiian`, `patchwork`, `tweed`; anything else → plain shirt); `west` is the mirror of `east`; walk frames shift legs by 1 px.
- [ ] **Step 4: Run** same → Expected: PASS.
- [ ] **Step 5: Commit** `git commit -am "feat(pixel): sprites"`

---

### Task 5: Camera and view math

**Files:**
- Create: `app/src/pixel/camera.js`
- Test: `app/test/camera.test.mjs`

**Interfaces:**
- Consumes: layout `L` with `W`, `H`, `rooms[{id,kind,x:[x0,x1],z:[z0,z1]}]`, `roomAt([x,z])`.
- Produces: `type View = { scale: number; ox: number; oy: number }` (device pixels, integers);
  `fitScale(viewW, viewH, L: {W,H}): number` = `max(1, floor(min(viewW/L.W, viewH/L.H)))`, never `NaN`;
  `spriteScale(scale: number): number` = `max(1, round(scale/10))`;
  `overviewView(L, viewW, viewH): View` (centered);
  `roomView(L, roomId: string, viewW, viewH): View` (largest integer scale fitting the room plus a 2-cell margin, ≥ overview scale; unknown id → `overviewView`);
  `cellToScreen(v: View, x, z): [number, number]`; `screenToCell(v: View, px, py): [number, number]`;
  `roomIdAt(L, v: View, px, py): string | null` (null for corridor or outside).

- [ ] **Step 1: Write the failing test:** `fitScale(1280, 900, {W:140,H:140}) === 6`, `(1920,1080) === 7`, `(3840,2160) === 15`, `(100,100) === 1`, `(0,0) === 1`; `overviewView` keeps the whole map inside the view when scale ≥ 2; `roomView` scale ≥ overview scale and the room's bbox fits; `screenToCell(cellToScreen(v, 37, 12))` ≈ `[37, 12]`; `roomIdAt` equals `L.roomAt(...)?.id` at every room's center, and `null` in the corridor.
- [ ] **Step 2: Run** `node --test test/camera.test.mjs` → Expected: FAIL.
- [ ] **Step 3: Implement** `camera.js` (pure functions, no DOM).
- [ ] **Step 4: Run** same → Expected: PASS.
- [ ] **Step 5: Commit** `git commit -am "feat(pixel): camera math"`

---

### Task 6: Static layer drawing

**Files:**
- Create: `app/src/pixel/tiles.js`
- Test: `app/test/tiles.test.mjs`

**Interfaces:**
- Consumes: `L.rooms[].floor`, `L.walls: [x,z][]`, `L.decor[]` items (`type`, `cells: [x,z][]`, `at: [x,z]`, optional `w`,`d`, `colors`), `yinYang(x, z, radius, cx, cz): 'light'|'dark'` from `layout.js`; `paletteFor`, `floorColors`, `kindColor`; `View`.
- Produces: `type Surface = { rect(x: number, y: number, w: number, h: number, color: string): void }`;
  `drawStatic(s: Surface, L, theme: Theme, view: View): void` (order: floors, garden yin-yang, decor, walls);
  `staticKey(L, theme: Theme, scale: number): string` (includes `L.key`);
  `decorStyle(type: string, theme: Theme): { color: string }` (about 70 known types from `layout.js`; unknown → fallback).
- Decor footprint: `item.cells` if non-empty, else a `w×d` rectangle (default 1×1) centered on `item.at`.

- [ ] **Step 1: Write the failing test** with a recording `Surface`: `every wall cell is drawn at its screen position`; `garden draws both yin and yang colors`; `unknown decor type 'zzz' draws with the fallback color and does not throw`; `staticKey differs when theme, scale or L.key differs`; `the manager room floor is drawn before its walls` (index order of rects).
- [ ] **Step 2: Run** `node --test test/tiles.test.mjs` → Expected: FAIL.
- [ ] **Step 3: Implement** `tiles.js`: per-cell rects at `scale` size; checker/confetti floors alternate by `(x+z)%2`; call `yinYang` with radius chosen so the circle fits the garden room.
- [ ] **Step 4: Run** same → Expected: PASS.
- [ ] **Step 5: Commit** `git commit -am "feat(pixel): static layer"`

---

### Task 7: Animals

**Files:**
- Create: `app/src/pixel/animals.js`
- Test: `app/test/animals.test.mjs`

**Interfaces:**
- Consumes: `findPath` (`pathfinding.js`), `L.isFree`, `L.roomAt`, `L.rooms`, `Dir`.
- Produces: `type Animal = { id: string; kind: 'cat'|'dog'; name: string; coat: string; x: number; z: number; dir: Dir; path: [number, number][]; pause: number; scared: number }`;
  `createAnimals(L, rand?: () => number): Animal[]` — cats Duman, Tarçın, Pamuk inside the room of `kind 'joker'` (Cat Corner); dogs Max and Duke in the manager room;
  `stepAnimals(animals, dtMs, L, rand?): void` (mutates; `dtMs` clamped to 250);
  `scatterAnimals(animals, L, rand?): void` (cats flee to a far free cell, `scared > 0`).
  Dogs roam random free cells of random non-corridor rooms; cats stay inside their room unless scattered.

- [ ] **Step 1: Write the failing test** with a seeded `rand` (mulberry32 in the test): `5 animals, 3 cats and 2 dogs, all on free cells`; after 1000 steps of 100 ms all still on `L.isFree` cells; cats stay inside the Cat Corner x/z range; dogs visited ≥2 distinct rooms (`L.roomAt`); `scatterAnimals` makes every cat `scared > 0` with a non-empty path; `a 10 000 ms step moves an animal at most 3 cells` (clamp).
- [ ] **Step 2: Run** `node --test test/animals.test.mjs` → Expected: FAIL.
- [ ] **Step 3: Implement** with A* paths and a pause timer between targets; speed about 3 cells per second.
- [ ] **Step 4: Run** same → Expected: PASS.
- [ ] **Step 5: Commit** `git commit -am "feat(pixel): animals"`

---

### Task 8: Frame loop and budgets

**Files:**
- Create: `app/src/pixel/loop.js`
- Test: `app/test/loop.test.mjs`

**Interfaces:**
- Produces: `fpsFor(o: { hidden: boolean; busy: boolean }): 0 | 4 | 12`;
  `createLoop(o: { draw: (dtMs: number) => void; isBusy: () => boolean; isHidden: () => boolean; now?: () => number; schedule?: (cb: () => void, ms: number) => unknown; cancel?: (h: unknown) => void }): { start(): void; stop(): void; poke(): void; stats(): { draws: number } }`.
  `poke()` requests one redraw (resize, click) but never exceeds 12 fps; defaults use `performance.now`, `setTimeout`, `clearTimeout`.

- [ ] **Step 1: Write the failing test** with a fake clock and scheduler: `fpsFor` table (hidden → 0, idle → 4, busy → 12); 10 simulated seconds idle → draws ≤ 40; busy → ≥ 100 and ≤ 120; hidden → 0 draws; hidden→visible → exactly 1 immediate draw and `dtMs` passed to `draw` ≤ 250; `start()` twice leaves idle draws ≤ 40; `stop()` stops draws; 1000 `poke()` calls within 1 s → ≤ 12 draws.
- [ ] **Step 2: Run** `node --test test/loop.test.mjs` → Expected: FAIL.
- [ ] **Step 3: Implement** a single timer chain, clamping the `dtMs` it reports.
- [ ] **Step 4: Run** same → Expected: PASS.
- [ ] **Step 5: Commit** `git commit -am "feat(pixel): frame loop with fps budget"`

---

### Task 9: Text helpers and the Renderer

**Files:**
- Create: `app/src/pixel/text.js`, `app/src/pixel/Renderer.js`
- Test: `app/test/text.test.mjs`, `app/test/renderer.test.mjs`

**Interfaces:**
- Consumes: Tasks 3–8 exports; `colorOf(sev, settings)` from `severity.js`; store shape: `agents[id] = { state, path, bubble, bubbleUntil, look, name, color }`, `alarms[]`, `layout`, `selected`; `positions[id] = { x, z, rot }`.
- Produces (`text.js`): `labelFont(lang: string, px: number): string` (Mandarin → stack with `"JetBrains Mono", "PingFang SC", "Microsoft YaHei", sans-serif`; every other language → starts with `"Pixelify Sans"`; every stack ends with a generic family);
  `wrapBubble(text: string, maxCols: number, maxLines: number): string[]` (splits by code point, CJK counts 2 columns, last line ends with `…` when truncated).
- Produces (`Renderer.js`): `dirFromRot(rot: number): Dir` (forward = `(sin rot, cos rot)` in `(x, z)`; `rot = π` is the spawn heading north, convention to confirm in Task 10);
  `isBusy(state, now: number): boolean` (alarms present, any agent with a non-empty `path`, or `bubbleUntil > now`);
  `createRenderer(canvas, deps: { getState; positions; getTheme: () => Theme; getLang: () => string }): { draw(dtMs: number): void; resize(cssW: number, cssH: number, dpr: number): void; zoomTo(roomId: string | null): void; hit(px: number, py: number): { agentId?: string; roomId?: string }; destroy(): void }`.
  `draw`: cached static layer (rebuilt when `staticKey` changes) → animals (recreated when `L.key` changes) → agents sorted by `z` → name labels → bubbles → alarm rings. View is computed in device pixels so integer scale holds at any `dpr`; `imageSmoothingEnabled = false`.

- [ ] **Step 1: Write the failing tests.** `text.test.mjs`: `labelFont('zh', 8)` contains `PingFang SC` and does not start with `"Pixelify Sans"`; `labelFont('tr', 8)` starts with it; all 8 languages return stacks ending in a generic family; `wrapBubble('a'.repeat(500), 24, 3)` → 3 lines, each ≤ 24, last ends `…`; Mandarin lines ≤ 24 columns; `wrapBubble('', 24, 3)` → `[]`; `'😀'.repeat(30)` wrapped by 10×5 contains no lone surrogate (`/[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]/` does not match). `renderer.test.mjs`: `dirFromRot(Math.PI) === 'n'`, `(0) === 's'`, `(Math.PI/2) === 'e'`, `(-Math.PI/2) === 'w'`; `isBusy` false for idle agents without path or bubble, true with an alarm, true with a path, true with `bubbleUntil > now`, false once `bubbleUntil < now`.
- [ ] **Step 2: Run** `node --test test/text.test.mjs test/renderer.test.mjs` → Expected: FAIL.
- [ ] **Step 3: Implement** both files; memoize sprite canvases by `${id}|${dir}|${frame}|${theme}`.
- [ ] **Step 4: Run** same → Expected: PASS.
- [ ] **Step 5: Commit** `git commit -am "feat(pixel): text helpers and renderer"`

---

### Task 10: UI integration, build and bundle gate

**Files:**
- Create: `app/index.html` (from `$SRC`), `app/src/main.jsx`, `app/src/pixel/PixelCanvas.jsx`
- Create (copy then edit): `app/src/App.jsx` from `$SRC/app/src/App.jsx` — delete imports of `@react-three/*`, `CameraRig`, `Cats`, `Office`, `Agent`, `Boss`, `Look`, `exportGlb`, `sun`; delete components `SunRow`, `BossRow`, `SceneGrab`, `CameraButtons`, `Lights` and the `<Canvas>…</Canvas>` block; add `ThemeRow` (buttons auto/light/dark → `setThemeMode`) and an overview button (calls `zoomTo(null)`); replace `triggerScatter()` with `scatterAnimals` through the renderer. `demoAlarm`, `demoCat`, panels, services, security panel, banner stay.
- Modify: `app/src/styles.css` (add `.pixel-stage` full-area canvas rules; remove nothing else)
- Test: `app/test/bundle.test.mjs`

**Interfaces:**
- Consumes: `createRenderer`, `createLoop`, `isBusy`, `useOffice`, `positions`, `resolveTheme`.
- Produces: `PixelCanvas` component (`ResizeObserver` → `resize`; click → `hit` → `zoomTo(roomId)` or `select(agentId)`); `window.__office` and `window.__pixelStats = loop.stats()` for debugging and Task 11. `main.jsx` imports the Inter and JetBrains Mono CSS as the original does plus `@fontsource/pixelify-sans`.

- [ ] **Step 1: Write the failing test** `bundle.test.mjs` (requires a prior build; message "run npm run build"): `plugin/ui/index.html` exists and contains no `https?://`; total bytes of `plugin/ui/assets/*.js` < 500 000; no asset name matches `/three|gltf/i`; no JS contains `WebGLRenderer`; CSS has no `url(http`.
- [ ] **Step 2: Run** `node --test test/bundle.test.mjs` → Expected: FAIL (no build).
- [ ] **Step 3: Implement** the files and edits above, then `cd app && npm run build`.
- [ ] **Step 4: Run** `npm test` and `node --test ../plugin/office/` → Expected: all PASS.
- [ ] **Step 5: Verify in the browser.** Start `node plugin/office/server.mjs`, open the printed `127.0.0.1:4797` URL. Expected: the whole mandala is visible with the yin-yang garden; staffed characters stand in the canteen and animals move; clicking a room zooms to it and the overview button returns; **Demo alarm** shows a ring and the approval modal; the theme row switches light/dark; sprites face the direction they walk (if reversed, fix `dirFromRot`); Network tab shows no external request; console has no errors. Trigger a layout change (`/yeni-agent` or edit `.agent-office.json`): static layer and animals rebuild.
- [ ] **Step 6: Commit** `git add -A && git commit -m "feat(pixel): pixel canvas UI, 3D removed, built into plugin/ui"`

---

### Task 11: Performance gate

**Files:**
- Create: `docs/PERF.md`
- Test: manual measurement table plus the draw counter

**Interfaces:**
- Consumes: `window.__pixelStats.draws`; the 3D build run from `$SRC` (read-only; its server on its own port `4777`).

- [ ] **Step 1: Draw-rate check.** In the pixel page, read `window.__pixelStats.draws`, wait 10 s idle, read again. Expected: difference ≤ 45. Trigger **Demo alarm** with agents moving, repeat for 10 s. Expected: ≤ 125. Hide the tab for 10 s. Expected: difference 0.
- [ ] **Step 2: Measure CPU, GPU and memory** in Chrome Task Manager for both versions with the same browser, a 1280×800 window and the full cast loaded, for (a) 60 s idle and (b) 60 s of a dense `EXAMPLES.md` scenario (alarm plus several sub-agents). Fill `docs/PERF.md` as a table with columns `scenario | 3D CPU | pixel CPU | 3D GPU | pixel GPU | 3D mem | pixel mem`. If the agent cannot read Task Manager, ask the owner for the numbers.
- [ ] **Step 3: Gate.** Expected: pixel CPU and GPU ≤ 50% of 3D in both scenarios, memory lower. If not, improve (cache sprite canvases, skip unchanged regions) and repeat Step 2. **Plan 2 does not start and the project is not "done" until this passes.**
- [ ] **Step 4: Commit** `git add docs/PERF.md && git commit -m "docs: performance comparison against the 3D version"`

---

### Task 12: Docs for the new project

**Files:**
- Modify: `README.md`, `README.tr.md`, `KURULUM.md`, `SECURITY.md`, `docs/en/*.md`
- Test: `plugin/office/docs.test.mjs`

**Interfaces:**
- Produces: documentation stating what changed (2D pixel, lighter), the side-by-side rule, the new port, home folder and env vars. Keep the existing dedication to the owner's cats Voon, Batman and Maya.

- [ ] **Step 1: Write the failing test:** `README names the plugin` (contains `paws-in-control-pixel`); `README states one office folder runs only one of the two plugins at a time` (contains the phrase `one at a time` in README.md and `aynı anda yalnızca biri` in README.tr.md); `no stale names` (walk every `*.md` in the repo except under `docs/superpowers/`; none contains `AGENT_OFFICE_HOME`, `AGENT_OFFICE_PORT`, `~/.agent-office/`, or `4777`); `dedication kept` (README.md and README.tr.md contain `Voon`).
- [ ] **Step 2: Run** `node --test plugin/office/docs.test.mjs` → Expected: FAIL.
- [ ] **Step 3: Implement** the doc edits. Do not yet claim 30 characters or the guardrail additions; Plan 2 owns those numbers.
- [ ] **Step 4: Run** `node --test plugin/office/` and `cd app && npm test` → Expected: PASS.
- [ ] **Step 5: Commit** `git add -A && git commit -m "docs: pixel edition readme, install notes and side-by-side rule"`

---

## Self-review notes

- **Spec coverage:** same cast and plan in 2D (Tasks 4, 6, 7; the 30th character is added in Plan 2 because it needs `crew.js` and `characters.json` edits); live behavior retained (Task 2 carries the logic, Task 10 checks alarm and modal); light drawing (Tasks 8, 10, 11); orchestration of side-by-side (Tasks 1, 12). Guardrail additions, Holmes, Security Map panel, hook scenarios and the A/B gate test are Plan 2.
- **Anti-goals:** heavier than 3D → Task 11 gate; weakened layers → Plan 1 changes no security module, only paths; external request → Task 10 bundle test; costumes → Task 4 `name does not affect pixels`.
- **Open for the owner:** the no-compression decision above; port 4797; folder `~/.paws-in-control-pixel`.
