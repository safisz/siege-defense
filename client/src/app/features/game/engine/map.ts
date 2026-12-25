// MAP: builds the grid and road, converts squares to pixels, answers "can I build here?"
// Must not know about gold, enemies or the canvas.
// Guide page 8.

import { CELL_SIZE, COLS, ROWS } from './config/rules.config';
import { Grid, GridPosition, Point } from './types';

export const MAP_ID = 'classic-01';

/** Enemies enter here: left edge, near the top. */
export const SPAWN: GridPosition = { col: 0, row: 1 };
/** The castle enemies try to reach: bottom right. */
export const BASE: GridPosition = { col: 19, row: 10 };

/**
 * The road as corner points, walked in order from SPAWN to BASE.
 * Every pair of neighbours must share a row or a column (no diagonals).
 *
 *        col 0         5         10        15      19
 *   row 0  . . . . . . . . . . . . . . . . . . . .
 *       1  S # # # # # . . . . # # # # . . o . . .
 *       2  . . . . . # . o . . # . . # . . . . o .
 *       3  . . . . . # . . . . # o . # . . . . . .
 *       4  . . # # # # . . . . # . . # . # # # . .
 *       5  . . # . . . . . # # # . . # . # . # . .
 *       6  . . # o . . . . # . . . . # . # . # . .
 *       7  . . # . . . # # # . . . . # . # . # . .
 *       8  . . # . . . # . . . . o . # . # . # . .
 *       9  . . # # # # # . . . . . . # . # . # . .
 *      10  o . . . . . . . . o . . . # # # . # # B
 *      11  . . . . . . . . . . . . . . . . . . . .
 *
 *   S spawn, B base, # road, o rock, . grass (buildable)
 *
 * A long run, a switchback, a staircase, then tight hairpins into the base.
 */
export const ROAD_WAYPOINTS: readonly GridPosition[] = [
  SPAWN,
  { col: 5, row: 1 },
  { col: 5, row: 4 },
  { col: 2, row: 4 },
  { col: 2, row: 9 },
  { col: 6, row: 9 },
  // staircase climbing up and to the right
  { col: 6, row: 7 },
  { col: 8, row: 7 },
  { col: 8, row: 5 },
  { col: 10, row: 5 },
  { col: 10, row: 1 },
  // hairpins
  { col: 13, row: 1 },
  { col: 13, row: 10 },
  { col: 15, row: 10 },
  { col: 15, row: 4 },
  { col: 17, row: 4 },
  { col: 17, row: 10 },
  BASE,
];

/** Decorative boulders: not road, and nothing can be built on them. */
export const ROCKS: readonly GridPosition[] = [
  { col: 7, row: 2 },
  { col: 3, row: 6 },
  { col: 11, row: 3 },
  { col: 11, row: 8 },
  { col: 16, row: 1 },
  { col: 18, row: 2 },
  { col: 0, row: 10 },
  { col: 9, row: 10 },
];

/** Every square the road covers, in walking order, SPAWN first and BASE last. */
export function roadCells(waypoints: readonly GridPosition[] = ROAD_WAYPOINTS): GridPosition[] {
  const cells: GridPosition[] = [{ ...waypoints[0] }];
  for (let i = 1; i < waypoints.length; i++) {
    const from = waypoints[i - 1];
    const to = waypoints[i];
    if (from.col !== to.col && from.row !== to.row) {
      throw new Error(`Road segment ${i} is diagonal: (${from.col},${from.row}) -> (${to.col},${to.row})`);
    }
    const dc = Math.sign(to.col - from.col);
    const dr = Math.sign(to.row - from.row);
    let col = from.col;
    let row = from.row;
    while (col !== to.col || row !== to.row) {
      col += dc;
      row += dr;
      cells.push({ col, row });
    }
  }
  return cells;
}

/** Builds the fixed map. Read it as grid[row][col]. */
export function buildGrid(): Grid {
  const grid: Grid = Array.from({ length: ROWS }, () => Array.from({ length: COLS }, () => 'GRASS'));
  for (const { col, row } of roadCells()) grid[row][col] = 'ROAD';
  for (const { col, row } of ROCKS) grid[row][col] = 'ROCK';
  grid[SPAWN.row][SPAWN.col] = 'SPAWN';
  grid[BASE.row][BASE.col] = 'BASE';
  return grid;
}

export function isInside({ col, row }: GridPosition): boolean {
  return col >= 0 && col < COLS && row >= 0 && row < ROWS;
}

/** Centre of a square, in logical pixels. */
export function cellCenter({ col, row }: GridPosition): Point {
  return { x: (col + 0.5) * CELL_SIZE, y: (row + 0.5) * CELL_SIZE };
}

/** The square under a logical pixel, or null if it is off the board. */
export function pointToCell({ x, y }: Point): GridPosition | null {
  const cell = { col: Math.floor(x / CELL_SIZE), row: Math.floor(y / CELL_SIZE) };
  return isInside(cell) ? cell : null;
}

/** The road corners in pixels: the route enemies will follow. */
export function waypointPixels(): Point[] {
  return ROAD_WAYPOINTS.map(cellCenter);
}

/** Towers go on empty grass only. */
export function canBuild(grid: Grid, pos: GridPosition, occupied: readonly GridPosition[] = []): boolean {
  if (!isInside(pos) || grid[pos.row][pos.col] !== 'GRASS') return false;
  return !occupied.some((o) => o.col === pos.col && o.row === pos.row);
}
