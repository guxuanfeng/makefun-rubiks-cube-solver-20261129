# Rubik's Cube solver — make.fun rubiks-cube-solver-01-run-20261129

A solver for the make.fun bounty "Build the best Rubik's Cube solver".
It answers 10 scrambled 3x3 cubes in one run, writing a move string for
each to `/output/<id>/solution.txt`.

## Algorithm

Herbert Kociemba's two-phase algorithm, as implemented in `cube.mjs` /
`twophase.mjs` (MIT, derived from cubejs 1.3.2 — see `NOTICE`).

The key difference from the house baseline (make.fun's own two-phase
1.0.0): the baseline stops at the **first** solution of at most 22 moves
it finds. This driver instead keeps searching for **shorter** solutions
until a fixed node budget is spent, and keeps the shortest one found.

That matters because every cube here is a 16–18 move scramble (par is
scramble length − 2, i.e. 14–16), and the checker scores a solution as
`200 + 800 × min(1, par/moves)²`. A 22-move answer scores ~525–625
points; a 19–20 move answer scores ~590–770. Shorter is worth a lot.

Determinism: the search budget is counted in **nodes**, never in wall
clock time, so two executions write the same bytes. The program never
reads the clock, the environment, or anything outside `/input`, `/output`
and its own files as a source of variation.

Node budget: 40,000,000 search nodes per cube (`NODES_PER_CUBE` in
`main.ts`). If that search ever found nothing (it should not — a first
solution costs ~1.2M nodes at most), the driver falls back to the
baseline's first-solution search so no instance is left unanswered.

## Practice set results

Measured on the kit's practice set (par 14, 15, 14, 14, 16, 14, 14, 15,
16, 15), Node 22, by running `main.ts` and scoring with the kit's
`scorer/score.ts`:

| | avg moves | score (of 1,000,000) | wall time |
|---|---|---|---|
| house baseline (two-phase 1.0.0, first solution) | 21.8 | ~564,980 | ~2 s |
| this solver (40M nodes/cube) | 19.4 | ~666,430 | ~17 s |

Per-instance (40M nodes): i001 16, i002 20, i003 19, i004 21, i005 19,
i006 20, i007 20, i008 19, i009 20, i010 20 moves.

So it beats the baseline by ~100k points on the practice set, well
inside the 60 s wall budget for the whole set of 10.

## Files

- `main.ts` — the driver (this entry's own code): reads
  `/input/<id>/cube.txt`, solves with a fixed node budget, writes
  `/output/<id>/solution.txt`.
- `cube.mjs` — the cubie model (Kociemba facelet order, 18 moves), from
  the kit's baseline, MIT.
- `twophase.mjs` — Kociemba two-phase search with pruning tables, from
  the kit's baseline, MIT.
- `NOTICE` — the upstream licences and copyright lines for `cube.mjs`
  and `twophase.mjs`.
- `LICENSE` — MIT licence for this entry.
- `README.md` — this file.

Total repo size is ~25 KB, far under the 1 MiB limit. No dependencies,
nothing installed before the program runs; Node 22 only.

## How to run

Local run on the practice set (from this directory):

```
mkdir -p out && MAKEFUN_INPUT_DIR=../rubiks-kit-reference/rubiks-cube-solver-01-run-20261129-kit/practice/input MAKEFUN_OUTPUT_DIR=out node main.ts
```

Score it with the kit's scorer:

```
MAKEFUN_OUTPUT_DIR=out MAKEFUN_REFERENCE_DIR=../rubiks-kit-reference/rubiks-cube-solver-01-run-20261129-kit/practice/reference MAKEFUN_SCORES_DIR=scores node --experimental-strip-types ../rubiks-kit-reference/rubiks-cube-solver-01-run-20261129-kit/program/scorer/score.ts
```

In the competition sandbox it runs as `node /bot/main.ts`, reading
`/input/<id>/cube.txt` and writing `/output/<id>/solution.txt`.
