import {
  BookOpen,
  Layers,
  Play,
  Settings,
  Trophy,
  UserCheck,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { LEADER_BREED_SPECS } from '../game/levels';
import { SCENARIOS, SCENARIO_ORDER } from '../game/scenarios';
import type { LeaderBreed, LocalPlayerProfile, ScenarioId } from '../game/types';
import { LiveAssetPreview } from './LiveAssetPreview';

interface HubMenuViewProps {
  playerName: string;
  activeProfile: LocalPlayerProfile | null;
  leaderBreed: LeaderBreed;
  selectedScenario: ScenarioId;
  onSelectScenario: (scenario: ScenarioId) => void;
  onStartPlay: (scenario?: ScenarioId) => void;
  onOpenArtGallery: () => void;
  onOpenLayersView: () => void;
  onOpenScoreboard: () => void;
  onOpenSettings: () => void;
  onSwitchAccount: () => void;
  muted: boolean;
  onToggleMute: () => void;
  gamepadConnected?: boolean;
}

export function HubMenuView({
  playerName,
  activeProfile,
  leaderBreed,
  selectedScenario,
  onSelectScenario,
  onStartPlay,
  onOpenArtGallery,
  onOpenLayersView,
  onOpenScoreboard,
  onOpenSettings,
  onSwitchAccount,
  muted,
  onToggleMute,
  gamepadConnected = false,
}: HubMenuViewProps) {
  const cleanName = playerName.trim() || 'Invitado';
  const scenarioSpec = SCENARIOS[selectedScenario];
  const breedSpec = LEADER_BREED_SPECS[leaderBreed];

  return (
    <div className="flex h-dvh w-full flex-col overflow-hidden bg-[#f6f5f0] text-slate-900">
      {/* Franja superior compacta del lobby */}
      <div className="shrink-0 border-b border-slate-900/10 bg-white">
        <div className="mx-auto flex w-full max-w-[1600px] items-center justify-between gap-3 px-3 py-2 sm:px-6 lg:px-10 sm:py-3">
          <div className="flex min-w-0 items-center gap-2.5 sm:gap-3.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-sky-200 bg-sky-50 sm:h-11 sm:w-11">
              <LiveAssetPreview
                asset={{ kind: 'leader', breed: leaderBreed }}
                width={34}
                height={34}
              />
            </div>
            <div className="min-w-0">
              <div className="truncate font-display text-base font-bold tracking-tight text-slate-900 sm:text-lg">
                Sky Corre
              </div>
              <div className="flex items-center gap-x-1.5 text-[11px] text-slate-600 sm:text-xs">
                <span className="truncate font-semibold text-slate-900">{cleanName}</span>
                <span aria-hidden="true">·</span>
                <span className="truncate">{breedSpec.shortName}</span>
                {activeProfile && (
                  <>
                    <span className="hidden sm:inline" aria-hidden="true">
                      ·
                    </span>
                    <span className="hidden sm:inline font-mono tabular-nums font-semibold text-amber-800">
                      {activeProfile.bestScore} pts
                    </span>
                  </>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0 sm:gap-2">
            <button
              type="button"
              onClick={onSwitchAccount}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-900/15 bg-slate-50 px-2.5 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-100 whitespace-nowrap cursor-pointer sm:h-10 sm:px-3.5"
            >
              <UserCheck className="h-3.5 w-3.5 text-amber-700" />
              <span className="hidden sm:inline">Cambiar cuenta</span>
              <span className="sm:hidden">Cuenta</span>
            </button>

            <button
              type="button"
              onClick={onToggleMute}
              aria-label={muted ? 'Activar sonido' : 'Silenciar sonido'}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-900/15 bg-slate-50 text-slate-700 transition-colors hover:bg-slate-100 cursor-pointer sm:h-10 sm:w-10"
            >
              {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </div>

      {/* Cuerpo principal a pantalla completa sin scroll en móvil, tablet y computadora */}
      <div className="mx-auto flex w-full max-w-[1600px] flex-1 min-h-0 items-center px-3 py-2.5 sm:px-6 lg:px-10 sm:py-4">
        <div className="grid h-full max-h-[760px] w-full items-stretch gap-3 sm:gap-5 md:grid-cols-[1.08fr_1fr]">
          {/* Tarjeta protagonista: Escenario + Botón JUGAR */}
          <div className="flex min-h-0 flex-col justify-between rounded-2xl border border-slate-900/10 bg-white p-3.5 shadow-sm sm:p-6">
            <div className="flex flex-1 min-h-0 flex-col gap-2.5 sm:gap-3.5">
              <div className="flex items-baseline justify-between gap-2">
                <h1 className="truncate text-lg font-bold tracking-tight text-slate-900 sm:text-2xl">
                  ¡Hola, {cleanName}!
                </h1>
                <span className="shrink-0 text-[11px] font-medium text-slate-500 sm:text-xs">
                  {scenarioSpec.name}
                </span>
              </div>

              <div className="flex-1 min-h-[88px] overflow-hidden rounded-xl border border-slate-900/10 bg-slate-100">
                <LiveAssetPreview
                  asset={{ kind: 'scenario', scenario: selectedScenario, leaderBreed }}
                  width={540}
                  height={250}
                  className="h-full w-full object-cover"
                />
              </div>

              <div className="grid shrink-0 grid-cols-3 gap-1.5 sm:gap-2">
                {SCENARIO_ORDER.map((id) => {
                  const active = selectedScenario === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => onSelectScenario(id)}
                      className={`h-9 rounded-xl border px-2 text-[11px] font-bold transition-colors truncate cursor-pointer sm:h-10 sm:text-xs ${
                        active
                          ? 'border-amber-700 bg-amber-50 text-amber-900'
                          : 'border-slate-900/10 bg-slate-50 text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      {SCENARIOS[id].name}
                    </button>
                  );
                })}
              </div>
            </div>

            <button
              type="button"
              data-default-focus="true"
              onClick={() => onStartPlay(selectedScenario)}
              className="mt-3 inline-flex h-11 w-full shrink-0 items-center justify-center gap-2.5 rounded-xl bg-amber-700 px-5 text-base font-bold text-white shadow-sm transition-colors hover:bg-amber-800 whitespace-nowrap cursor-pointer sm:mt-4 sm:h-14 sm:text-lg"
            >
              <Play className="h-5 w-5 fill-current sm:h-6 sm:w-6" />
              <span>¡Jugar ahora!</span>
            </button>
          </div>

          {/* Botonera 2x2 de opciones (cabe completa sin scroll en móvil/tablet/PC) */}
          <div className="flex min-h-0 flex-col justify-between gap-2 sm:gap-3">
            <div className="grid flex-1 min-h-0 grid-cols-2 gap-2.5 sm:gap-3.5 md:grid-cols-1">
              <button
                type="button"
                onClick={onOpenArtGallery}
                className="flex flex-col justify-center gap-1.5 rounded-2xl border border-slate-900/10 bg-white p-3.5 text-left transition-colors hover:border-amber-700/40 hover:bg-amber-50/40 cursor-pointer sm:flex-row sm:items-center sm:justify-start sm:gap-4 sm:p-4"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-800 sm:h-12 sm:w-12">
                  <BookOpen className="h-5 w-5 sm:h-6 sm:w-6" />
                </div>
                <div className="min-w-0">
                  <div className="truncate text-sm font-bold text-slate-900 sm:text-base">
                    Escenarios y Arte
                  </div>
                  <p className="hidden sm:block mt-0.5 text-xs text-slate-600 line-clamp-1">
                    Elige a Sky o 5 razas y mira los mundos.
                  </p>
                </div>
              </button>

              <button
                type="button"
                onClick={onOpenLayersView}
                className="flex flex-col justify-center gap-1.5 rounded-2xl border border-slate-900/10 bg-white p-3.5 text-left transition-colors hover:border-amber-700/40 hover:bg-amber-50/40 cursor-pointer sm:flex-row sm:items-center sm:justify-start sm:gap-4 sm:p-4"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sky-100 text-sky-800 sm:h-12 sm:w-12">
                  <Layers className="h-5 w-5 sm:h-6 sm:w-6" />
                </div>
                <div className="min-w-0">
                  <div className="truncate text-sm font-bold text-slate-900 sm:text-base">
                    Niveles y Reglas
                  </div>
                  <p className="hidden sm:block mt-0.5 text-xs text-slate-600 line-clamp-1">
                    Metas, premios, vidas y velocidades.
                  </p>
                </div>
              </button>

              <button
                type="button"
                onClick={onOpenScoreboard}
                className="flex flex-col justify-center gap-1.5 rounded-2xl border border-slate-900/10 bg-white p-3.5 text-left transition-colors hover:border-amber-700/40 hover:bg-amber-50/40 cursor-pointer sm:flex-row sm:items-center sm:justify-start sm:gap-4 sm:p-4"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-800 sm:h-12 sm:w-12">
                  <Trophy className="h-5 w-5 sm:h-6 sm:w-6" />
                </div>
                <div className="min-w-0">
                  <div className="truncate text-sm font-bold text-slate-900 sm:text-base">
                    Registros
                  </div>
                  <p className="hidden sm:block mt-0.5 text-xs text-slate-600 line-clamp-1">
                    Récords locales y descarga en CSV.
                  </p>
                </div>
              </button>

              <button
                type="button"
                onClick={onOpenSettings}
                className="flex flex-col justify-center gap-1.5 rounded-2xl border border-slate-900/10 bg-white p-3.5 text-left transition-colors hover:border-amber-700/40 hover:bg-amber-50/40 cursor-pointer sm:flex-row sm:items-center sm:justify-start sm:gap-4 sm:p-4"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-800 sm:h-12 sm:w-12">
                  <Settings className="h-5 w-5 sm:h-6 sm:w-6" />
                </div>
                <div className="min-w-0">
                  <div className="truncate text-sm font-bold text-slate-900 sm:text-base">
                    Configuraciones
                  </div>
                  <p className="hidden sm:block mt-0.5 text-xs text-slate-600 line-clamp-1">
                    Raza líder, pantalla, música y efectos.
                  </p>
                </div>
              </button>
            </div>

            <p className="shrink-0 text-center text-[11px] text-slate-500">
              {gamepadConnected
                ? 'Control conectado · Flechas y botón A / OK'
                : 'Control remoto o flechas + Enter'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
