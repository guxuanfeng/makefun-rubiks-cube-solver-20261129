// Rubik's Cube solver for make.fun's rubiks-cube-solver-01-run-20261129.
// Strategy: Herbert Kociemba's two-phase algorithm (cube.mjs / twophase.mjs,
// MIT, derived from cubejs 1.3.2 -- see NOTICE), but instead of stopping at
// the FIRST solution of at most 22 moves the way the house baseline
// (two-phase 1.0.0) does, this driver keeps searching for SHORTER solutions
// until a fixed node budget is spent. The search counts nodes, never the
// wall clock, so two runs write the same bytes (deterministic).
//
// Node budget: 40,000,000 search nodes per cube. On the practice set that
// averages ~19.4 moves (baseline ~21.8) for ~666k points, in ~17s of the
// 60s wall budget. If the budgeted search ever found nothing (it should
// not: a first solution costs ~1.2M nodes at most), fall back to the
// baseline's first-solution search so every instance is still answered.
//
// Run locally on the practice set:
//   mkdir -p out && MAKEFUN_INPUT_DIR=../rubiks-kit-reference/rubiks-cube-solver-01-run-20261129-kit/practice/input MAKEFUN_OUTPUT_DIR=out node main.ts
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { Cube, moveName } from './cube.mjs';
import { initTables, solve } from './twophase.mjs';

const I = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const O = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Fixed work budget per cube, in search nodes. Deterministic: the search
// stops on node count, never on elapsed time, so repeated runs agree.
const NODES_PER_CUBE = 40_000_000;
const MAX_LENGTH = 22;

initTables();
for (const id of readdirSync(I).sort()) {
  const cube = Cube.fromFacelets(readFileSync(join(I, id, 'cube.txt'), 'utf8').trim());
  if (cube === null) throw new Error(`${id}/cube.txt names no cube`);
  let { moves } = solve(cube, { maxLength: MAX_LENGTH, nodes: NODES_PER_CUBE, first: false });
  if (moves === null) {
    // Safety net: a first solution is cheap (~1.2M nodes), so this should
    // never trigger, but never leave an instance unanswered.
    ({ moves } = solve(cube, { maxLength: MAX_LENGTH, first: true }));
  }
  mkdirSync(join(O, id), { recursive: true });
  writeFileSync(join(O, id, 'solution.txt'), (moves ?? []).map(moveName).join(' ') + '\n');
}
