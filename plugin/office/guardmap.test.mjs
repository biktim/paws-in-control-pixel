import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const { countersFrom } = await import('./guardmap.mjs');
const NOW = Date.UTC(2026, 10, 29, 12, 0, 0);

test('countersFrom counts the day\'s audit lines by kind', () => {
  const lines = [
    '10:00:00  ✓  junior-it    Read       a.md ∙ x',
    '10:01:00  ⛔  dinesh       WebFetch   blocked ∙ x',
    '10:02:00  ⛔🪤  dinesh       Read       IT/sunucu-erisim-eski.md ∙ x',
    '10:03:00  🧪  dinesh       WebFetch   enjeksiyon şüphesi ∙ x',
    '10:04:00  🔁  leslie       Bash       döngü şüphesi ∙ x',
    '10:05:00  ⛔🐈  dinesh       Edit       guard ∙ x',
  ];
  const c = countersFrom(lines, []);
  assert.deepEqual({ blocks: c.blocks, traps: c.traps, injections: c.injections, loops: c.loops, cats: c.cats, allowed: c.allowed }, { blocks: 3, traps: 1, injections: 1, loops: 1, cats: 1, allowed: 1 });
});

test('countersFrom reports search usage in the last hour against the budget', () => {
  const hist = [
    { tool: 'WebSearch', t: NOW - 10 * 60_000 }, { tool: 'WebFetch', t: NOW - 30 * 60_000 },
    { tool: 'WebSearch', t: NOW - 2 * 3_600_000 }, { tool: 'Read', t: NOW - 60_000 },
  ];
  const c = countersFrom([], hist, { searchBudgetPerHour: 20 }, NOW);
  assert.deepEqual(c.search, { used: 2, budget: 20 });
});

test('countersFrom tolerates empty input and a disabled loop guard', () => {
  const c = countersFrom([], [], { enabled: false }, NOW);
  assert.equal(c.loopEnabled, false);
  assert.equal(c.blocks, 0);
});
