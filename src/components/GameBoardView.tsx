import { useEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Check,
  Flag,
  Hand,
  Heart,
  LogOut,
  Pause,
  Play,
  RotateCcw,
  Settings,
  Sparkles,
  Target,
  Trophy,
  Volume2,
  VolumeX,
  Zap,
} from 'lucide-react';
import { SCENARIOS } from '../game/scenarios';
import type { Direction, GameHudSnapshot, ScenarioId } from '../game/types';

interface GameBoardViewProps {
  canvasRef: React.RefObject<HTMLCanvasElement | null>;
  hud: GameHudSnapshot;
  gridCols: number;
  gridRows: number;
  playerName: string;
  muted: boolean;
  audioUnlocked: boolean;
  exitConfirmOpen: boolean;
  onConfirmExit: () => void;
  onCancelExit: () => void;
  onRequestExit: () => void;
  onStartNewGame: (scenario?: ScenarioId) => void;
  onStartNextLevel: () => void;
  onRetryCurrentLevel: () => void;
  onTogglePause: () => void;
  onReturnToMenu: () => void;
  onQueueDirection: (dir: Direction) => void;
  onToggleMute: () => void;
  onOpenSettings: () => void;
  onStageResize?: (width: number, height: number) => void;
}

export function GameBoardView({
  canvasRef,
  hud,
  gridCols,
  gridRows,
  playerName,
  muted,
  audioUnlocked,
  exitConfirmOpen,
  onConfirmExit,
  onCancelExit,
  onRequestExit,
  onStartNewGame,
  onStartNextLevel,
  onRetryCurrentLevel,
  onTogglePause,
  onReturnToMenu,
  onQueueDirection,
  onToggleMute,
  onOpenSettings,
  onStageResize,
}: GameBoardViewProps) {
  const swipeOriginRef = useRef<{ x: number; y: number; pointerId: number } | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const [boardSize, setBoardSize] = useState<{ width: number; height: number } | null>(null);
  const scenarioPalette = SCENARIOS[hud.scenario];

  // Medir con exactitud el área disponible en píxeles para aprovechar toda la pantalla sin estorbos
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;

    const measure = () => {
      const style = window.getComputedStyle(el);
      const padX = parseFloat(style.paddingLeft) + parseFloat(style.paddingRight);
      const padY = parseFloat(style.paddingTop) + parseFloat(style.paddingBottom);
      const availW = Math.max(120, el.clientWidth - padX);
      const availH = Math.max(120, el.clientHeight - padY);
      onStageResize?.(availW, availH);

      const scale = Math.min(availW / gridCols, availH / gridRows);
      setBoardSize({
        width: Math.floor(scale * gridCols),
        height: Math.floor(scale * gridRows),
      });
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    window.addEventListener('resize', measure);
    window.addEventListener('orientationchange', measure);

    return () => {
      ro.disconnect();
      window.removeEventListener('resize', measure);
      window.removeEventListener('orientationchange', measure);
    };
  }, [gridCols, gridRows, onStageResize]);

  const handlePointerDown = (e: React.PointerEvent<HTMLElement>) => {
    if (hud.gameState !== 'PLAYING' && hud.gameState !== 'READY') return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    swipeOriginRef.current = { x: e.clientX, y: e.clientY, pointerId: e.pointerId };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    const origin = swipeOriginRef.current;
    if (!origin || origin.pointerId !== e.pointerId) return;
    if (e.pointerType === 'mouse' && (e.buttons & 1) === 0) {
      swipeOriginRef.current = null;
      return;
    }

    const dx = e.clientX - origin.x;
    const dy = e.clientY - origin.y;
    if (Math.abs(dx) < 20 && Math.abs(dy) < 20) return;

    if (Math.abs(dx) > Math.abs(dy)) {
      onQueueDirection(dx > 0 ? 'RIGHT' : 'LEFT');
    } else {
      onQueueDirection(dy > 0 ? 'DOWN' : 'UP');
    }

    // Reiniciar punto de referencia para permitir giros continuos sin levantar el dedo
    swipeOriginRef.current = { x: e.clientX, y: e.clientY, pointerId: e.pointerId };
  };

  const handlePointerEnd = (e: React.PointerEvent<HTMLElement>) => {
    if (swipeOriginRef.current?.pointerId === e.pointerId) {
      swipeOriginRef.current = null;
    }
  };

  const hasActiveStateOverlay =
    exitConfirmOpen || (hud.gameState !== 'PLAYING' && hud.gameState !== 'READY');

  return (
    <div className="relative flex h-dvh w-full flex-col overflow-hidden bg-slate-950 select-none">
      {/* Zona de juego + HUD lateral izquierdo: inerte cuando un diálogo o pausa cubre el tablero */}
      <div
        inert={hasActiveStateOverlay || undefined}
        className="flex flex-1 min-h-0 min-w-0 w-full flex-row overflow-hidden"
      >
        {/* Barra lateral izquierda compacta por iconos para ampliar al máximo la zona de juego */}
        <header className="safe-pt safe-pb safe-pl shrink-0 border-r border-white/10 bg-slate-900/95 text-white">
          <div className="flex h-full w-12 sm:w-16 compact-tablet:w-14 short-landscape:w-12 tv-large:w-20 flex-col items-center justify-between gap-2 py-2 sm:py-3.5 short-landscape:py-1.5 px-1 sm:px-2">
            {/* Métricas verticales compactas */}
            <div className="flex flex-col items-center gap-2 sm:gap-3 short-landscape:gap-1.5 tv-large:gap-4">
              <div
                className="flex flex-col items-center gap-0.5 text-center"
                title={`Nivel ${hud.level} · ${scenarioPalette.name}`}
                aria-label={`Nivel ${hud.level}`}
              >
                <Flag
                  className="h-3.5 w-3.5 sm:h-4 sm:w-4 tv-large:h-5 tv-large:w-5 shrink-0 text-sky-400"
                  aria-hidden="true"
                />
                <span className="font-mono text-[10px] sm:text-xs tv-large:text-base font-bold leading-none tabular-nums">
                  {hud.level}
                </span>
              </div>

              <div
                className="flex flex-col items-center gap-0.5 text-center"
                title={`Puntos: ${hud.score}`}
                aria-label={`${hud.score} puntos`}
              >
                <Trophy
                  className="h-3.5 w-3.5 sm:h-4 sm:w-4 tv-large:h-5 tv-large:w-5 shrink-0 text-amber-400"
                  aria-hidden="true"
                />
                <span className="font-mono text-[10px] sm:text-xs tv-large:text-base font-bold leading-none tabular-nums">
                  {hud.score}
                </span>
              </div>

              <div
                className="flex flex-col items-center gap-0.5 text-center"
                title={`Meta del nivel: ${hud.collectedInLevel} de ${hud.targetInLevel}`}
                aria-label={`Meta ${hud.collectedInLevel} de ${hud.targetInLevel}`}
              >
                <Target
                  className="h-3.5 w-3.5 sm:h-4 sm:w-4 tv-large:h-5 tv-large:w-5 shrink-0 text-emerald-400"
                  aria-hidden="true"
                />
                <span className="font-mono text-[10px] sm:text-xs tv-large:text-base font-bold leading-none tabular-nums">
                  {hud.collectedInLevel}/{hud.targetInLevel}
                </span>
              </div>

              <div
                className="flex items-center justify-center gap-0.5"
                aria-label={`Vidas: ${hud.lives} de ${hud.maxLives}`}
                title={`${hud.lives} de ${hud.maxLives} vidas`}
              >
                {Array.from({ length: hud.maxLives }).map((_, idx) => {
                  const active = idx < hud.lives;
                  return (
                    <Heart
                      key={idx}
                      className={`h-2.5 w-2.5 sm:h-3.5 sm:w-3.5 tv-large:h-4.5 tv-large:w-4.5 ${
                        active ? 'fill-rose-500 text-rose-500' : 'fill-slate-800 text-slate-700'
                      }`}
                    />
                  );
                })}
              </div>

              {/* Indicador compacto de efecto especial activo */}
              <div
                className={`flex h-5 w-10 sm:w-12 items-center justify-center gap-0.5 rounded-md text-[10px] sm:text-xs font-bold transition-opacity ${
                  hud.activeEffect
                    ? 'bg-amber-500/20 text-amber-300 opacity-100'
                    : 'opacity-0 pointer-events-none'
                }`}
                aria-hidden={!hud.activeEffect}
              >
                {hud.activeEffect?.type === 'TURBO_DASH' ? (
                  <>
                    <Zap className="h-3 w-3 shrink-0" />
                    <span>x2</span>
                  </>
                ) : (
                  <Sparkles className="h-3 w-3 shrink-0" />
                )}
              </div>
            </div>

            {/* Botones de acción apilados verticalmente */}
            <div className="flex flex-col items-center gap-1.5 shrink-0 sm:gap-2 short-landscape:gap-1">
              {(hud.gameState === 'PLAYING' || hud.gameState === 'PAUSED') && (
                <button
                  type="button"
                  onClick={onTogglePause}
                  aria-label={hud.gameState === 'PAUSED' ? 'Continuar partida' : 'Pausar partida'}
                  title={hud.gameState === 'PAUSED' ? 'Continuar (Espacio)' : 'Pausar (Espacio)'}
                  className="inline-flex h-8 w-8 sm:h-10 sm:w-10 compact-tablet:h-9 compact-tablet:w-9 short-landscape:h-7 short-landscape:w-7 tv-large:h-12 tv-large:w-12 items-center justify-center rounded-lg border border-white/15 bg-white/5 text-white transition-colors hover:bg-white/15 cursor-pointer"
                >
                  {hud.gameState === 'PAUSED' ? (
                    <Play className="h-4 w-4 sm:h-4.5 sm:w-4.5 tv-large:h-5 tv-large:w-5" />
                  ) : (
                    <Pause className="h-4 w-4 sm:h-4.5 sm:w-4.5 tv-large:h-5 tv-large:w-5" />
                  )}
                </button>
              )}

              <button
                type="button"
                onClick={onToggleMute}
                aria-label={
                  muted
                    ? 'Activar sonido'
                    : !audioUnlocked
                      ? 'Activar audio'
                      : 'Silenciar sonido'
                }
                title={muted ? 'Activar sonido' : 'Silenciar sonido'}
                className={`inline-flex h-8 w-8 sm:h-10 sm:w-10 compact-tablet:h-9 compact-tablet:w-9 short-landscape:h-7 short-landscape:w-7 tv-large:h-12 tv-large:w-12 items-center justify-center rounded-lg border transition-colors cursor-pointer ${
                  !audioUnlocked && !muted
                    ? 'border-amber-400/60 bg-amber-500/20 text-amber-300 hover:bg-amber-500/30'
                    : 'border-white/15 bg-white/5 text-white hover:bg-white/15'
                }`}
              >
                {muted ? (
                  <VolumeX className="h-4 w-4 sm:h-4.5 sm:w-4.5 tv-large:h-5 tv-large:w-5" />
                ) : (
                  <Volume2 className="h-4 w-4 sm:h-4.5 sm:w-4.5 tv-large:h-5 tv-large:w-5" />
                )}
              </button>

              <button
                type="button"
                onClick={onOpenSettings}
                aria-label="Configuraciones"
                title="Configuraciones"
                className="inline-flex h-8 w-8 sm:h-10 sm:w-10 compact-tablet:h-9 compact-tablet:w-9 short-landscape:h-7 short-landscape:w-7 tv-large:h-12 tv-large:w-12 items-center justify-center rounded-lg border border-white/15 bg-white/5 text-white transition-colors hover:bg-white/15 cursor-pointer"
              >
                <Settings className="h-4 w-4 sm:h-4.5 sm:w-4.5 tv-large:h-5 tv-large:w-5" />
              </button>

              <button
                type="button"
                onClick={onRequestExit}
                aria-label="Salir de la partida"
                title="Salir de la partida (Esc)"
                className="inline-flex h-8 w-8 sm:h-10 sm:w-10 compact-tablet:h-9 compact-tablet:w-9 short-landscape:h-7 short-landscape:w-7 tv-large:h-12 tv-large:w-12 items-center justify-center rounded-lg border border-rose-400/30 bg-rose-500/15 text-rose-200 transition-colors hover:bg-rose-500/30 cursor-pointer"
              >
                <LogOut className="h-4 w-4 sm:h-4.5 sm:w-4.5 tv-large:h-5 tv-large:w-5" />
              </button>
            </div>
          </div>
        </header>

        {/* Ventana de juego medida exactamente en píxeles para que siempre quepa completa */}
        <div
          ref={stageRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerEnd}
          onPointerCancel={handlePointerEnd}
          className="safe-pt safe-pb safe-pr relative flex flex-1 min-h-0 min-w-0 items-center justify-center overflow-hidden p-1 sm:p-2 touch-none"
        >
          <div
            className="relative overflow-hidden rounded-xl border-2 sm:border-4 bg-white shadow-2xl"
            style={{
              borderColor: scenarioPalette.borderFrame,
              width: boardSize ? `${boardSize.width}px` : '100%',
              height: boardSize ? `${boardSize.height}px` : '100%',
            }}
          >
            <canvas ref={canvasRef} className="block h-full w-full touch-none select-none" />
          </div>

          {/* Modal transparente de inicio: desaparece e inicia la partida con el primer movimiento */}
          {hud.gameState === 'READY' && !exitConfirmOpen && (
            <div
              className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center bg-slate-950/20 p-4"
              aria-live="polite"
            >
              <div className="flex max-w-[290px] sm:max-w-xs flex-col items-center rounded-3xl border border-white/30 bg-slate-950/55 px-5 py-4 sm:px-6 sm:py-5 text-center text-white shadow-2xl backdrop-blur-[3px]">
                <div className="relative flex h-24 w-24 sm:h-28 sm:w-28 items-center justify-center rounded-full border border-white/25 bg-white/10">
                  <ArrowUp className="absolute top-2 h-4 w-4 text-amber-300/90" aria-hidden="true" />
                  <ArrowRight className="absolute right-2 h-4 w-4 text-amber-300/90" aria-hidden="true" />
                  <ArrowDown className="absolute bottom-2 h-4 w-4 text-amber-300/90" aria-hidden="true" />
                  <ArrowLeft className="absolute left-2 h-4 w-4 text-amber-300/90" aria-hidden="true" />

                  <div className="h-10 w-10 rounded-full border border-dashed border-white/35" aria-hidden="true" />
                  <Hand
                    className="animate-swipe-hand absolute h-9 w-9 sm:h-10 sm:w-10 text-white drop-shadow-[0_2px_6px_rgba(0,0,0,0.55)]"
                    aria-hidden="true"
                  />
                </div>

                <h2 className="mt-3 font-display text-base sm:text-lg font-bold tracking-tight text-white">
                  Desliza el dedo para mover
                </h2>
                <p className="mt-1 text-xs sm:text-sm leading-snug text-white/85">
                  Haz tu primer movimiento para empezar a jugar
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Estado: Pausa */}
      {hud.gameState === 'PAUSED' && !exitConfirmOpen && (
        <div
          data-focus-scope="overlay"
          className="safe-p fixed inset-0 z-40 flex items-center justify-center bg-slate-950/55 backdrop-blur-[2px]"
        >
          <div className="max-h-[92dvh] w-full max-w-sm overflow-y-auto rounded-2xl border border-slate-900/10 bg-white p-5 text-center shadow-2xl">
            <h2 className="text-xl font-bold text-slate-900">Juego en Pausa</h2>
            <p className="mt-1 text-xs text-slate-600">
              {playerName.trim() || 'Invitado'} · Nivel {hud.level} · {hud.score} pts
            </p>
            <div className="mt-4 flex flex-col gap-2 sm:flex-row">
              <button
                type="button"
                data-default-focus="true"
                onClick={onTogglePause}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-amber-700 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-amber-800 whitespace-nowrap cursor-pointer"
              >
                <Play className="h-4 w-4" />
                <span>Continuar</span>
              </button>
              <button
                type="button"
                onClick={onOpenSettings}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-slate-900/15 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-50 whitespace-nowrap cursor-pointer"
              >
                <Settings className="h-4 w-4" />
                <span>Ajustes</span>
              </button>
            </div>
            <button
              type="button"
              onClick={onRequestExit}
              className="mt-3 text-xs font-semibold text-slate-500 hover:text-slate-900 cursor-pointer"
            >
              Salir al menú principal
            </button>
          </div>
        </div>
      )}

      {/* Estado: Vida Perdida */}
      {hud.gameState === 'LIFE_LOST' && !exitConfirmOpen && (
        <div
          data-focus-scope="overlay"
          className="safe-p fixed inset-0 z-40 flex items-center justify-center bg-slate-950/55 backdrop-blur-[2px]"
        >
          <div className="max-h-[92dvh] w-full max-w-sm overflow-y-auto rounded-2xl border border-slate-900/10 bg-white p-5 text-center shadow-2xl">
            <div className="mb-2 flex items-center justify-center gap-1.5">
              {Array.from({ length: hud.maxLives }).map((_, idx) => {
                const active = idx < hud.lives;
                return (
                  <Heart
                    key={idx}
                    className={`h-5 w-5 ${
                      active ? 'fill-rose-500 text-rose-600' : 'fill-slate-200 text-slate-300'
                    }`}
                  />
                );
              })}
            </div>
            <p className="text-xs font-semibold text-amber-800">
              Nivel {hud.level} · {scenarioPalette.name}
            </p>
            <h2 className="mt-1 text-xl font-bold text-slate-900 sm:text-2xl">
              {hud.lives === 1
                ? '¡Última vida en este nivel!'
                : `¡Te quedan ${hud.lives} vidas!`}
            </h2>
            {hud.deathReason && <p className="mt-1 text-xs text-slate-600">{hud.deathReason}</p>}
            {hud.lives === 1 && (
              <p className="mt-1.5 text-xs font-semibold text-rose-700">
                ¡Aparecerán corazones para recuperar tus 3 vidas!
              </p>
            )}

            <div className="mt-4 flex gap-2">
              <button
                type="button"
                data-default-focus="true"
                onClick={onRetryCurrentLevel}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-amber-700 px-4 py-2.5 text-sm font-bold text-white transition-colors hover:bg-amber-800 whitespace-nowrap cursor-pointer"
              >
                <RotateCcw className="h-4 w-4" />
                <span>Reintentar</span>
              </button>
              <button
                type="button"
                onClick={onReturnToMenu}
                className="inline-flex items-center justify-center rounded-xl border border-slate-900/15 bg-white px-3.5 py-2.5 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-50 whitespace-nowrap cursor-pointer"
              >
                Menú
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Estado: Nivel Completado */}
      {hud.gameState === 'LEVEL_COMPLETE' && !exitConfirmOpen && (
        <div
          data-focus-scope="overlay"
          className="safe-p fixed inset-0 z-40 flex items-center justify-center bg-slate-950/55 backdrop-blur-[2px]"
        >
          <div className="max-h-[92dvh] w-full max-w-sm overflow-y-auto rounded-2xl border border-slate-900/10 bg-white p-5 text-center shadow-2xl">
            <p className="text-xs font-semibold text-emerald-700">Objetivo cumplido</p>
            <h2 className="mt-1 text-xl font-bold text-slate-900 sm:text-2xl">
              ¡Nivel {hud.level} Superado!
            </h2>
            <p className="mt-1.5 text-xs sm:text-sm text-slate-600">
              Manada: <strong className="font-mono tabular-nums">{hud.packCount}</strong> · Puntos:{' '}
              <strong className="font-mono tabular-nums">{hud.score}</strong>
            </p>
            <button
              type="button"
              data-default-focus="true"
              onClick={onStartNextLevel}
              className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-amber-700 px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-amber-800 whitespace-nowrap cursor-pointer"
            >
              <Play className="h-4 w-4" />
              <span>Siguiente Nivel</span>
            </button>
            <p className="mt-2.5 inline-flex items-center justify-center gap-1 text-xs font-medium text-emerald-700">
              <Check className="h-3.5 w-3.5 shrink-0" />
              <span>Guardado en este dispositivo</span>
            </p>
          </div>
        </div>
      )}

      {/* Estado: Fin de Partida */}
      {hud.gameState === 'GAME_OVER' && !exitConfirmOpen && (
        <div
          data-focus-scope="overlay"
          className="safe-p fixed inset-0 z-40 flex items-center justify-center bg-slate-950/60 backdrop-blur-[2px]"
        >
          <div className="max-h-[92dvh] w-full max-w-sm overflow-y-auto rounded-2xl border border-slate-900/10 bg-white p-5 text-center shadow-2xl">
            <p className="text-xs font-semibold text-rose-700">
              Fin del paseo · {playerName.trim() || 'Invitado'}
            </p>
            <h2 className="mt-1 text-xl font-bold text-slate-900 sm:text-2xl">¡Buen intento!</h2>
            <div className="mt-3 grid grid-cols-3 divide-x divide-slate-900/10 rounded-xl border border-slate-900/10 bg-slate-50 py-2">
              <div>
                <div className="text-[11px] text-slate-500">Puntos</div>
                <div className="font-mono text-sm font-bold tabular-nums text-slate-900">
                  {hud.score}
                </div>
              </div>
              <div>
                <div className="text-[11px] text-slate-500">Nivel</div>
                <div className="font-mono text-sm font-bold tabular-nums text-slate-900">
                  {hud.level}
                </div>
              </div>
              <div>
                <div className="text-[11px] text-slate-500">Manada</div>
                <div className="font-mono text-sm font-bold tabular-nums text-slate-900">
                  {hud.packCount}
                </div>
              </div>
            </div>

            <div className="mt-4 flex gap-2">
              <button
                type="button"
                data-default-focus="true"
                onClick={() => onStartNewGame()}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-amber-700 px-4 py-2.5 text-sm font-bold text-white transition-colors hover:bg-amber-800 whitespace-nowrap cursor-pointer"
              >
                <RotateCcw className="h-4 w-4" />
                <span>Volver a Jugar</span>
              </button>
              <button
                type="button"
                onClick={onReturnToMenu}
                className="inline-flex items-center justify-center rounded-xl border border-slate-900/15 bg-white px-3.5 py-2.5 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-50 whitespace-nowrap cursor-pointer"
              >
                Menú
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Respaldo si el motor quedara en estado de menú */}
      {hud.gameState === 'TITLE_MENU' && !exitConfirmOpen && (
        <div
          data-focus-scope="overlay"
          className="safe-p fixed inset-0 z-40 flex items-center justify-center bg-slate-950/55 backdrop-blur-[2px]"
        >
          <div className="max-h-[92dvh] w-full max-w-sm overflow-y-auto rounded-2xl border border-slate-900/10 bg-white p-5 text-center shadow-2xl">
            <h2 className="text-xl font-bold text-slate-900">Sky Corre</h2>
            <div className="mt-4 flex gap-2">
              <button
                type="button"
                data-default-focus="true"
                onClick={() => onStartNewGame()}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-amber-700 px-4 py-2.5 text-sm font-bold text-white hover:bg-amber-800 whitespace-nowrap cursor-pointer"
              >
                <Play className="h-4 w-4" />
                <span>Jugar</span>
              </button>
              <button
                type="button"
                onClick={onReturnToMenu}
                className="inline-flex items-center justify-center rounded-xl border border-slate-900/15 bg-white px-4 py-2.5 text-xs font-semibold text-slate-800 hover:bg-slate-50 whitespace-nowrap cursor-pointer"
              >
                Menú
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Confirmación de salida al presionar Esc o botón Salir */}
      {exitConfirmOpen && (
        <div
          data-focus-scope="modal"
          className="safe-p fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 backdrop-blur-[2px]"
          role="alertdialog"
          aria-modal="true"
          aria-labelledby="confirm-exit-game-title"
        >
          <div className="max-h-[92dvh] w-full max-w-sm overflow-y-auto rounded-2xl border border-slate-900/10 bg-white p-6 text-center shadow-2xl">
            <h2 id="confirm-exit-game-title" className="text-xl font-bold text-slate-900">
              ¿Deseas salir de la partida?
            </h2>
            <p className="mt-1.5 text-sm text-slate-600">
              Llevas <strong className="font-mono tabular-nums">{hud.score}</strong> puntos en el
              Nivel <strong className="font-mono tabular-nums">{hud.level}</strong>.
            </p>
            <div className="mt-5 flex flex-col gap-2 sm:flex-row">
              <button
                type="button"
                data-default-focus="true"
                onClick={onCancelExit}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-amber-700 px-4 py-3 text-sm font-bold text-white transition-colors hover:bg-amber-800 whitespace-nowrap cursor-pointer"
              >
                <Play className="h-4 w-4" />
                <span>Seguir jugando</span>
              </button>
              <button
                type="button"
                onClick={onConfirmExit}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-rose-700/25 bg-rose-50 px-4 py-3 text-sm font-bold text-rose-800 transition-colors hover:bg-rose-100 whitespace-nowrap cursor-pointer"
              >
                <LogOut className="h-4 w-4" />
                <span>Sí, salir</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
