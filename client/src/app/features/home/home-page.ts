import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-home-page',
  imports: [RouterLink],
  template: `
    <main class="home">
      <h1 class="title">Siege Defense</h1>
      <a class="play" routerLink="/play">Play</a>
    </main>
  `,
  styles: `
    .home {
      position: relative;
      min-height: 100vh;
      display: grid;
      place-items: center; /* play button sits dead centre */
      background:
        radial-gradient(ellipse at center, rgba(0, 0, 0, 0) 45%, rgba(0, 0, 0, 0.35) 100%),
        url('/home-bg.webp') center / cover no-repeat;
      overflow: hidden;
      font-family: 'Trebuchet MS', 'Segoe UI', sans-serif;
    }

    .title {
      position: absolute;
      top: 6vh;
      left: 50%;
      transform: translateX(-50%);
      margin: 0;
      white-space: nowrap;
      font-size: clamp(2.5rem, 8vw, 6rem);
      font-weight: 900;
      letter-spacing: 0.04em;
      text-transform: uppercase;
      color: #ffd54f;
      -webkit-text-stroke: 3px #3e2a18;
      text-shadow:
        0 6px 0 #3e2a18,
        0 12px 24px rgba(0, 0, 0, 0.45);
    }

    .play {
      position: relative;
      padding: 0.6em 2.2em;
      font-size: clamp(1.5rem, 3.5vw, 2.5rem);
      font-weight: 900;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      text-decoration: none;
      color: #fff;
      background: #d32f2f;
      border: 4px solid #7f1d1d;
      border-radius: 14px;
      box-shadow:
        0 8px 0 #7f1d1d,
        0 14px 30px rgba(0, 0, 0, 0.45);
      text-shadow: 0 3px 0 rgba(0, 0, 0, 0.35);
      transition: transform 0.1s ease, box-shadow 0.1s ease, filter 0.15s ease;
    }

    .play:hover {
      filter: brightness(1.1);
      transform: translateY(-2px);
    }

    .play:active {
      transform: translateY(6px);
      box-shadow:
        0 2px 0 #7f1d1d,
        0 6px 14px rgba(0, 0, 0, 0.4);
    }

    .play:focus-visible {
      outline: 4px solid #ffd54f;
      outline-offset: 6px;
    }
  `,
})
export class HomePage {}
