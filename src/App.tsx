import { useCallback, useEffect, useRef, useState } from 'react';
import { ArtGalleryView } from './components/ArtGalleryView';
import { CoverScreen } from './components/CoverScreen';
import { GameBoardView } from './components/GameBoardView';
import { HubMenuView } from './components/HubMenuView';
import { LayersAndLevelsView } from './components/LayersAndLevelsView';
import { ScoreboardModal } from './components/ScoreboardModal';
import { SettingsModal } from './components/SettingsModal';
import { LEADER_BREEDS } from './game/levels';
import { SCENARIOS } from './game/scenarios';
import type {
  LeaderBreed,
  LocalPlayerProfile,
  ResolutionPreset,
  ScenarioId,
  ScoreRecord,
} from './game/types';
import { soundEngine } from './game/audio';
import { useControllerNavigation } from './game/useControllerNavigation';
import { useSnakeGame } from './game/useSnakeGame';

type AppStage = 'cover' | 'hub' | 'game';
type HubSubView = 'home' | 'art' | 'layers';
type OverlayId = 'settings' | 'scoreboard' | 'exitConfirm';

const STORAGE_PLAYER_KEY = 'sky_corre_player_name';
const STORAGE_RECENT_PLAYERS_KEY = 'sky_corre_recent_players';
const STORAGE_LOCAL_PROFILES_KEY = 'sky_corre_local_profiles';
const STORAGE_LOCAL_SCORES_KEY = 'sky_corre_local_scores';
const STORAGE_RESOLUTION_KEY = 'sky_corre_resolution_preset';
const STORAGE_LEADER_BREED_KEY = 'sky_corre_leader_breed';

function readStorageString(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function readStorageJson<T>(key: string, fallback: T): T {
  try {
    const raw = readStorageString(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function saveStorageJson(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota or private mode restrictions
  }
}

export default function App() {
  const [appStage, setAppStage] = useState<AppStage>('cover');
  const [hubSubView, setHubSubView] = useState<HubSubView>('home');
  const [overlayStack, setOverlayStack] = useState<OverlayId[]>([]);

  const [playerName, setPlayerName] = useState<string>(
    () => readStorageString(STORAGE_PLAYER_KEY) || ''
  );
  const [recentPlayers, setRecentPlayers] = useState<string[]>(() =>
    readStorageJson<string[]>(STORAGE_RECENT_PLAYERS_KEY, [])
  );
  const [localProfiles, setLocalProfiles] = useState<LocalPlayerProfile[]>(() =>
    readStorageJson<LocalPlayerProfile[]>(STORAGE_LOCAL_PROFILES_KEY, [])
  );
  const [localScores, setLocalScores] = useState<ScoreRecord[]>(() =>
    readStorageJson<ScoreRecord[]>(STORAGE_LOCAL_SCORES_KEY, [])
  );

  const [resolutionPreset, setResolutionPreset] = useState<ResolutionPreset>(() => {
    const saved = readStorageString(STORAGE_RESOLUTION_KEY);
    if (saved === '1x' || saved === '2x' || saved === '3x' || saved === 'auto') {
      return saved;
    }
    return 'auto';
  });

  const [leaderBreed, setLeaderBreed] = useState<LeaderBreed>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_LEADER_BREED_KEY) as LeaderBreed | null;
      if (saved && LEADER_BREEDS.includes(saved)) {
        return saved;
      }
      return 'poodle';
    } catch {
      return 'poodle';
    }
  });

  const [isPortrait, setIsPortrait] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerHeight > window.innerWidth : false
  );
  const [gameStageSize, setGameStageSize] = useState<{ width: number; height: number } | null>(
    null
  );

  const handleStageResize = useCallback((width: number, height: number) => {
    setGameStageSize((prev) =>
      prev && Math.abs(prev.width - width) < 4 && Math.abs(prev.height - height) < 4
        ? prev
        : { width, height }
    );
  }, []);

  useEffect(() => {
    const updateOrientation = () => {
      setIsPortrait(window.innerHeight > window.innerWidth);
    };
    updateOrientation();
    window.addEventListener('resize', updateOrientation);
    window.addEventListener('orientationchange', updateOrientation);
    return () => {
      window.removeEventListener('resize', updateOrientation);
      window.removeEventListener('orientationchange', updateOrientation);
    };
  }, []);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const currentRunIdRef = useRef<string | null>(null);
  const countedRunIdsRef = useRef<Set<string>>(new Set());

  const topOverlay = overlayStack[overlayStack.length - 1] ?? null;
  const hasModalOpen = overlayStack.length > 0;
  const settingsOpen = overlayStack.includes('settings');
  const scoreboardOpen = overlayStack.includes('scoreboard');
  const exitConfirmOpen = topOverlay === 'exitConfirm';

  const pushOverlay = useCallback((id: OverlayId) => {
    setOverlayStack((prev) => (prev[prev.length - 1] === id ? prev : [...prev, id]));
  }, []);

  const popOverlay = useCallback(() => {
    setOverlayStack((prev) => prev.slice(0, -1));
  }, []);

  const clearOverlays = useCallback(() => {
    setOverlayStack([]);
  }, []);

  const {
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
  } = useSnakeGame(
    canvasRef,
    resolutionPreset,
    hasModalOpen || appStage !== 'game',
    leaderBreed,
    isPortrait,
    gameStageSize
  );

  const [audioUnlocked, setAudioUnlocked] = useState<boolean>(() => soundEngine.isUnlocked());

  useEffect(() => {
    return soundEngine.subscribeUnlock(setAudioUnlocked);
  }, []);

  // Desbloquear música y audio al primer gesto válido
  useEffect(() => {
    let active = true;
    const events: (keyof WindowEventMap)[] = [
      'pointerdown',
      'mousedown',
      'touchstart',
      'touchend',
      'click',
      'keydown',
    ];

    const cleanup = () => {
      events.forEach((evt) => window.removeEventListener(evt, tryUnlock, true));
    };

    const tryUnlock = () => {
      void soundEngine.unlock().then((ok) => {
        if (ok && active) {
          cleanup();
        }
      });
    };

    events.forEach((evt) => window.addEventListener(evt, tryUnlock, { capture: true, passive: true }));
    return () => {
      active = false;
      cleanup();
    };
  }, []);

  const handleExitToHub = useCallback(() => {
    clearOverlays();
    returnToMenu();
    setAppStage('hub');
    setHubSubView('home');
  }, [clearOverlays, returnToMenu]);

  const handleRequestExitPrompt = useCallback(() => {
    if (hud.gameState === 'PLAYING') {
      pauseGame();
    }
    pushOverlay('exitConfirm');
  }, [hud.gameState, pauseGame, pushOverlay]);

  const handleCancelExitPrompt = useCallback(() => {
    setOverlayStack((prev) => prev.filter((id) => id !== 'exitConfirm'));
    if (hud.gameState === 'PAUSED') {
      togglePause();
    }
  }, [hud.gameState, togglePause]);

  const scopeKey =
    topOverlay === 'settings'
      ? 'modal:settings'
      : topOverlay === 'scoreboard'
        ? 'modal:scoreboard'
        : topOverlay === 'exitConfirm'
          ? 'modal:exit'
          : appStage === 'cover'
            ? 'stage:cover'
            : appStage === 'hub'
              ? `hub:${hubSubView}`
              : `game:${hud.gameState}`;

  const handleControllerBack = useCallback(() => {
    if (topOverlay === 'exitConfirm') {
      handleCancelExitPrompt();
    } else if (topOverlay !== null) {
      popOverlay();
    } else if (appStage === 'hub') {
      if (hubSubView !== 'home') {
        setHubSubView('home');
      } else {
        setAppStage('cover');
      }
    } else if (appStage === 'game') {
      if (
        hud.gameState === 'PLAYING' ||
        hud.gameState === 'PAUSED' ||
        (hud.gameState === 'READY' && hud.level > 1)
      ) {
        handleRequestExitPrompt();
      } else {
        handleExitToHub();
      }
    }
  }, [
    topOverlay,
    popOverlay,
    appStage,
    hubSubView,
    hud.gameState,
    hud.level,
    handleCancelExitPrompt,
    handleRequestExitPrompt,
    handleExitToHub,
  ]);

  const { gamepadConnected } = useControllerNavigation({
    isPlaying: appStage === 'game' && (hud.gameState === 'PLAYING' || hud.gameState === 'READY'),
    hasModalOpen,
    scopeKey,
    onGameDirection: queueDirection,
    onGamePauseToggle: togglePause,
    onBack: handleControllerBack,
  });

  // Persistir preferencias locales del dispositivo
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_PLAYER_KEY, playerName);
    } catch {
      // Ignore
    }
  }, [playerName]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_RESOLUTION_KEY, resolutionPreset);
    } catch {
      // Ignore
    }
  }, [resolutionPreset]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_LEADER_BREED_KEY, leaderBreed);
    } catch {
      // Ignore
    }
  }, [leaderBreed]);

  const upsertLocalProfile = useCallback(
    (nameRaw: string, stats?: { score: number; level: number; incrementGames: boolean }) => {
      const cleanName = nameRaw.trim();
      if (!cleanName) return;
      const nowLabel = new Date().toLocaleDateString('es-MX', {
        day: '2-digit',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit',
      });

      setLocalProfiles((prev) => {
        const existingIdx = prev.findIndex(
          (p) => p.name.toLowerCase() === cleanName.toLowerCase()
        );
        let next: LocalPlayerProfile[];
        if (existingIdx >= 0) {
          const existing = prev[existingIdx];
          const updated: LocalPlayerProfile = {
            ...existing,
            name: cleanName,
            bestScore: stats ? Math.max(existing.bestScore, stats.score) : existing.bestScore,
            bestLevel: stats ? Math.max(existing.bestLevel, stats.level) : existing.bestLevel,
            gamesPlayed:
              stats && stats.incrementGames ? existing.gamesPlayed + 1 : existing.gamesPlayed,
            lastPlayedAt: nowLabel,
          };
          next = [updated, ...prev.filter((_, idx) => idx !== existingIdx)];
        } else {
          const created: LocalPlayerProfile = {
            name: cleanName,
            bestScore: stats ? stats.score : 0,
            bestLevel: stats ? stats.level : 1,
            gamesPlayed: stats && stats.incrementGames ? 1 : 0,
            lastPlayedAt: nowLabel,
          };
          next = [created, ...prev];
        }
        const trimmed = next.slice(0, 30);
        saveStorageJson(STORAGE_LOCAL_PROFILES_KEY, trimmed);
        return trimmed;
      });

      if (cleanName.toLowerCase() !== 'invitado') {
        setRecentPlayers((prevList) => {
          const updated = [
            cleanName,
            ...prevList.filter((n) => n.toLowerCase() !== cleanName.toLowerCase()),
          ].slice(0, 6);
          saveStorageJson(STORAGE_RECENT_PLAYERS_KEY, updated);
          return updated;
        });
      }
    },
    []
  );

  // Guardar automáticamente en almacenamiento local al superar nivel o terminar partida
  const prevGameStateRef = useRef(hud.gameState);
  useEffect(() => {
    const prev = prevGameStateRef.current;
    prevGameStateRef.current = hud.gameState;

    const enteredMilestone =
      (prev !== 'GAME_OVER' && hud.gameState === 'GAME_OVER') ||
      (prev !== 'LEVEL_COMPLETE' && hud.gameState === 'LEVEL_COMPLETE');

    if (enteredMilestone) {
      const cleanName = playerName.trim() || 'Invitado';
      const nowLabel = new Date().toLocaleDateString('es-MX', {
        day: '2-digit',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit',
      });
      if (!currentRunIdRef.current) {
        currentRunIdRef.current = `local-${Date.now()}`;
      }
      const runId = currentRunIdRef.current;
      const isFirstSaveForRun = !countedRunIdsRef.current.has(runId);
      if (isFirstSaveForRun) {
        countedRunIdsRef.current.add(runId);
      }

      const record: ScoreRecord = {
        id: runId,
        playerName: cleanName,
        score: hud.score,
        level: hud.level,
        scenario: SCENARIOS[hud.scenario].name,
        packCount: hud.packCount,
        playedAt: nowLabel,
      };

      setLocalScores((prevScores) => {
        const filtered = prevScores.filter((item) => item.id !== record.id);
        const next = [record, ...filtered].slice(0, 100);
        saveStorageJson(STORAGE_LOCAL_SCORES_KEY, next);
        return next;
      });

      upsertLocalProfile(cleanName, {
        score: hud.score,
        level: hud.level,
        incrementGames: isFirstSaveForRun,
      });
    } else if (hud.gameState === 'PLAYING' || hud.gameState === 'READY') {
      if (prev === 'TITLE_MENU' || prev === 'GAME_OVER' || !currentRunIdRef.current) {
        currentRunIdRef.current = `local-${Date.now()}`;
      }
    } else if (hud.gameState === 'TITLE_MENU') {
      currentRunIdRef.current = null;
    }
  }, [hud.gameState, hud.score, hud.level, hud.scenario, hud.packCount, playerName, upsertLocalProfile]);

  const handleEnterWithProfile = (chosenName: string) => {
    const clean = chosenName.trim();
    if (!clean) return;
    setPlayerName(clean);
    upsertLocalProfile(clean);
    void soundEngine.unlock();
    soundEngine.startMusic(selectedStartScenario, 'menu');
    setHubSubView('home');
    setAppStage('hub');
  };

  const handleEnterAsGuest = () => {
    setPlayerName('Invitado');
    void soundEngine.unlock();
    soundEngine.startMusic(selectedStartScenario, 'menu');
    setHubSubView('home');
    setAppStage('hub');
  };

  const handleStartPlay = (scenario?: ScenarioId) => {
    const clean = playerName.trim();
    if (clean) {
      upsertLocalProfile(clean);
    }
    setHubSubView('home');
    setAppStage('game');
    startNewGame(scenario);
  };

  const handleClearLocalData = () => {
    setLocalScores([]);
    setLocalProfiles([]);
    setRecentPlayers([]);
    try {
      localStorage.removeItem(STORAGE_LOCAL_SCORES_KEY);
      localStorage.removeItem(STORAGE_LOCAL_PROFILES_KEY);
      localStorage.removeItem(STORAGE_RECENT_PLAYERS_KEY);
    } catch {
      // Ignore
    }
  };

  const handleAudioToggle = () => {
    if (!audioUnlocked && !muted) {
      soundEngine.playTestSound();
    } else {
      toggleMute();
    }
  };

  const cleanPlayerName = playerName.trim();
  const activePlayerProfile = cleanPlayerName
    ? localProfiles.find((p) => p.name.toLowerCase() === cleanPlayerName.toLowerCase()) ?? null
    : null;

  // Combinar cuentas guardadas y jugadores recientes para la portada
  const mergedProfilesMap = new Map<string, LocalPlayerProfile>();
  for (const p of localProfiles) {
    mergedProfilesMap.set(p.name.toLowerCase(), p);
  }
  for (const r of recentPlayers) {
    const key = r.trim().toLowerCase();
    if (key && key !== 'invitado' && !mergedProfilesMap.has(key)) {
      mergedProfilesMap.set(key, {
        name: r.trim(),
        bestScore: 0,
        bestLevel: 1,
        gamesPlayed: 0,
        lastPlayedAt: '',
      });
    }
  }
  const coverProfiles = Array.from(mergedProfilesMap.values());

  const sortedLocalRecords = localScores.slice().sort((a, b) => b.score - a.score);

  const baseStageInert = hasModalOpen && topOverlay !== 'exitConfirm';

  return (
    <div
      className={`h-dvh w-full overflow-hidden ${
        appStage === 'game' ? 'bg-slate-950 text-slate-900' : 'bg-[#f6f5f0] text-slate-900'
      }`}
    >
      {/* Capa base de pantallas: queda inerte cuando hay un modal encima en la pila */}
      <div className="h-full w-full min-w-0" inert={baseStageInert || undefined}>
        {/* 1. Portada de entrada siempre a pantalla completa */}
        {appStage === 'cover' && (
          <CoverScreen
            playerName={playerName}
            onChangePlayerName={setPlayerName}
            profiles={coverProfiles}
            leaderBreed={leaderBreed}
            muted={muted}
            onToggleMute={handleAudioToggle}
            onEnterWithProfile={handleEnterWithProfile}
            onEnterAsGuest={handleEnterAsGuest}
          />
        )}

        {/* 2. Ventana principal de opciones (Lobby tras crear o elegir cuenta) */}
        {appStage === 'hub' && hubSubView === 'home' && (
          <HubMenuView
            playerName={playerName}
            activeProfile={activePlayerProfile}
            leaderBreed={leaderBreed}
            selectedScenario={selectedStartScenario}
            onSelectScenario={previewScenarioOnMenu}
            onStartPlay={handleStartPlay}
            onOpenArtGallery={() => setHubSubView('art')}
            onOpenLayersView={() => setHubSubView('layers')}
            onOpenScoreboard={() => pushOverlay('scoreboard')}
            onOpenSettings={() => pushOverlay('settings')}
            onSwitchAccount={() => setAppStage('cover')}
            muted={muted}
            onToggleMute={handleAudioToggle}
            gamepadConnected={gamepadConnected}
          />
        )}

        {appStage === 'hub' && hubSubView === 'art' && (
          <ArtGalleryView
            leaderBreed={leaderBreed}
            onSelectLeaderBreed={setLeaderBreed}
            onPlayScenario={handleStartPlay}
            onBackToGame={() => setHubSubView('home')}
          />
        )}

        {appStage === 'hub' && hubSubView === 'layers' && (
          <LayersAndLevelsView onBackToGame={() => setHubSubView('home')} />
        )}

        {/* 3. Dentro del juego: barra superior por iconos y tablero al máximo de la pantalla */}
        {appStage === 'game' && (
          <GameBoardView
            canvasRef={canvasRef}
            hud={hud}
            gridCols={gridCols}
            gridRows={gridRows}
            playerName={playerName}
            muted={muted}
            audioUnlocked={audioUnlocked}
            exitConfirmOpen={exitConfirmOpen}
            onConfirmExit={handleExitToHub}
            onCancelExit={handleCancelExitPrompt}
            onRequestExit={handleRequestExitPrompt}
            onStartNewGame={handleStartPlay}
            onStartNextLevel={startNextLevel}
            onRetryCurrentLevel={retryCurrentLevel}
            onTogglePause={togglePause}
            onReturnToMenu={handleExitToHub}
            onQueueDirection={queueDirection}
            onToggleMute={handleAudioToggle}
            onOpenSettings={() => pushOverlay('settings')}
            onStageResize={handleStageResize}
          />
        )}
      </div>

      {overlayStack.map((overlayId) => {
        const isTopLayer = topOverlay === overlayId;
        if (overlayId === 'settings') {
          return (
            <SettingsModal
              key="settings"
              isOpen={settingsOpen}
              isTopLayer={isTopLayer}
              onClose={popOverlay}
              resolutionPreset={resolutionPreset}
              onChangeResolutionPreset={setResolutionPreset}
              leaderBreed={leaderBreed}
              onChangeLeaderBreed={setLeaderBreed}
              selectedScenario={selectedStartScenario}
              onSelectScenario={previewScenarioOnMenu}
              muted={muted}
              onToggleMute={toggleMute}
              musicEnabled={musicEnabled}
              onToggleMusic={toggleMusic}
              sfxEnabled={sfxEnabled}
              onToggleSfx={toggleSfx}
              onTestAudio={() => soundEngine.playTestSound()}
              localPlayersCount={localProfiles.length}
              localScoresCount={localScores.length}
              onOpenScoreboard={() => pushOverlay('scoreboard')}
              onClearLocalData={handleClearLocalData}
            />
          );
        }
        if (overlayId === 'scoreboard') {
          return (
            <ScoreboardModal
              key="scoreboard"
              isOpen={scoreboardOpen}
              isTopLayer={isTopLayer}
              onClose={popOverlay}
              records={sortedLocalRecords}
              profiles={localProfiles}
              onClearLocalData={handleClearLocalData}
            />
          );
        }
        return null;
      })}
    </div>
  );
}
