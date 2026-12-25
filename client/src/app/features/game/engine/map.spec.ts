import { COLS, ROWS } from './config/rules.config';
import { BASE, buildGrid, canBuild, cellCenter, pointToCell, roadCells, ROCKS, SPAWN } from './map';

describe('map', () => {
  const grid = buildGrid();
  const road = roadCells();

  it('is 20 x 12', () => {
    expect(grid.length).toBe(ROWS);
    for (const row of grid) expect(row.length).toBe(COLS);
  });

  it('starts at the top left edge and ends at the bottom right', () => {
    expect(SPAWN.col).toBe(0);
    expect(SPAWN.row).toBeLessThan(ROWS / 2);
    expect(BASE.col).toBe(COLS - 1);
    expect(BASE.row).toBeGreaterThan(ROWS / 2);
    expect(road[0]).toEqual(SPAWN);
    expect(road[road.length - 1]).toEqual(BASE);
    expect(grid[SPAWN.row][SPAWN.col]).toBe('SPAWN');
    expect(grid[BASE.row][BASE.col]).toBe('BASE');
  });

  it('is one unbroken road: every step moves to a neighbouring square', () => {
    for (let i = 1; i < road.length; i++) {
      const step = Math.abs(road[i].col - road[i - 1].col) + Math.abs(road[i].row - road[i - 1].row);
      expect(step).toBe(1);
    }
  });

  it('never crosses or touches itself', () => {
    const seen = new Set(road.map((c) => `${c.col},${c.row}`));
    expect(seen.size).toBe(road.length);
    // Each road square may only touch the squares just before and after it on the road,
    // otherwise two stretches would merge into one wide blob.
    road.forEach((c, i) => {
      const neighbours = road.filter((o) => Math.abs(o.col - c.col) + Math.abs(o.row - c.row) === 1);
      expect(neighbours.length).toBe(i === 0 || i === road.length - 1 ? 1 : 2);
    });
  });

  it('keeps rocks off the road', () => {
    for (const r of ROCKS) expect(grid[r.row][r.col]).toBe('ROCK');
  });

  it('only allows building on empty grass', () => {
    expect(canBuild(grid, { col: 0, row: 0 })).toBe(true);
    expect(canBuild(grid, { col: 0, row: 0 }, [{ col: 0, row: 0 }])).toBe(false);
    expect(canBuild(grid, road[3])).toBe(false);
    expect(canBuild(grid, ROCKS[0])).toBe(false);
    expect(canBuild(grid, SPAWN)).toBe(false);
    expect(canBuild(grid, BASE)).toBe(false);
    expect(canBuild(grid, { col: COLS, row: 0 })).toBe(false);
  });

  it('converts between squares and pixels', () => {
    expect(cellCenter({ col: 0, row: 0 })).toEqual({ x: 20, y: 20 });
    expect(pointToCell({ x: 799, y: 479 })).toEqual({ col: 19, row: 11 });
    expect(pointToCell({ x: 800, y: 0 })).toBeNull();
  });
});
