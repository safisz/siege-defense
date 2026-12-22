import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-home-page',
  imports: [RouterLink],
  template: `
    <h1>Siege Defense</h1>
    <a routerLink="/play">Play</a>
  `,
})
export class HomePage {}
