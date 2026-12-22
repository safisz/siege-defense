# Ticket 1: enemy stats

**Goal:** write the enemy numbers as typed data. You will learn object types, union types and
`Record`, and why game balance lives in config instead of being scattered through the code.

## Read first (10 minutes)

1. `client/src/app/features/game/engine/types.ts`: find `EnemyType`.
2. `engine/config/rules.config.ts`: this is the style to copy.
3. Page 11 of the guide: the table of four enemies.

## Write

In `engine/config/enemies.config.ts`, replace `export {};` with:

1. A type `EnemyConfig` with four number fields: `hp`, `speed`, `gold`, `leak`.
2. A constant `ENEMIES` of type `Record<EnemyType, EnemyConfig>`, holding the guide's numbers.

Then create `enemies.config.spec.ts` beside it and test two facts from the guide. Copy the shape
of `engine/engine.spec.ts`.

## Experiment

- Delete the `BOSS` entry. What does TypeScript say, and how did it know?
- Misspell `GRUNT`. When do you find out: while typing, or while playing?

## Done when

- `npm test` and `npm run build` pass in `client`.
- You can explain in your own words what `Record<EnemyType, EnemyConfig>` promises.
