import { useCallback, useEffect, useRef, useState } from 'react';
import { soundEngine } from './audio';
import {
  COLLECTIBLE_SPECS,
  GRID_COLS,
  GRID_ROWS,
  PUP_BREEDS,
  PUP_COLLAR_COLORS,
  getLevelDefinition,
} from './levels';
import { renderFullGameFrame } from './renderer';
import type {
  ActiveEffectState,
  CollectibleItem,
  CollectibleType,
  Direction,
  FloatingCallout,
  FollowerSegment,
  GameHudSnapshot,
  GameState,
  LeaderBreed,
  MudObstacle,
  Particle,
  ResolutionPreset,
  ScenarioId,
} from './types';
import { CELL_SIZE } from './levels';

const HIGH_SCORE_KEY = 'sky_corre_high_score';
const DEFAULT_MAX_LIVES = 3;

function isOpposite(a: Direction, b: Direction): boolean {
  return (
    (a === 'UP' && b === 'DOWN') ||
    (a === 'DOWN' && b === 'UP') ||
    (a === 'LEFT' && b === 'RIGHT') ||
    (a === 'RIGHT' && b === 'LEFT')
  );
}

function directionDelta(dir: Direction): { dx: number; dy: number } {
  switch (dir) {
    case 'UP':
      return { dx: 0, dy: -1 };
    case 'DOWN':
      return { dx: 0, dy: 1 };
    case 'LEFT':
      return { dx: -1, dy: 0 };
    case 'RIGHT':
      return { dx: 1, dy: 0 };
  }
}

interface InternalEngineState {
  gameState: GameState;
  level: number;
  lives: number;
  maxLives: number;
  startScenario: ScenarioId;
  score: number;
  highScore: number;
  collectedInLevel: number;
  head: { x: number; y: number; prevX: number; prevY: number };
  direction: Direction;
  directionQueue: Direction[];
  followers: FollowerSegment[];
  pendingGrowth: number;
  collectibles: CollectibleItem[];
  obstacles: MudObstacle[];
  particles: Particle[];
  callouts: FloatingCallout[];
  activeEffect: ActiveEffectState | null;
  deathReason: string | null;
  lastCollectibleLabel: string | null;
  heartRecoveryActive: boolean;
  warpBeaconUntilMs: number;
  nextId: number;
  accumulatorMs: number;
  lastFrameMs: number;
  pendingImmediateStep: boolean;
}

function createInitialFollowers(count: number, cols = GRID_COLS, startX = 5, startY = 7): FollowerSegment[] {
  const result: FollowerSegment[] = [];
  for (let i = 0; i < count; i++) {
    const x = ((startX - 1 - i) % cols + cols) % cols;
    const y = startY;
    result.push({
      x,
      y,
      prevX: x,
      prevY: y,
      breed: PUP_BREEDS[i % PUP_BREEDS.length],
      collarColor: PUP_COLLAR_COLORS[i % PUP_COLLAR_COLORS.length],
    });
  }
  return result;
}

function computeAdaptiveGrid(
  stageSize: { width: number; height: number } | null,
  isPortrait: boolean
): { cols: number; rows: number } {
  const fallbackW =
    typeof window !== 'undefined' ? Math.max(240, window.innerWidth - 56) : isPortrait ? 340 : 1200;
  const fallbackH =
    typeof window !== 'undefined' ? Math.max(240, window.innerHeight - 12) : isPortrait ? 760 : 720;

  const w = stageSize && stageSize.width > 120 ? stageSize.width : fallbackW;
  const h = stageSize && stageSize.height > 120 ? stageSize.height : fallbackH;
  const aspect = Math.max(0.36, Math.min(2.4, w / h));
  const targetCells = 275;

  const cols = Math.max(10, Math.min(25, Math.round(Math.sqrt(targetCells * aspect))));
  const rows = Math.max(10, Math.min(26, Math.round(cols / aspect)));
  return { cols, rows };
}

export function useSnakeGame(
  canvasRef: React.RefObject<HTMLCanvasElement | null>,
  resolutionPreset: ResolutionPreset = 'auto',
  controllerBlocked = false,
  leaderBreed: LeaderBreed = 'poodle',
  isPortrait = false,
  stageSize: { width: number; height: number } | null = null
) {
  const { cols: gridCols, rows: gridRows } = computeAdaptiveGrid(stageSize, isPortrait);
  const gridDimsRef = useRef({ cols: gridCols, rows: gridRows });
  gridDimsRef.current = { cols: gridCols, rows: gridRows };

  const [selectedStartScenario, setSelectedStartScenario] = useState<ScenarioId>('garden');
  const [muted, setMuted] = useState(false);
  const [musicEnabled, setMusicEnabled] = useState(true);
  const [sfxEnabled, setSfxEnabled] = useState(true);
  const stepCounterRef = useRef(0);
  const resolutionRef = useRef<ResolutionPreset>(resolutionPreset);
  resolutionRef.current = resolutionPreset;
  const controllerBlockedRef = useRef<boolean>(controllerBlocked);
  controllerBlockedRef.current = controllerBlocked;
  const leaderBreedRef = useRef<LeaderBreed>(leaderBreed);
  leaderBreedRef.current = leaderBreed;

  const loadHighScore = (): number => {
    try {
      const saved = localStorage.getItem(HIGH_SCORE_KEY);
      return saved ? Math.max(0, parseInt(saved, 10) || 0) : 0;
    } catch {
      return 0;
    }
  };

  const engineRef = useRef<InternalEngineState>({
    gameState: 'TITLE_MENU',
    level: 1,
    lives: DEFAULT_MAX_LIVES,
    maxLives: DEFAULT_MAX_LIVES,
    startScenario: 'garden',
    score: 0,
    highScore: loadHighScore(),
    collectedInLevel: 0,
    head: { x: 4, y: 7, prevX: 4, prevY: 7 },
    direction: 'RIGHT',
    directionQueue: [],
    followers: createInitialFollowers(2, gridCols, 4, 7),
    pendingGrowth: 0,
    collectibles: [{ id: 1, type: 'bone', x: Math.min(11, gridCols - 2), y: 7, spawnedAt: 0 }],
    obstacles: [],
    particles: [],
    callouts: [],
    activeEffect: null,
    deathReason: null,
    lastCollectibleLabel: null,
    heartRecoveryActive: false,
    warpBeaconUntilMs: 0,
    nextId: 2,
    accumulatorMs: 0,
    lastFrameMs: 0,
    pendingImmediateStep: false,
  });

  const buildHudSnapshot = (eng: InternalEngineState): GameHudSnapshot => {
    const levelDef = getLevelDefinition(eng.level, eng.startScenario);
    const baseSpeed = 255 / levelDef.stepIntervalMs;
    const effectFactor =
      eng.activeEffect?.type === 'TURBO_DASH'
        ? 1.28
        : eng.activeEffect?.type === 'COZY_CALM'
          ? 0.78
          : 1;
    return {
      gameState: eng.gameState,
      score: eng.score,
      highScore: eng.highScore,
      level: eng.level,
      lives: eng.lives,
      maxLives: eng.maxLives,
      scenario: levelDef.scenario,
      levelTitle: levelDef.title,
      collectedInLevel: eng.collectedInLevel,
      targetInLevel: levelDef.targetItems,
      packCount: eng.followers.length + 1,
      speedMultiplier: Number((baseSpeed * effectFactor).toFixed(1)),
      activeEffect: eng.activeEffect,
      deathReason: eng.deathReason,
      lastCollectibleLabel: eng.lastCollectibleLabel,
    };
  };

  const [hud, setHud] = useState<GameHudSnapshot>(() => buildHudSnapshot(engineRef.current));

  const syncHud = useCallback(() => {
    setHud(buildHudSnapshot(engineRef.current));
  }, []);

  const isCellOccupied = (
    eng: InternalEngineState,
    x: number,
    y: number,
    includeCollectibles = true
  ): boolean => {
    if (eng.head.x === x && eng.head.y === y) return true;
    if (eng.followers.some((f) => f.x === x && f.y === y)) return true;
    if (eng.obstacles.some((o) => o.x === x && o.y === y)) return true;
    if (includeCollectibles && eng.collectibles.some((c) => c.x === x && c.y === y)) return true;
    return false;
  };

  const spawnMudObstacles = (eng: InternalEngineState, count: number): MudObstacle[] => {
    const { cols, rows } = gridDimsRef.current;
    const startX = Math.min(5, Math.max(3, Math.floor(cols * 0.32)));
    const startY = Math.floor(rows / 2);
    const placed: MudObstacle[] = [];
    let attempts = 0;
    while (placed.length < count && attempts < 400) {
      attempts++;
      const x = 1 + Math.floor(Math.random() * Math.max(1, cols - 2));
      const y = 1 + Math.floor(Math.random() * Math.max(1, rows - 2));

      // Keep starting lane & immediate area clear
      const nearStart = Math.abs(x - startX) <= 3 && Math.abs(y - startY) <= 2;
      const aheadLane = y === startY && x >= Math.max(1, startX - 2) && x <= Math.min(cols - 2, startX + 6);
      if (nearStart || aheadLane) continue;

      // Avoid clumping mud puddles directly next to each other
      const tooClose = placed.some(
        (m) => Math.abs(m.x - x) <= 1 && Math.abs(m.y - y) <= 1
      );
      if (tooClose) continue;

      if (isCellOccupied(eng, x, y, false)) continue;

      placed.push({
        id: eng.nextId++,
        x,
        y,
        seed: Math.random() * 10,
        variant: (placed.length % 3) as 0 | 1 | 2,
      });
    }
    return placed;
  };

  const pickCollectibleType = (specialChance: number, forceBone = false): CollectibleType => {
    if (forceBone || Math.random() > specialChance) return 'bone';
    const specials: CollectibleType[] = ['duck', 'frisbee', 'teddy'];
    return specials[Math.floor(Math.random() * specials.length)];
  };

  const spawnCollectible = (
    eng: InternalEngineState,
    forceBone = false,
    forcedType?: CollectibleType
  ): void => {
    const { cols, rows } = gridDimsRef.current;
    const levelDef = getLevelDefinition(eng.level, eng.startScenario);
    let attempts = 0;
    while (attempts < 300) {
      attempts++;
      const x = Math.floor(Math.random() * cols);
      const y = Math.floor(Math.random() * rows);
      if (isCellOccupied(eng, x, y, true)) continue;

      eng.collectibles.push({
        id: eng.nextId++,
        type: forcedType ?? pickCollectibleType(levelDef.specialSpawnChance, forceBone),
        x,
        y,
        spawnedAt: performance.now(),
      });
      return;
    }
  };

  const setupLevelBoard = (
    eng: InternalEngineState,
    levelNum: number,
    followerCount: number,
    scenarioChoice: ScenarioId
  ): void => {
    const { cols, rows } = gridDimsRef.current;
    const startX = Math.min(5, Math.max(3, Math.floor(cols * 0.32)));
    const startY = Math.floor(rows / 2);

    eng.level = levelNum;
    eng.startScenario = scenarioChoice;
    eng.collectedInLevel = 0;
    eng.head = { x: startX, y: startY, prevX: startX, prevY: startY };
    eng.direction = 'RIGHT';
    eng.directionQueue = [];
    eng.followers = createInitialFollowers(followerCount, cols, startX, startY);
    eng.pendingGrowth = 0;
    eng.collectibles = [];
    eng.obstacles = [];
    eng.particles = [];
    eng.callouts = [];
    eng.activeEffect = null;
    eng.deathReason = null;
    eng.warpBeaconUntilMs = 0;
    eng.accumulatorMs = 0;
    eng.pendingImmediateStep = false;

    const levelDef = getLevelDefinition(levelNum, scenarioChoice);
    eng.obstacles = spawnMudObstacles(eng, levelDef.mudCount);
    spawnCollectible(eng, true);
    if (levelNum >= 2) {
      spawnCollectible(eng, false);
    }
    if (eng.heartRecoveryActive && eng.lives < eng.maxLives) {
      spawnCollectible(eng, false, 'heart');
    }
  };

  // Ajustar entidades si cambia el tamaño o la orientación de la pantalla
  useEffect(() => {
    const eng = engineRef.current;
    if (eng.gameState === 'READY' && eng.collectedInLevel === 0) {
      setupLevelBoard(eng, eng.level, eng.followers.length, eng.startScenario);
      return;
    }
    const clampCoord = (v: number, max: number) => ((v % max) + max) % max;
    eng.head = {
      x: clampCoord(eng.head.x, gridCols),
      y: clampCoord(eng.head.y, gridRows),
      prevX: clampCoord(eng.head.prevX, gridCols),
      prevY: clampCoord(eng.head.prevY, gridRows),
    };
    eng.followers = eng.followers.map((f) => ({
      ...f,
      x: clampCoord(f.x, gridCols),
      y: clampCoord(f.y, gridRows),
      prevX: clampCoord(f.prevX, gridCols),
      prevY: clampCoord(f.prevY, gridRows),
    }));
    eng.obstacles = eng.obstacles.map((o) => ({
      ...o,
      x: Math.min(gridCols - 2, Math.max(1, o.x)),
      y: Math.min(gridRows - 2, Math.max(1, o.y)),
    }));
    eng.collectibles = eng.collectibles.map((c) => ({
      ...c,
      x: clampCoord(c.x, gridCols),
      y: clampCoord(c.y, gridRows),
    }));
  }, [gridCols, gridRows]);

  const startNewGame = useCallback(
    (scenarioOverride?: ScenarioId) => {
      const scenario = scenarioOverride ?? selectedStartScenario;
      if (scenarioOverride) {
        setSelectedStartScenario(scenarioOverride);
      }
      const eng = engineRef.current;
      eng.score = 0;
      eng.lives = DEFAULT_MAX_LIVES;
      eng.maxLives = DEFAULT_MAX_LIVES;
      eng.heartRecoveryActive = false;
      eng.lastCollectibleLabel = null;
      setupLevelBoard(eng, 1, 2, scenario);
      eng.gameState = 'READY';
      eng.lastFrameMs = performance.now();
      soundEngine.unlock();
      soundEngine.startMusic(scenario, 'playing');
      syncHud();
    },
    [selectedStartScenario, syncHud]
  );

  const previewScenarioOnMenu = useCallback(
    (scenario: ScenarioId) => {
      setSelectedStartScenario(scenario);
      const eng = engineRef.current;
      if (eng.gameState === 'TITLE_MENU') {
        setupLevelBoard(eng, 1, 2, scenario);
        soundEngine.unlock();
        soundEngine.startMusic(scenario, 'menu');
        syncHud();
      }
    },
    [syncHud]
  );

  const startNextLevel = useCallback(() => {
    const eng = engineRef.current;
    if (eng.gameState !== 'LEVEL_COMPLETE') return;
    const nextLvl = eng.level + 1;
    // Mantener manada manejable y dar 3 vidas frescas para intentar superar el nuevo nivel
    const carryFollowers = Math.min(eng.followers.length, 4);
    eng.lives = eng.maxLives;
    eng.heartRecoveryActive = false;
    setupLevelBoard(eng, nextLvl, carryFollowers, eng.startScenario);
    eng.gameState = 'READY';
    eng.lastFrameMs = performance.now();
    const nextDef = getLevelDefinition(nextLvl, eng.startScenario);
    soundEngine.unlock();
    soundEngine.startMusic(nextDef.scenario, 'playing');
    syncHud();
  }, [syncHud]);

  const retryCurrentLevel = useCallback(() => {
    const eng = engineRef.current;
    if (eng.gameState !== 'LIFE_LOST' || eng.lives <= 0) return;
    if (eng.lives === 1) {
      eng.heartRecoveryActive = true;
    }
    const carryFollowers = Math.min(eng.followers.length, 4);
    setupLevelBoard(eng, eng.level, carryFollowers, eng.startScenario);
    eng.gameState = 'READY';
    eng.lastFrameMs = performance.now();
    const currDef = getLevelDefinition(eng.level, eng.startScenario);
    soundEngine.unlock();
    soundEngine.startMusic(currDef.scenario, 'playing');
    syncHud();
  }, [syncHud]);

  const pauseGame = useCallback(() => {
    const eng = engineRef.current;
    if (eng.gameState !== 'PLAYING') return;
    const levelDef = getLevelDefinition(eng.level, eng.startScenario);
    eng.gameState = 'PAUSED';
    soundEngine.playPause(true);
    soundEngine.startMusic(levelDef.scenario, 'paused');
    syncHud();
  }, [syncHud]);

  const togglePause = useCallback(() => {
    const eng = engineRef.current;
    const levelDef = getLevelDefinition(eng.level, eng.startScenario);
    if (eng.gameState === 'PLAYING') {
      eng.gameState = 'PAUSED';
      soundEngine.playPause(true);
      soundEngine.startMusic(levelDef.scenario, 'paused');
      syncHud();
    } else if (eng.gameState === 'PAUSED') {
      eng.gameState = 'PLAYING';
      eng.lastFrameMs = performance.now();
      soundEngine.unlock();
      soundEngine.playPause(false);
      soundEngine.startMusic(
        levelDef.scenario,
        eng.activeEffect?.type === 'TURBO_DASH' ? 'turbo' : 'playing'
      );
      syncHud();
    }
  }, [syncHud]);

  const queueDirection = useCallback((nextDir: Direction) => {
    const eng = engineRef.current;
    if (eng.gameState === 'READY') {
      if (!isOpposite(nextDir, eng.direction)) {
        eng.direction = nextDir;
      }
      eng.directionQueue = [];
      eng.gameState = 'PLAYING';
      eng.pendingImmediateStep = true;
      eng.lastFrameMs = performance.now();
      eng.accumulatorMs = 0;
      const levelDef = getLevelDefinition(eng.level, eng.startScenario);
      soundEngine.unlock();
      soundEngine.playGameStart();
      soundEngine.startMusic(levelDef.scenario, 'playing');
      syncHud();
      return;
    }

    if (eng.gameState !== 'PLAYING') return;
    const lastPlanned =
      eng.directionQueue.length > 0
        ? eng.directionQueue[eng.directionQueue.length - 1]
        : eng.direction;

    if (nextDir === lastPlanned || isOpposite(nextDir, lastPlanned)) return;
    if (eng.directionQueue.length < 2) {
      eng.directionQueue.push(nextDir);
      soundEngine.playTurnWoosh();
    }
  }, [syncHud]);

  const toggleMute = useCallback(() => {
    soundEngine.unlock();
    setMuted((prev) => {
      const next = !prev;
      soundEngine.setMuted(next);
      return next;
    });
  }, []);

  const toggleMusic = useCallback(() => {
    soundEngine.unlock();
    setMusicEnabled((prev) => {
      const next = !prev;
      soundEngine.setMusicEnabled(next);
      return next;
    });
  }, []);

  const toggleSfx = useCallback(() => {
    soundEngine.unlock();
    setSfxEnabled((prev) => {
      const next = !prev;
      soundEngine.setSfxEnabled(next);
      if (next) {
        soundEngine.playMenuConfirm();
      }
      return next;
    });
  }, []);

  const returnToMenu = useCallback(() => {
    const eng = engineRef.current;
    eng.lives = DEFAULT_MAX_LIVES;
    eng.heartRecoveryActive = false;
    setupLevelBoard(eng, 1, 2, eng.startScenario);
    eng.gameState = 'TITLE_MENU';
    soundEngine.startMusic(eng.startScenario, 'menu');
    syncHud();
  }, [syncHud]);

  // Keyboard shortcuts during active gameplay
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (controllerBlockedRef.current) return;

      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }

      const eng = engineRef.current;
      if (eng.gameState !== 'PLAYING' && eng.gameState !== 'READY') {
        return;
      }

      switch (e.key) {
        case 'ArrowUp':
        case 'w':
        case 'W':
          e.preventDefault();
          queueDirection('UP');
          break;
        case 'ArrowDown':
        case 's':
        case 'S':
          e.preventDefault();
          queueDirection('DOWN');
          break;
        case 'ArrowLeft':
        case 'a':
        case 'A':
          e.preventDefault();
          queueDirection('LEFT');
          break;
        case 'ArrowRight':
        case 'd':
        case 'D':
          e.preventDefault();
          queueDirection('RIGHT');
          break;
        case ' ':
          e.preventDefault();
          togglePause();
          break;
        case 'r':
        case 'R':
          e.preventDefault();
          startNewGame();
          break;
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [queueDirection, startNewGame, togglePause]);

  // Main animation & physics loop
  useEffect(() => {
    let rafId = 0;

    const emitBurst = (
      eng: InternalEngineState,
      gridX: number,
      gridY: number,
      colors: string[],
      shape: Particle['shape'],
      count: number
    ) => {
      const cx = (gridX + 0.5) * CELL_SIZE;
      const cy = (gridY + 0.5) * CELL_SIZE;
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + Math.random() * 0.4;
        const speed = 45 + Math.random() * 85;
        eng.particles.push({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 0.65,
          maxLife: 0.65,
          color: colors[i % colors.length],
          size: 4 + Math.random() * 3,
          shape,
        });
      }
    };

    const addCallout = (
      eng: InternalEngineState,
      gridX: number,
      gridY: number,
      text: string,
      color: string,
      subtext?: string
    ) => {
      const { cols } = gridDimsRef.current;
      eng.callouts.push({
        x: Math.max(46, Math.min(cols * CELL_SIZE - 46, (gridX + 0.5) * CELL_SIZE)),
        y: Math.max(28, (gridY + 0.2) * CELL_SIZE),
        text,
        subtext,
        color,
        life: 1.05,
        maxLife: 1.05,
      });
    };

    const advanceOneStep = (eng: InternalEngineState, nowMs: number) => {
      if (eng.directionQueue.length > 0) {
        eng.direction = eng.directionQueue.shift()!;
      }

      const { cols, rows } = gridDimsRef.current;
      const { dx, dy } = directionDelta(eng.direction);
      // Continuidad de bordes y esquinas (teletransporte al extremo opuesto)
      const nextX = ((eng.head.x + dx) % cols + cols) % cols;
      const nextY = ((eng.head.y + dy) % rows + rows) % rows;

      // Mud puddle collision
      if (eng.obstacles.some((o) => o.x === nextX && o.y === nextY)) {
        eng.lives = Math.max(0, eng.lives - 1);
        if (eng.lives === 1) {
          eng.heartRecoveryActive = true;
        }
        eng.gameState = eng.lives > 0 ? 'LIFE_LOST' : 'GAME_OVER';
        eng.deathReason = '¡Splash! Chocaste con un charco de lodo.';
        emitBurst(eng, nextX, nextY, ['#5C3A21', '#7A5033', '#9A6B47'], 'circle', 14);
        addCallout(eng, nextX, nextY, '¡Splash!', '#7C2D12', 'Charco de lodo');
        soundEngine.playMudSplash();
        soundEngine.startMusic(getLevelDefinition(eng.level, eng.startScenario).scenario, 'paused');
        syncHud();
        return;
      }

      // Self collision (tail vacates unless growing)
      const bodyToCheck =
        eng.pendingGrowth > 0 ? eng.followers : eng.followers.slice(0, -1);
      if (bodyToCheck.some((f) => f.x === nextX && f.y === nextY)) {
        eng.lives = Math.max(0, eng.lives - 1);
        if (eng.lives === 1) {
          eng.heartRecoveryActive = true;
        }
        eng.gameState = eng.lives > 0 ? 'LIFE_LOST' : 'GAME_OVER';
        eng.deathReason = '¡Ups! Se enredó la fila de amigos perritos.';
        soundEngine.playMudSplash();
        soundEngine.startMusic(getLevelDefinition(eng.level, eng.startScenario).scenario, 'paused');
        syncHud();
        return;
      }

      // Save previous head position & move head
      const oldHeadX = eng.head.x;
      const oldHeadY = eng.head.y;
      const wrappedEdge =
        Math.abs(nextX - oldHeadX) > 1 || Math.abs(nextY - oldHeadY) > 1;
      eng.head.prevX = oldHeadX;
      eng.head.prevY = oldHeadY;
      eng.head.x = nextX;
      eng.head.y = nextY;

      if (wrappedEdge) {
        eng.warpBeaconUntilMs = nowMs + 1150;
        soundEngine.playEdgeWarp();
        emitBurst(eng, nextX, nextY, ['#FBBF24', '#FFFFFF', '#38BDF8'], 'star', 8);
      } else {
        stepCounterRef.current += 1;
        soundEngine.playPawStep(stepCounterRef.current);
      }

      // Save tail coordinates in case we grow
      const tailBefore =
        eng.followers.length > 0
          ? { ...eng.followers[eng.followers.length - 1] }
          : {
              x: oldHeadX,
              y: oldHeadY,
              prevX: oldHeadX,
              prevY: oldHeadY,
              breed: PUP_BREEDS[0],
              collarColor: PUP_COLLAR_COLORS[0],
            };

      // Move followers forward
      let leadX = oldHeadX;
      let leadY = oldHeadY;
      for (let i = 0; i < eng.followers.length; i++) {
        const seg = eng.followers[i];
        seg.prevX = seg.x;
        seg.prevY = seg.y;
        const currX = seg.x;
        const currY = seg.y;
        seg.x = leadX;
        seg.y = leadY;
        leadX = currX;
        leadY = currY;
      }

      if (eng.pendingGrowth > 0) {
        const idx = eng.followers.length;
        eng.followers.push({
          x: tailBefore.x,
          y: tailBefore.y,
          prevX: tailBefore.x,
          prevY: tailBefore.y,
          breed: PUP_BREEDS[idx % PUP_BREEDS.length],
          collarColor: PUP_COLLAR_COLORS[idx % PUP_COLLAR_COLORS.length],
        });
        eng.pendingGrowth -= 1;
      }

      // Check collectible pickup
      const hitIdx = eng.collectibles.findIndex((c) => c.x === nextX && c.y === nextY);
      if (hitIdx !== -1) {
        const picked = eng.collectibles[hitIdx];
        eng.collectibles.splice(hitIdx, 1);

        const spec = COLLECTIBLE_SPECS[picked.type];
        const multiplier = eng.activeEffect?.type === 'TURBO_DASH' ? 2 : 1;
        let gainedPoints = spec.points * multiplier;
        eng.pendingGrowth += spec.growth;
        eng.lastCollectibleLabel = spec.name;

        if (picked.type === 'heart') {
          eng.lives = Math.min(eng.maxLives, eng.lives + 1);
          if (eng.lives >= eng.maxLives) {
            eng.heartRecoveryActive = false;
          }
          soundEngine.playHeartPickup();
          emitBurst(eng, nextX, nextY, ['#FB7185', '#E11D48', '#FDE68A'], 'heart', 14);
          addCallout(eng, nextX, nextY, '¡+1 Vida!', '#BE123C', `${eng.lives}/${eng.maxLives} vidas`);
        } else {
          eng.collectedInLevel += 1;

          if (picked.type === 'bone') {
            soundEngine.playEatBone();
            emitBurst(eng, nextX, nextY, ['#FEF08A', '#FFFFFF', '#F59E0B'], 'star', 8);
            addCallout(eng, nextX, nextY, `+${gainedPoints}`, '#92400E');
          } else if (picked.type === 'duck') {
            gainedPoints += 15 * multiplier;
            eng.activeEffect = {
              type: 'BARK_JOY',
              label: '¡Guau feliz!',
              expiresAt: nowMs + 2600,
              durationMs: 2600,
            };
            soundEngine.playHappyBark();
            emitBurst(eng, nextX, nextY, ['#FACC15', '#F97316', '#FEF08A'], 'star', 14);
            addCallout(eng, nextX, nextY, '¡Guau! ¡Cuac!', '#B45309', `+${gainedPoints} pts`);
          } else if (picked.type === 'frisbee') {
            eng.activeEffect = {
              type: 'TURBO_DASH',
              label: 'Turbo x2',
              expiresAt: nowMs + 4500,
              durationMs: 4500,
            };
            soundEngine.playTurboDash();
            soundEngine.startMusic(getLevelDefinition(eng.level, eng.startScenario).scenario, 'turbo');
            emitBurst(eng, nextX, nextY, ['#EF4444', '#2563EB', '#FACC15'], 'star', 14);
            addCallout(eng, nextX, nextY, '¡Acelerón x2!', '#1D4ED8', `+${gainedPoints} pts`);
          } else if (picked.type === 'teddy') {
            eng.activeEffect = {
              type: 'COZY_CALM',
              label: 'Paso tranquilo',
              expiresAt: nowMs + 5000,
              durationMs: 5000,
            };
            soundEngine.playCozyTeddy();
            soundEngine.startMusic(getLevelDefinition(eng.level, eng.startScenario).scenario, 'playing');
            emitBurst(eng, nextX, nextY, ['#F43F5E', '#FB7185', '#FDE68A'], 'heart', 12);
            addCallout(eng, nextX, nextY, '¡Osito! +2 amigos', '#BE123C', `+${gainedPoints} pts`);
          }

          const totalAfterPickup = eng.followers.length + eng.pendingGrowth + 1;
          if (totalAfterPickup % 5 === 0) {
            soundEngine.playComboMilestone();
          }
        }

        eng.score += gainedPoints;
        if (eng.score > eng.highScore) {
          eng.highScore = eng.score;
          try {
            localStorage.setItem(HIGH_SCORE_KEY, String(eng.highScore));
          } catch {
            // Ignore storage errors
          }
        }

        const levelDef = getLevelDefinition(eng.level, eng.startScenario);
        if (eng.collectedInLevel >= levelDef.targetItems) {
          eng.gameState = 'LEVEL_COMPLETE';
          soundEngine.playLevelComplete();
          soundEngine.startMusic(levelDef.scenario, 'paused');
          syncHud();
          return;
        }

        // Mantener al menos un objeto de nivel y, si está recuperando vidas desde 1, otro corazón
        if (!eng.collectibles.some((c) => c.type !== 'heart')) {
          spawnCollectible(eng, false);
        }
        if (
          eng.level >= 2 &&
          eng.collectibles.filter((c) => c.type !== 'heart').length < 2 &&
          Math.random() < 0.45
        ) {
          spawnCollectible(eng, false);
        }
        if (
          eng.heartRecoveryActive &&
          eng.lives < eng.maxLives &&
          !eng.collectibles.some((c) => c.type === 'heart')
        ) {
          spawnCollectible(eng, false, 'heart');
        }

        syncHud();
      }
    };

    const tick = (nowMs: number) => {
      const eng = engineRef.current;
      if (!eng.lastFrameMs) eng.lastFrameMs = nowMs;
      const dtMs = Math.min(50, nowMs - eng.lastFrameMs);
      eng.lastFrameMs = nowMs;
      const dtSec = dtMs / 1000;

      // Clear expired special effect
      if (eng.activeEffect && nowMs >= eng.activeEffect.expiresAt) {
        const wasTurbo = eng.activeEffect.type === 'TURBO_DASH';
        eng.activeEffect = null;
        if (wasTurbo && eng.gameState === 'PLAYING') {
          soundEngine.startMusic(getLevelDefinition(eng.level, eng.startScenario).scenario, 'playing');
        }
        syncHud();
      }

      // Update particles & floating callouts
      eng.particles = eng.particles
        .map((p) => ({
          ...p,
          x: p.x + p.vx * dtSec,
          y: p.y + p.vy * dtSec,
          life: p.life - dtSec,
        }))
        .filter((p) => p.life > 0);

      eng.callouts = eng.callouts
        .map((c) => ({
          ...c,
          y: c.y - 26 * dtSec,
          life: c.life - dtSec,
        }))
        .filter((c) => c.life > 0);

      const levelDef = getLevelDefinition(eng.level, eng.startScenario);
      const speedMod =
        eng.activeEffect?.type === 'TURBO_DASH'
          ? 0.78
          : eng.activeEffect?.type === 'COZY_CALM'
            ? 1.28
            : 1;
      const effectiveStepMs = levelDef.stepIntervalMs * speedMod;

      if (eng.gameState === 'PLAYING') {
        if (eng.pendingImmediateStep) {
          eng.pendingImmediateStep = false;
          eng.accumulatorMs = effectiveStepMs;
        } else {
          eng.accumulatorMs += dtMs;
        }
        while (eng.accumulatorMs >= effectiveStepMs && eng.gameState === 'PLAYING') {
          eng.accumulatorMs -= effectiveStepMs;
          advanceOneStep(eng, nowMs);
        }
      }

      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          const preset = resolutionRef.current;
          const renderScale =
            preset === '1x'
              ? 1
              : preset === '2x'
                ? 2
                : preset === '3x'
                  ? 3
                  : Math.max(window.devicePixelRatio || 1, 1.5);

          const { cols, rows } = gridDimsRef.current;
          const logicalW = cols * CELL_SIZE;
          const logicalH = rows * CELL_SIZE;
          const targetW = Math.round(logicalW * renderScale);
          const targetH = Math.round(logicalH * renderScale);

          if (canvas.width !== targetW || canvas.height !== targetH) {
            canvas.width = targetW;
            canvas.height = targetH;
          }
          ctx.save();
          ctx.scale(renderScale, renderScale);

          const progress =
            eng.gameState === 'PLAYING' ? eng.accumulatorMs / effectiveStepMs : 1;

          renderFullGameFrame(ctx, {
            scenario: levelDef.scenario,
            leaderBreed: leaderBreedRef.current,
            gridCols: cols,
            gridRows: rows,
            head: eng.head,
            direction: eng.direction,
            followers: eng.followers,
            collectibles: eng.collectibles,
            obstacles: eng.obstacles,
            particles: eng.particles,
            callouts: eng.callouts,
            activeEffect: eng.activeEffect,
            warpBeaconUntilMs: eng.warpBeaconUntilMs,
            progress,
            timeMs: nowMs,
          });
          ctx.restore();
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [canvasRef, syncHud]);

  return {
    hud,
    gridCols,
    gridRows,
    selectedStartScenario,
    muted,
    musicEnabled,
    sfxEnabled,
    startNewGame,
    startNextLevel,
    retryCurrentLevel,
    pauseGame,
    togglePause,
    queueDirection,
    toggleMute,
    toggleMusic,
    toggleSfx,
    previewScenarioOnMenu,
    returnToMenu,
  };
}
