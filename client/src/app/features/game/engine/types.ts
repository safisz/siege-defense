// The vocabulary of the game: what exists, and what shape it has. Guide pages 8 and 10.
// Rule for all of engine/: no Angular, no DOM, no HTTP. Plain TypeScript only.

export type Phase = 'PREP' | 'WAVE' | 'PAUSED' | 'VICTORY' | 'DEFEAT';
export type GameMode = 'CLASSIC' | 'LABYRINTH';
export type TowerType = 'ARCHER' | 'CANNON' | 'ICE';
export type EnemyType = 'GRUNT' | 'RUNNER' | 'TANK' | 'BOSS';
export type TargetPriority = 'FIRST' | 'LAST' | 'STRONGEST' | 'WEAKEST';
export type EntityId = number;

// ---- Map ----
export type Terrain = 'GRASS' | 'ROAD' | 'SPAWN' | 'BASE' | 'ROCK';
/** Read as grid[row][col]: row first! */
export type Grid = Terrain[][];
/** A grid square, counted from 0 at the top left. */
export type GridPosition = { col: number; row: number };
/** A position in logical pixels on the 800 x 480 board. */
export type Point = { x: number; y: number };

// ---- Entities ----
export type Tower = GridPosition & {
  id: EntityId;
  type: TowerType;
  level: 1 | 2 | 3;
  nextFireTick: number;
  totalInvested: number;
  priority: TargetPriority;
};

export type Enemy = Point & {
  id: EntityId;
  type: EnemyType;
  hp: number;
  maxHp: number;
  waypointIndex: number;
  /** Distance travelled along the road, in logical pixels. */
  progress: number;
  slowUntilTick: number;
  spawnTick: number;
};

export type Projectile = Point & {
  id: EntityId;
  type: TowerType;
  sourceTowerId: EntityId;
  targetId: EntityId;
  damage: number;
  speed: number;
  splashRadius: number;
  slowTicks: number;
};

export type SpawnEvent = {
  /** Relative to the start of the wave. */
  tick: number;
  enemyType: EnemyType;
  /** Breaks ties when two events share a tick. */
  sequence: number;
};

// ---- The whole match ----
export type GameState = {
  tick: number;
  phase: Phase;
  /** Where to return to after PAUSED. */
  previousPhase?: 'PREP' | 'WAVE';
  seed: number;
  runId: string;
  mapId: string;
  mode: GameMode;
  rulesVersion: string;
  health: number;
  gold: number;
  wave: number;
  cleared: number;
  kills: number;
  nextId: number;
  /** null = no countdown (the first PREP). */
  prepTicks: number | null;
  towers: Tower[];
  enemies: Enemy[];
  projectiles: Projectile[];
  spawnQueue: SpawnEvent[];
  waveTick: number;
};

// ---- The only way the UI may ask for a change ----
export type Command =
  | { kind: 'BUILD'; col: number; row: number; tower: TowerType }
  | { kind: 'UPGRADE'; id: EntityId }
  | { kind: 'SELL'; id: EntityId }
  | { kind: 'START_WAVE' };
