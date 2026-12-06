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
import { PWAInstallButton } from './PWAInstallButton';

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
      {/* Franja superior compacta con área segura */}
      <div className="safe-pt safe-px shrink-0 border-b border-slate-900/10 bg-white">
        <div className="mx-auto flex w-full max-w-[1680px] items-center justify-between gap-2 px-3 py-2 sm:px-6 sm:py-2.5 compact-tablet:py-1.5 short-landscape:py-1.5 lg:px-10 tv-large:py-3.5">
          <div className="flex min-w-0 items-center gap-2 sm:gap-3.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-sky-200 bg-sky-50 sm:h-11 sm:w-11 compact-tablet:h-9 compact-tablet:w-9 short-landscape:h-8 short-landscape:w-8 tv-large:h-12 tv-large:w-12">
              <LiveAssetPreview
                asset={{ kind: 'leader', breed: leaderBreed }}
                width={32}
                height={32}
              />
            </div>
            <div className="min-w-0">
              <div className="truncate font-display text-sm font-bold tracking-tight text-slate-900 sm:text-lg tv-large:text-2xl compact-tablet:text-base short-landscape:text-sm">
                Sky Corre
              </div>
              <div className="flex items-center gap-x-1 text-[11px] text-slate-600 sm:gap-x-1.5 sm:text-xs">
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
            <PWAInstallButton variant="header" />

            <button
              type="button"
              onClick={onSwitchAccount}
              className="inline-flex h-8 items-center gap-1 rounded-lg border border-slate-900/15 bg-slate-50 px-2 text-[11px] font-semibold text-slate-800 transition-colors hover:bg-slate-100 whitespace-nowrap cursor-pointer sm:h-10 sm:gap-1.5 sm:px-3.5 sm:text-xs short-landscape:h-8"
            >
              <UserCheck className="h-3.5 w-3.5 text-amber-700" />
              <span className="hidden sm:inline">Cambiar cuenta</span>
              <span className="sm:hidden">Cuenta</span>
            </button>

            <button
              type="button"
              onClick={onToggleMute}
              aria-label={muted ? 'Activar sonido' : 'Silenciar sonido'}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-900/15 bg-slate-50 text-slate-700 transition-colors hover:bg-slate-100 cursor-pointer sm:h-10 sm:w-10 short-landscape:h-8 short-landscape:w-8"
            >
              {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </div>

      {/* Cuerpo principal adaptable (llena el alto disponible sin espacios vacíos ni scroll innecesario) */}
      <div className="safe-pb safe-px flex-1 min-h-0 min-w-0 overflow-y-auto overflow-x-hidden px-3 py-2 sm:px-6 sm:py-3 compact-tablet:px-5 compact-tablet:py-2 short-landscape:px-3 short-landscape:py-1.5 lg:px-10 lg:py-4 tv-large:py-6">
        <div className="mx-auto flex h-full min-h-0 w-full min-w-0 max-w-[1680px] flex-col">
          <div className="grid flex-1 min-h-0 w-full min-w-0 grid-cols-1 grid-rows-[minmax(0,1fr)_auto] gap-2.5 sm:gap-3 compact-tablet:gap-2 min-[600px]:landscape:grid-cols-[1.12fr_1fr] min-[600px]:landscape:grid-rows-[minmax(0,1fr)] min-[600px]:landscape:items-stretch short-landscape:gap-2 lg:gap-4 tv-large:gap-6">
            {/* Tarjeta protagonista: Escenario + Botón JUGAR */}
            <div className="flex min-h-0 min-w-0 flex-col justify-between gap-2 rounded-2xl border border-slate-900/10 bg-white p-3 shadow-sm sm:gap-2.5 sm:p-4 compact-tablet:gap-2 compact-tablet:p-3 short-landscape:gap-1.5 short-landscape:p-2.5 lg:p-5 tv-large:p-6">
              <div className="flex min-h-0 min-w-0 flex-1 flex-col gap-2 sm:gap-2.5 compact-tablet:gap-1.5 short-landscape:gap-1.5">
                <div className="flex shrink-0 min-w-0 items-baseline justify-between gap-2">
                  <h1 className="min-w-0 truncate text-base font-bold tracking-tight text-slate-900 sm:text-xl compact-tablet:text-base short-landscape:text-sm lg:text-2xl tv-large:text-3xl">
                    ¡Hola, {cleanName}!
                  </h1>
                  <span className="shrink-0 text-[11px] font-medium text-slate-500 sm:text-xs tv-large:text-base">
                    {scenarioSpec.name}
                  </span>
                </div>

                <div className="relative flex-1 min-h-[76px] sm:min-h-[96px] compact-tablet:min-h-[72px] short-landscape:min-h-[58px] w-full min-w-0 overflow-hidden rounded-xl border border-slate-900/10 bg-slate-100">
                  <LiveAssetPreview
                    asset={{ kind: 'scenario', scenario: selectedScenario, leaderBreed }}
                    width={540}
                    height={250}
                    className="absolute inset-0 h-full w-full"
                  />
                </div>

                <div className="grid shrink-0 min-w-0 grid-cols-3 gap-1.5 sm:gap-2">
                  {SCENARIO_ORDER.map((id) => {
                    const active = selectedScenario === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => onSelectScenario(id)}
                        className={`h-9 sm:h-10 compact-tablet:h-9 short-landscape:h-8 tv-large:h-12 min-w-0 rounded-xl border px-1.5 text-[11px] font-bold leading-tight transition-colors cursor-pointer sm:px-2.5 sm:text-xs tv-large:text-base ${
                          active
                            ? 'border-amber-700 bg-amber-50 text-amber-900'
                            : 'border-slate-900/10 bg-slate-50 text-slate-700 hover:bg-slate-100'
                        }`}
                      >
                        <span className="block truncate">{SCENARIOS[id].name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <button
                type="button"
                data-default-focus="true"
                onClick={() => onStartPlay(selectedScenario)}
                className="inline-flex h-10 shrink-0 w-full items-center justify-center gap-2 rounded-xl bg-amber-700 px-4 text-sm font-bold text-white shadow-sm transition-colors hover:bg-amber-800 whitespace-nowrap cursor-pointer sm:h-12 sm:text-base compact-tablet:h-10 compact-tablet:text-sm short-landscape:h-9 short-landscape:text-sm lg:h-13 lg:text-lg tv-large:h-14 tv-large:text-xl"
              >
                <Play className="h-4 w-4 fill-current sm:h-5 sm:w-5 short-landscape:h-4 short-landscape:w-4 lg:h-6 lg:w-6" />
                <span>¡Jugar ahora!</span>
              </button>
            </div>

            {/* Botonera 2x2 en móvil/tablet y 4 filas amplias en pantallas grandes altas/TV */}
            <div className="flex min-h-0 min-w-0 flex-col justify-between gap-2 sm:gap-2.5 compact-tablet:gap-1.5 short-landscape:gap-1.5">
              <div className="grid flex-1 min-h-0 min-w-0 grid-cols-2 gap-2 sm:gap-2.5 compact-tablet:grid-cols-2 compact-tablet:gap-2 short-landscape:grid-cols-2 short-landscape:gap-2 xl:grid-cols-1 tv-large:gap-3">
                <button
                  type="button"
                  onClick={onOpenArtGallery}
                  className="flex min-h-0 min-w-0 flex-col justify-center gap-1.5 rounded-2xl border border-slate-900/10 bg-white p-2.5 text-left transition-colors hover:border-amber-700/40 hover:bg-amber-50/40 cursor-pointer sm:p-3.5 compact-tablet:flex-col compact-tablet:items-start compact-tablet:gap-1.5 compact-tablet:p-2.5 short-landscape:flex-col short-landscape:items-start short-landscape:gap-1 short-landscape:p-2 xl:flex-row xl:items-center xl:justify-start xl:gap-4 tv-large:p-5"
                >
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-800 sm:h-10 sm:w-10 compact-tablet:h-8 compact-tablet:w-8 short-landscape:h-7 short-landscape:w-7 tv-large:h-12 tv-large:w-12">
                    <BookOpen className="h-4 w-4 sm:h-5 sm:w-5 compact-tablet:h-4 compact-tablet:w-4 short-landscape:h-3.5 short-landscape:w-3.5 tv-large:h-6 tv-large:w-6" />
                  </div>
                  <div className="min-w-0">
                    <div className="truncate text-xs font-bold leading-snug text-slate-900 sm:text-sm compact-tablet:text-xs xl:text-base tv-large:text-xl short-landscape:text-xs">
                      Escenarios y Arte
                    </div>
                    <p className="hidden sm:block compact-tablet:hidden short-landscape:hidden xl:block mt-0.5 text-xs tv-large:text-base text-slate-600 line-clamp-1">
                      Elige a Sky o 5 razas y mira los mundos.
                    </p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={onOpenLayersView}
                  className="flex min-h-0 min-w-0 flex-col justify-center gap-1.5 rounded-2xl border border-slate-900/10 bg-white p-2.5 text-left transition-colors hover:border-amber-700/40 hover:bg-amber-50/40 cursor-pointer sm:p-3.5 compact-tablet:flex-col compact-tablet:items-start compact-tablet:gap-1.5 compact-tablet:p-2.5 short-landscape:flex-col short-landscape:items-start short-landscape:gap-1 short-landscape:p-2 xl:flex-row xl:items-center xl:justify-start xl:gap-4 tv-large:p-5"
                >
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-sky-100 text-sky-800 sm:h-10 sm:w-10 compact-tablet:h-8 compact-tablet:w-8 short-landscape:h-7 short-landscape:w-7 tv-large:h-12 tv-large:w-12">
                    <Layers className="h-4 w-4 sm:h-5 sm:w-5 compact-tablet:h-4 compact-tablet:w-4 short-landscape:h-3.5 short-landscape:w-3.5 tv-large:h-6 tv-large:w-6" />
                  </div>
                  <div className="min-w-0">
                    <div className="truncate text-xs font-bold leading-snug text-slate-900 sm:text-sm compact-tablet:text-xs xl:text-base tv-large:text-xl short-landscape:text-xs">
                      Niveles y Reglas
                    </div>
                    <p className="hidden sm:block compact-tablet:hidden short-landscape:hidden xl:block mt-0.5 text-xs tv-large:text-base text-slate-600 line-clamp-1">
                      Metas, premios, vidas y velocidades.
                    </p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={onOpenScoreboard}
                  className="flex min-h-0 min-w-0 flex-col justify-center gap-1.5 rounded-2xl border border-slate-900/10 bg-white p-2.5 text-left transition-colors hover:border-amber-700/40 hover:bg-amber-50/40 cursor-pointer sm:p-3.5 compact-tablet:flex-col compact-tablet:items-start compact-tablet:gap-1.5 compact-tablet:p-2.5 short-landscape:flex-col short-landscape:items-start short-landscape:gap-1 short-landscape:p-2 xl:flex-row xl:items-center xl:justify-start xl:gap-4 tv-large:p-5"
                >
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-800 sm:h-10 sm:w-10 compact-tablet:h-8 compact-tablet:w-8 short-landscape:h-7 short-landscape:w-7 tv-large:h-12 tv-large:w-12">
                    <Trophy className="h-4 w-4 sm:h-5 sm:w-5 compact-tablet:h-4 compact-tablet:w-4 short-landscape:h-3.5 short-landscape:w-3.5 tv-large:h-6 tv-large:w-6" />
                  </div>
                  <div className="min-w-0">
                    <div className="truncate text-xs font-bold leading-snug text-slate-900 sm:text-sm compact-tablet:text-xs xl:text-base tv-large:text-xl short-landscape:text-xs">
                      Registros
                    </div>
                    <p className="hidden sm:block compact-tablet:hidden short-landscape:hidden xl:block mt-0.5 text-xs tv-large:text-base text-slate-600 line-clamp-1">
                      Récords locales y descarga en CSV.
                    </p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={onOpenSettings}
                  className="flex min-h-0 min-w-0 flex-col justify-center gap-1.5 rounded-2xl border border-slate-900/10 bg-white p-2.5 text-left transition-colors hover:border-amber-700/40 hover:bg-amber-50/40 cursor-pointer sm:p-3.5 compact-tablet:flex-col compact-tablet:items-start compact-tablet:gap-1.5 compact-tablet:p-2.5 short-landscape:flex-col short-landscape:items-start short-landscape:gap-1 short-landscape:p-2 xl:flex-row xl:items-center xl:justify-start xl:gap-4 tv-large:p-5"
                >
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-800 sm:h-10 sm:w-10 compact-tablet:h-8 compact-tablet:w-8 short-landscape:h-7 short-landscape:w-7 tv-large:h-12 tv-large:w-12">
                    <Settings className="h-4 w-4 sm:h-5 sm:w-5 compact-tablet:h-4 compact-tablet:w-4 short-landscape:h-3.5 short-landscape:w-3.5 tv-large:h-6 tv-large:w-6" />
                  </div>
                  <div className="min-w-0">
                    <div className="truncate text-xs font-bold leading-snug text-slate-900 sm:text-sm compact-tablet:text-xs xl:text-base tv-large:text-xl short-landscape:text-xs">
                      Configuraciones
                    </div>
                    <p className="hidden sm:block compact-tablet:hidden short-landscape:hidden xl:block mt-0.5 text-xs tv-large:text-base text-slate-600 line-clamp-1">
                      Raza líder, nitidez, música y efectos.
                    </p>
                  </div>
                </button>
              </div>

              <p className="shrink-0 text-center text-[11px] tv-large:text-sm text-slate-500 short-landscape:text-[10px]">
                {gamepadConnected
                  ? 'Control conectado · Flechas y botón A / OK'
                  : 'Táctil, control remoto o flechas + Enter'}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
