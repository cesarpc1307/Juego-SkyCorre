/**
 * CAPA 1: Modelo de Datos y Tipos del Juego
 * Define la máquina de estados, escenarios, personajes, coleccionables y efectos.
 */

export type GameState =
  | 'TITLE_MENU'
  | 'READY'
  | 'PLAYING'
  | 'PAUSED'
  | 'LIFE_LOST'
  | 'LEVEL_COMPLETE'
  | 'GAME_OVER';

export type ScenarioId = 'garden' | 'park' | 'beach';

export type Direction = 'UP' | 'DOWN' | 'LEFT' | 'RIGHT';

export type CollectibleType = 'bone' | 'duck' | 'frisbee' | 'teddy' | 'heart';

export type PupBreed = 'spotted' | 'golden' | 'chocolate' | 'terrier' | 'corgi';

export type LeaderBreed = 'poodle' | 'golden' | 'husky' | 'pug' | 'corgi' | 'hound';

export type SpecialEffectType = 'NONE' | 'BARK_JOY' | 'TURBO_DASH' | 'COZY_CALM';

export interface GridPoint {
  x: number;
  y: number;
}

export interface FollowerSegment extends GridPoint {
  prevX: number;
  prevY: number;
  breed: PupBreed;
  collarColor: string;
}

export interface CollectibleItem extends GridPoint {
  id: number;
  type: CollectibleType;
  spawnedAt: number;
}

export interface MudObstacle extends GridPoint {
  id: number;
  seed: number;
  variant: 0 | 1 | 2;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  size: number;
  shape: 'circle' | 'star' | 'heart' | 'drop';
}

export interface FloatingCallout {
  x: number;
  y: number;
  text: string;
  subtext?: string;
  color: string;
  life: number;
  maxLife: number;
}

export interface ScenarioPalette {
  id: ScenarioId;
  name: string;
  subtitle: string;
  tileA: string;
  tileB: string;
  borderFrame: string;
  borderAccent: string;
  ambientGlow: string;
  calloutColor: string;
  mudRim: string;
  mudFill: string;
  mudHighlight: string;
}

export interface LevelDefinition {
  level: number;
  scenario: ScenarioId;
  title: string;
  stepIntervalMs: number;
  targetItems: number;
  mudCount: number;
  specialSpawnChance: number;
}

export interface ActiveEffectState {
  type: SpecialEffectType;
  label: string;
  expiresAt: number;
  durationMs: number;
}

export interface GameHudSnapshot {
  gameState: GameState;
  score: number;
  highScore: number;
  level: number;
  lives: number;
  maxLives: number;
  scenario: ScenarioId;
  levelTitle: string;
  collectedInLevel: number;
  targetInLevel: number;
  packCount: number;
  speedMultiplier: number;
  activeEffect: ActiveEffectState | null;
  deathReason: string | null;
  lastCollectibleLabel: string | null;
}

export type ResolutionPreset = 'auto' | '1x' | '2x' | '3x';

export interface ScoreRecord {
  id: string;
  playerName: string;
  score: number;
  level: number;
  scenario: string;
  packCount: number;
  playedAt: string;
}

export interface LocalPlayerProfile {
  name: string;
  bestScore: number;
  bestLevel: number;
  gamesPlayed: number;
  lastPlayedAt: string;
}
