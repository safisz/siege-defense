// CANVAS RENDERER: draws a snapshot of GameState.
// Must only read state, never change it.
// Guide pages 6 and 18.

import { CELL_SIZE, COLS, ROWS } from '../engine/config/rules.config';
import { BASE, cellCenter, ROAD_WAYPOINTS, SPAWN } from '../engine/map';
import { Grid, GridPosition } from '../engine/types';

export const BOARD_WIDTH = COLS * CELL_SIZE;
export const BOARD_HEIGHT = ROWS * CELL_SIZE;

export type Hover = { cell: GridPosition; buildable: boolean } | null;

const C = {
  grassA: '#6fbf4a',
  grassB: '#65b343',
  grassBlade: '#4e9a33',
  roadEdge: '#8a6a3f',
  road: '#c9a26b',
  roadDot: '#b38b55',
  rock: '#8d939b',
  rockLight: '#b4bac1',
  rockDark: '#5f656c',
  arrow: 'rgba(90, 60, 30, 0.35)',
};

export class CanvasRenderer {
  private readonly ctx: CanvasRenderingContext2D;

  constructor(private readonly canvas: HTMLCanvasElement) {
    // Draw at the screen's real pixel density so lines stay sharp, but keep
    // using 800 x 480 logical pixels everywhere else.
    const dpr = Math.max(1, Math.round(globalThis.devicePixelRatio ?? 1));
    canvas.width = BOARD_WIDTH * dpr;
    canvas.height = BOARD_HEIGHT * dpr;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas 2D is not supported');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.ctx = ctx;
  }

  draw(grid: Grid, hover: Hover): void {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, BOARD_WIDTH, BOARD_HEIGHT);
    this.drawGrass(grid);
    this.drawRoad();
    this.drawDirectionArrows();
    for (let row = 0; row < ROWS; row++) {
      for (let col = 0; col < COLS; col++) {
        if (grid[row][col] === 'ROCK') this.drawRock(col, row);
      }
    }
    this.drawSpawn();
    this.drawBase();
    this.drawGridLines();
    if (hover) this.drawHover(hover);
  }

  private drawGrass(grid: Grid): void {
    const ctx = this.ctx;
    for (let row = 0; row < ROWS; row++) {
      for (let col = 0; col < COLS; col++) {
        ctx.fillStyle = (row + col) % 2 === 0 ? C.grassA : C.grassB;
        ctx.fillRect(col * CELL_SIZE, row * CELL_SIZE, CELL_SIZE, CELL_SIZE);
        if (grid[row][col] === 'GRASS') this.drawGrassTuft(col, row);
      }
    }
  }

  /** A couple of tufts per square, placed the same way every frame. */
  private drawGrassTuft(col: number, row: number): void {
    const ctx = this.ctx;
    const seed = (col * 73 + row * 151) % 97;
    if (seed % 3 === 0) return;
    const x = col * CELL_SIZE + 8 + (seed % 24);
    const y = row * CELL_SIZE + 12 + ((seed * 7) % 20);
    ctx.strokeStyle = C.grassBlade;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(x - 3, y + 4);
    ctx.lineTo(x - 4, y - 2);
    ctx.moveTo(x, y + 4);
    ctx.lineTo(x, y - 4);
    ctx.moveTo(x + 3, y + 4);
    ctx.lineTo(x + 4, y - 2);
    ctx.stroke();
  }

  /** The road is one thick stroke through the waypoints, so corners come out rounded. */
  private drawRoad(): void {
    const ctx = this.ctx;
    const points = ROAD_WAYPOINTS.map(cellCenter);
    const path = new Path2D();
    path.moveTo(points[0].x - CELL_SIZE / 2, points[0].y); // start at the left edge
    for (const p of points) path.lineTo(p.x, p.y);

    ctx.lineJoin = 'round';
    ctx.lineCap = 'butt';
    ctx.strokeStyle = C.roadEdge;
    ctx.lineWidth = CELL_SIZE * 0.92;
    ctx.stroke(path);
    ctx.strokeStyle = C.road;
    ctx.lineWidth = CELL_SIZE * 0.76;
    ctx.stroke(path);
    ctx.setLineDash([3, 9]);
    ctx.strokeStyle = C.roadDot;
    ctx.lineWidth = 3;
    ctx.stroke(path);
    ctx.setLineDash([]);
  }

  /** Small chevrons along each straight stretch showing which way enemies walk. */
  private drawDirectionArrows(): void {
    const ctx = this.ctx;
    const points = ROAD_WAYPOINTS.map(cellCenter);
    ctx.fillStyle = C.arrow;
    for (let i = 1; i < points.length; i++) {
      const a = points[i - 1];
      const b = points[i];
      const length = Math.hypot(b.x - a.x, b.y - a.y);
      if (length < CELL_SIZE * 2) continue;
      const angle = Math.atan2(b.y - a.y, b.x - a.x);
      ctx.save();
      ctx.translate((a.x + b.x) / 2, (a.y + b.y) / 2);
      ctx.rotate(angle);
      ctx.beginPath();
      ctx.moveTo(7, 0);
      ctx.lineTo(-5, -7);
      ctx.lineTo(-5, 7);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
  }

  private drawRock(col: number, row: number): void {
    const ctx = this.ctx;
    const x = col * CELL_SIZE;
    const y = row * CELL_SIZE;
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    ctx.beginPath();
    ctx.ellipse(x + 21, y + 32, 15, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = C.rockDark;
    ctx.beginPath();
    ctx.moveTo(x + 6, y + 31);
    ctx.lineTo(x + 10, y + 14);
    ctx.lineTo(x + 20, y + 7);
    ctx.lineTo(x + 31, y + 12);
    ctx.lineTo(x + 35, y + 31);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = C.rock;
    ctx.beginPath();
    ctx.moveTo(x + 9, y + 29);
    ctx.lineTo(x + 12, y + 15);
    ctx.lineTo(x + 20, y + 10);
    ctx.lineTo(x + 29, y + 14);
    ctx.lineTo(x + 32, y + 29);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = C.rockLight;
    ctx.beginPath();
    ctx.moveTo(x + 13, y + 17);
    ctx.lineTo(x + 20, y + 12);
    ctx.lineTo(x + 24, y + 15);
    ctx.lineTo(x + 16, y + 21);
    ctx.closePath();
    ctx.fill();
  }

  /** A dark cave mouth with a red banner: where enemies come from. */
  private drawSpawn(): void {
    const ctx = this.ctx;
    const x = SPAWN.col * CELL_SIZE;
    const y = SPAWN.row * CELL_SIZE;
    ctx.fillStyle = '#4a4f56';
    ctx.beginPath();
    ctx.moveTo(x, y + 40);
    ctx.lineTo(x, y + 4);
    ctx.quadraticCurveTo(x + 22, y - 4, x + 30, y + 40);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#1b1d21';
    ctx.beginPath();
    ctx.moveTo(x, y + 38);
    ctx.lineTo(x, y + 12);
    ctx.quadraticCurveTo(x + 16, y + 8, x + 22, y + 38);
    ctx.closePath();
    ctx.fill();
    // banner
    ctx.strokeStyle = '#3e2a18';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x + 32, y + 36);
    ctx.lineTo(x + 32, y + 2);
    ctx.stroke();
    ctx.fillStyle = '#c62828';
    ctx.beginPath();
    ctx.moveTo(x + 32, y + 3);
    ctx.lineTo(x + 40, y + 7);
    ctx.lineTo(x + 32, y + 11);
    ctx.closePath();
    ctx.fill();
  }

  /** A small castle keep: the thing the player defends. */
  private drawBase(): void {
    const ctx = this.ctx;
    const x = BASE.col * CELL_SIZE;
    const y = BASE.row * CELL_SIZE;
    ctx.fillStyle = 'rgba(0,0,0,0.2)';
    ctx.fillRect(x + 4, y + 34, 34, 5);
    ctx.fillStyle = '#9ca2aa';
    ctx.fillRect(x + 5, y + 12, 30, 25);
    // battlements
    for (let i = 0; i < 4; i++) ctx.fillRect(x + 5 + i * 8, y + 6, 6, 7);
    ctx.fillStyle = '#7a8088';
    ctx.fillRect(x + 5, y + 12, 30, 3);
    // gate
    ctx.fillStyle = '#5a3a22';
    ctx.beginPath();
    ctx.moveTo(x + 14, y + 37);
    ctx.lineTo(x + 14, y + 27);
    ctx.arc(x + 20, y + 27, 6, Math.PI, 0);
    ctx.lineTo(x + 26, y + 37);
    ctx.closePath();
    ctx.fill();
    // flag
    ctx.strokeStyle = '#3e2a18';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x + 20, y + 6);
    ctx.lineTo(x + 20, y - 6);
    ctx.stroke();
    ctx.fillStyle = '#1565c0';
    ctx.beginPath();
    ctx.moveTo(x + 20, y - 6);
    ctx.lineTo(x + 30, y - 2);
    ctx.lineTo(x + 20, y + 2);
    ctx.closePath();
    ctx.fill();
  }

  private drawGridLines(): void {
    const ctx = this.ctx;
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.06)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let col = 1; col < COLS; col++) {
      ctx.moveTo(col * CELL_SIZE + 0.5, 0);
      ctx.lineTo(col * CELL_SIZE + 0.5, BOARD_HEIGHT);
    }
    for (let row = 1; row < ROWS; row++) {
      ctx.moveTo(0, row * CELL_SIZE + 0.5);
      ctx.lineTo(BOARD_WIDTH, row * CELL_SIZE + 0.5);
    }
    ctx.stroke();
  }

  private drawHover({ cell, buildable }: NonNullable<Hover>): void {
    const ctx = this.ctx;
    const x = cell.col * CELL_SIZE;
    const y = cell.row * CELL_SIZE;
    ctx.fillStyle = buildable ? 'rgba(255, 255, 255, 0.28)' : 'rgba(211, 47, 47, 0.3)';
    ctx.fillRect(x, y, CELL_SIZE, CELL_SIZE);
    ctx.strokeStyle = buildable ? '#ffffff' : '#d32f2f';
    ctx.lineWidth = 2;
    ctx.strokeRect(x + 1, y + 1, CELL_SIZE - 2, CELL_SIZE - 2);
  }
}
