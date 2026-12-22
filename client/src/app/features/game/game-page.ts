import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

// Phase 2: the 800 x 480 canvas goes here.
// This page only arranges components. Game rules belong in engine/.
@Component({
  selector: 'app-game-page',
  imports: [RouterLink],
  template: `
    <h1>Game</h1>
    <p>Nothing to play yet. The canvas arrives in Phase 2.</p>
    <a routerLink="/">Home</a>
  `,
})
export class GamePage {}
