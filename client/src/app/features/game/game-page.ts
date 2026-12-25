import { afterNextRender, Component, effect, ElementRef, signal, viewChild } from '@angular/core';
import { RouterLink } from '@angular/router';
import { STARTING_GOLD, STARTING_HEALTH, TOTAL_WAVES } from './engine/config/rules.config';
import { buildGrid, canBuild, pointToCell } from './engine/map';
import { TowerType } from './engine/types';
import { BOARD_HEIGHT, BOARD_WIDTH, CanvasRenderer, Hover } from './services/canvas-renderer';

// This page only arranges the screen. Game rules belong in engine/.
@Component({
  selector: 'app-game-page',
  imports: [RouterLink],
  template: `
    <div class="screen">
      <h1 class="visually-hidden">Game</h1>
      <header class="hud">
        <a class="btn ghost" routerLink="/">&larr; Menu</a>
        <div class="stats">
          <span class="stat" title="Castle health"><span class="icon">&#10084;</span>{{ health }}</span>
          <span class="stat" title="Gold"><span class="icon gold">&#9679;</span>{{ gold }}</span>
          <span class="stat" title="Wave">Wave {{ wave }} / {{ totalWaves }}</span>
        </div>
        <button class="btn primary" disabled title="Waves arrive in Phase 4">Start wave</button>
      </header>

      <div class="board">
        <canvas
          #board
          [style.aspect-ratio]="boardWidth + ' / ' + boardHeight"
          (mousemove)="onMouseMove($event)"
          (mouseleave)="hover.set(null)"
        ></canvas>
      </div>

      <footer class="towers">
        @for (t of towers; track t.type) {
          <button class="tower" disabled [title]="t.name + ' (coming in Phase 3)'">
            <span class="swatch" [style.background]="t.color"></span>
            <span class="name">{{ t.name }}</span>
          </button>
        }
        <p class="hint">Hover a square: white means you can build there, red means you can't.</p>
      </footer>
    </div>
  `,
  styles: `
    :host {
      display: block;
      min-height: 100vh;
      background: radial-gradient(ellipse at top, #3b4a2f 0%, #1d2418 70%);
      color: #f5f0e6;
      font-family: 'Trebuchet MS', 'Segoe UI', sans-serif;
    }

    .screen {
      box-sizing: border-box;
      min-height: 100vh;
      max-width: 1200px;
      margin: 0 auto;
      padding: 12px 16px;
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    /* Read by screen readers, not shown on screen. */
    .visually-hidden {
      position: absolute;
      width: 1px;
      height: 1px;
      overflow: hidden;
      clip-path: inset(50%);
      white-space: nowrap;
    }

    .hud,
    .towers {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 10px 14px;
      background: rgba(30, 22, 14, 0.75);
      border: 2px solid #6d4c2f;
      border-radius: 12px;
    }

    .hud {
      justify-content: space-between;
    }

    .stats {
      display: flex;
      gap: 24px;
      font-size: 1.25rem;
      font-weight: 700;
    }

    .stat {
      display: inline-flex;
      align-items: center;
      gap: 6px;
    }

    .icon {
      color: #e53935;
    }

    .icon.gold {
      color: #ffd54f;
    }

    .board {
      flex: 1;
      display: flex;
      align-items: center;
      justify-content: center;
      min-height: 0;
    }

    canvas {
      display: block;
      /* as wide as fits, but never taller than the space between the bars */
      width: min(100%, calc((100vh - 190px) * 5 / 3));
      border: 4px solid #6d4c2f;
      border-radius: 10px;
      box-shadow: 0 10px 30px rgba(0, 0, 0, 0.5);
      cursor: crosshair;
    }

    .btn {
      padding: 8px 16px;
      font: inherit;
      font-weight: 700;
      border-radius: 8px;
      text-decoration: none;
      cursor: pointer;
    }

    .btn.ghost {
      color: #f5f0e6;
      background: transparent;
      border: 2px solid #8a6a3f;
    }

    .btn.primary {
      color: #fff;
      background: #d32f2f;
      border: 2px solid #7f1d1d;
    }

    .btn:disabled,
    .tower:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }

    .tower {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 8px 14px;
      font: inherit;
      font-weight: 700;
      color: #f5f0e6;
      background: #3e2a18;
      border: 2px solid #8a6a3f;
      border-radius: 8px;
    }

    .swatch {
      width: 18px;
      height: 18px;
      border-radius: 4px;
    }

    .hint {
      margin: 0 0 0 auto;
      font-size: 0.85rem;
      opacity: 0.75;
    }
  `,
})
export class GamePage {
  protected readonly boardWidth = BOARD_WIDTH;
  protected readonly boardHeight = BOARD_HEIGHT;

  // Starting values until the engine owns GameState (Phase 2).
  protected readonly health = STARTING_HEALTH;
  protected readonly gold = STARTING_GOLD;
  protected readonly wave = 0;
  protected readonly totalWaves = TOTAL_WAVES;

  protected readonly towers: { type: TowerType; name: string; color: string }[] = [
    { type: 'ARCHER', name: 'Archer', color: '#2e7d32' },
    { type: 'CANNON', name: 'Cannon', color: '#424242' },
    { type: 'ICE', name: 'Ice', color: '#4fc3f7' },
  ];

  protected readonly hover = signal<Hover>(null);

  private readonly grid = buildGrid();
  private readonly canvas = viewChild.required<ElementRef<HTMLCanvasElement>>('board');
  private renderer?: CanvasRenderer;

  constructor() {
    afterNextRender(() => {
      this.renderer = new CanvasRenderer(this.canvas().nativeElement);
      this.renderer.draw(this.grid, this.hover());
    });
    // Redraw whenever the hovered square changes.
    effect(() => {
      const hover = this.hover();
      this.renderer?.draw(this.grid, hover);
    });
  }

  protected onMouseMove(event: MouseEvent): void {
    // The canvas is scaled by CSS, so convert screen pixels back to the 800 x 480 board.
    // offsetX/Y and clientWidth/Height are measured inside the border.
    const canvas = event.target as HTMLCanvasElement;
    const cell = pointToCell({
      x: (event.offsetX / canvas.clientWidth) * BOARD_WIDTH,
      y: (event.offsetY / canvas.clientHeight) * BOARD_HEIGHT,
    });
    const current = this.hover();
    if (cell?.col === current?.cell.col && cell?.row === current?.cell.row) return;
    this.hover.set(cell ? { cell, buildable: canBuild(this.grid, cell) } : null);
  }
}
