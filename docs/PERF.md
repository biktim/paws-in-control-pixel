# Performance: pixel vs 3D

**Gate (from the plan):** pixel CPU and GPU must be **≤ 50 %** of the 3D version in both scenarios, and memory lower.
**Status: OPEN.** The pixel half is measured below. The 3D half needs Chrome Task Manager numbers from your machine
(the 3D build is not available in the build container). Fill the table in section 3, then the gate can be called.

## 1. Draw-rate budget (measured, pixel build)

Headless Chrome 1280×800 against the real server (`node plugin/office/server.mjs`, port 4797), 10 s windows,
`window.__pixelStats.draws` read before and after.

| Scenario | Budget | Measured draws / 10 s | Result |
|---|---|---|---|
| Idle (live mode, nobody walking, no alarm) | ≤ 45 | **40** (4 fps) | pass |
| Busy (Demo alarm + everyone walking) | ≤ 125 | **118** (≈ 12 fps) | pass |
| Tab hidden | 0 | **0** | pass |

Notes:
- An *active alarm* counts as busy (12 fps) by design, so a standing alarm keeps the canvas at 12 fps until it is resolved.
  While testing in a bare folder the server itself raised one ("office `.claude/settings.json` missing or broken"),
  which made an "idle" run read 118; after resolving it the idle run read 40.
- The hidden run was made by overriding `document.hidden` (what the loop reads), not by switching real tabs.

## 2. Main-thread time (measured, pixel build only)

Chrome DevTools Protocol `Performance.getMetrics`, `TaskDuration` over 10 s (one core = 10 s):

| Scenario | Main-thread time per 10 s | JS heap |
|---|---|---|
| Idle | 0.05 s (≈ 0.5 % of a core) | 5.0 MB |
| Busy | 0.45 s (≈ 4.5 % of a core) | 6.6 MB |

These are headless, software-rendered numbers: useful for the pixel build's own trend, **not** comparable to the 3D build
or to GPU use. They do not replace section 3.

## 3. Comparison with the 3D version (to fill in)

Same browser, same 1280×800 window, full cast loaded, 60 s per scenario. Open Chrome Task Manager
(`Shift+Esc`), find the tab's row, add the **GPU process** row, and note average CPU %, GPU % and memory.

- 3D: `paws-in-control` (port 4777)
- Pixel: `paws-in-control-pixel` (port 4797)
- (a) idle: sim mode off, live mode, nobody working, no alarm
- (b) dense: Demo alarm plus several sub-agents working (the `EXAMPLES.md` scenario)

| scenario | 3D CPU | pixel CPU | 3D GPU | pixel GPU | 3D mem | pixel mem |
|---|---|---|---|---|---|---|
| (a) idle 60 s | | | | | | |
| (b) dense 60 s | | | | | | |

**Gate:** pixel CPU and GPU ≤ 50 % of 3D in both rows, memory lower. If it misses, the next levers are
caching more sprite canvases and skipping unchanged regions, then re-measure.
