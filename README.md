# Siege Defense

A browser tower defense game, built to learn how software fits together.

**Stack:** Angular 21, HTML Canvas, TypeScript, NestJS 12, and MongoDB Atlas (from Phase 5).

## Run it

You need Git and Node.js 22.12 or newer. Install once:

```
cd client
npm ci
cd ../server
npm ci
```

Then use two terminals, both starting from this folder:

| Terminal | Commands | Opens |
| --- | --- | --- |
| Client | `cd client`, `npm start` | http://localhost:4200 |
| Server | `cd server`, `npm run start:dev` | http://localhost:3000/api/health |

In either app, `npm test` runs the tests and `npm run build` checks that it compiles.

If `npm install` fails with `Cannot read properties of null (reading 'edgesOut')`, that is a bug
in npm 10. Run `npx npm@11 install <package>` instead.

## Architecture

```
click -> Angular UI -> Command -> ENGINE -> new GameState -> Canvas draws it
                                 (pure TypeScript)
Phase 5+:  Angular -> HTTP /api -> NestJS -> MongoDB
```

| Part | Its job | Never put here |
| --- | --- | --- |
| UI: `client/src/app/features` | Pages, buttons, HUD, drawing | Damage, pathfinding, game rules |
| Engine: `features/game/engine` | All game rules and state | Angular, DOM, HTTP |
| API: `server/src` | Accounts, saves, results | Rendering, trusting the browser's score |
| Database | Finished results, saves | Every frame, plaintext passwords |

The engine is kept pure so it can be tested in milliseconds, and so the server can later run
the same code to verify scores. That is when it moves to `packages/game-engine`.

