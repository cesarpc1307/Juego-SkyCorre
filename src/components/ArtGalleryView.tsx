import { useState } from 'react';
import { ArrowLeft, Check, Dog, Gift, Map, Play } from 'lucide-react';
import {
  COLLECTIBLE_SPECS,
  LEADER_BREEDS,
  LEADER_BREED_SPECS,
  PUP_BREEDS,
  PUP_COLLAR_COLORS,
} from '../game/levels';
import { SCENARIOS, SCENARIO_ORDER } from '../game/scenarios';
import type { LeaderBreed, PupBreed, ScenarioId } from '../game/types';
import { LiveAssetPreview } from './LiveAssetPreview';

type GalleryTab = 'scenarios' | 'dogs' | 'items';

interface ArtGalleryViewProps {
  onPlayScenario: (scenario: ScenarioId) => void;
  onBackToGame: () => void;
  leaderBreed: LeaderBreed;
  onSelectLeaderBreed: (breed: LeaderBreed) => void;
}

const BREED_LABELS: Record<PupBreed, string> = {
  spotted: 'Dálmata',
  golden: 'Golden',
  chocolate: 'Labrador',
  terrier: 'Terrier',
  corgi: 'Corgi',
};

export function ArtGalleryView({
  onPlayScenario,
  onBackToGame,
  leaderBreed,
  onSelectLeaderBreed,
}: ArtGalleryViewProps) {
  const [activeTab, setActiveTab] = useState<GalleryTab>('scenarios');

  const tabs: { id: GalleryTab; label: string; icon: typeof Map }[] = [
    { id: 'scenarios', label: 'Escenarios', icon: Map },
    { id: 'dogs', label: 'Perritos', icon: Dog },
    { id: 'items', label: 'Premios', icon: Gift },
  ];

  return (
    <div className="flex h-dvh w-full flex-col overflow-hidden bg-[#f6f5f0] text-slate-900">
      {/* Barra superior fija con botón Atrás y pestañas para control remoto */}
      <div className="safe-pt safe-px shrink-0 border-b border-slate-900/10 bg-white">
        <div className="mx-auto flex w-full max-w-[1680px] flex-wrap sm:flex-nowrap items-center justify-between gap-2 px-3 py-2 sm:px-6 lg:px-10 sm:py-3 compact-tablet:py-2 short-landscape:py-1.5 tv-large:py-3.5">
          <div className="flex min-w-0 items-center gap-2.5">
            <button
              type="button"
              data-default-focus="true"
              onClick={onBackToGame}
              className="inline-flex h-9 sm:h-10 compact-tablet:h-9 short-landscape:h-8 tv-large:h-11 shrink-0 items-center gap-1.5 rounded-xl border border-slate-900/15 bg-slate-50 px-3 text-xs tv-large:text-sm font-bold text-slate-800 transition-colors hover:bg-slate-100 whitespace-nowrap cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Atrás</span>
            </button>
            <h1 className="min-w-0 truncate text-base font-bold tracking-tight text-slate-900 sm:text-xl tv-large:text-2xl compact-tablet:text-base short-landscape:text-sm">
              Escenarios y Arte
            </h1>
          </div>

          <div
            className="grid w-full min-w-0 grid-cols-3 gap-1.5 sm:w-auto shrink-0"
            role="tablist"
            aria-label="Secciones de arte"
          >
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const selected = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex h-9 min-w-0 items-center justify-center gap-1 rounded-xl border px-2 text-xs font-bold transition-colors whitespace-nowrap cursor-pointer sm:h-10 compact-tablet:h-9 tv-large:h-11 sm:gap-1.5 sm:px-3.5 sm:text-sm tv-large:text-base short-landscape:h-8 ${
                    selected
                      ? 'border-amber-700 bg-amber-700 text-white shadow-xs'
                      : 'border-slate-900/10 bg-slate-50 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span className="truncate">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Contenido adaptable por pestaña (my-auto evita recortar arriba en móviles cortos) */}
      <div className="safe-pb safe-px flex-1 min-h-0 min-w-0 overflow-y-auto overflow-x-hidden px-3 py-3 sm:px-6 lg:px-10 sm:py-4 compact-tablet:py-2.5 short-landscape:py-2 tv-large:py-6">
        <div className="mx-auto flex min-h-full w-full min-w-0 max-w-[1680px] flex-col">
          <div className="my-auto w-full min-w-0">
        {activeTab === 'scenarios' && (
          <div className="grid min-w-0 gap-3 sm:grid-cols-2 md:grid-cols-3 min-[600px]:landscape:grid-cols-3 sm:gap-4 compact-tablet:gap-2.5 short-landscape:gap-2.5 tv-large:gap-6">
            {SCENARIO_ORDER.map((id) => {
              const sc = SCENARIOS[id];
              return (
                <div
                  key={id}
                  className="flex min-w-0 flex-col overflow-hidden rounded-2xl border border-slate-900/10 bg-white shadow-xs"
                >
                  <div className="flex min-w-0 items-center justify-center bg-slate-100 p-2 sm:p-2.5 compact-tablet:p-1.5 short-landscape:p-1.5">
                    <div className="relative h-28 w-full overflow-hidden rounded-lg border border-slate-900/10 sm:h-32 md:h-36 compact-tablet:h-24 short-landscape:h-24 tv-large:h-48">
                      <LiveAssetPreview
                        asset={{ kind: 'scenario', scenario: id, leaderBreed }}
                        width={320}
                        height={190}
                        className="absolute inset-0 h-full w-full"
                      />
                    </div>
                  </div>
                  <div className="flex min-w-0 flex-1 items-center justify-between gap-3 p-3 sm:flex-col sm:items-stretch sm:p-3.5 compact-tablet:p-2.5 tv-large:p-5">
                    <div className="min-w-0">
                      <h2 className="truncate text-sm font-bold text-slate-900 sm:text-base tv-large:text-xl">
                        {sc.name}
                      </h2>
                      <p className="mt-0.5 text-xs tv-large:text-sm text-slate-600 line-clamp-2">{sc.subtitle}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onPlayScenario(id)}
                      className="inline-flex h-10 compact-tablet:h-9 tv-large:h-12 shrink-0 items-center justify-center gap-1.5 rounded-xl bg-amber-700 px-3.5 text-xs tv-large:text-base font-bold text-white transition-colors hover:bg-amber-800 whitespace-nowrap cursor-pointer sm:mt-2 compact-tablet:mt-1"
                    >
                      <Play className="h-3.5 w-3.5 fill-current" />
                      <span>Jugar aquí</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {activeTab === 'dogs' && (
          <div className="space-y-4 compact-tablet:space-y-2.5 min-w-0">
            <div className="min-w-0">
              <h2 className="text-sm font-bold text-slate-900 sm:text-base tv-large:text-xl">
                Elige a Sky o a cualquiera de las 5 razas populares
              </h2>
              <div className="mt-2.5 compact-tablet:mt-1.5 grid min-w-0 grid-cols-2 gap-2 sm:gap-2.5 md:grid-cols-3 min-[600px]:landscape:grid-cols-3 tv-large:gap-4">
                {LEADER_BREEDS.map((breed) => {
                  const spec = LEADER_BREED_SPECS[breed];
                  const active = leaderBreed === breed;
                  return (
                    <button
                      key={breed}
                      type="button"
                      onClick={() => onSelectLeaderBreed(breed)}
                      className={`relative flex min-w-0 items-center gap-2 rounded-2xl border p-2.5 text-left transition-colors cursor-pointer sm:gap-2.5 sm:p-3 compact-tablet:p-2 tv-large:p-4 ${
                        active
                          ? 'border-amber-700 bg-amber-50 ring-1 ring-amber-700/20'
                          : 'border-slate-900/10 bg-white hover:bg-slate-50'
                      }`}
                    >
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-100/75 sm:h-11 sm:w-11 compact-tablet:h-9 compact-tablet:w-9 tv-large:h-14 tv-large:w-14">
                        <LiveAssetPreview
                          asset={{ kind: 'leader', breed }}
                          width={38}
                          height={38}
                        />
                      </div>
                      <div className="min-w-0 pr-5">
                        <div className="truncate text-xs font-bold text-slate-900 sm:text-sm tv-large:text-lg">
                          {spec.shortName}
                        </div>
                        <div className="truncate text-[11px] tv-large:text-sm text-slate-500">
                          {breed === 'poodle' ? 'Perrita líder' : 'Raza popular'}
                        </div>
                      </div>
                      {active && (
                        <span className="absolute top-2 right-2 inline-flex h-5 w-5 items-center justify-center rounded-full bg-amber-700 text-white">
                          <Check className="h-3 w-3" />
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="border-t border-slate-900/10 pt-3 compact-tablet:pt-2 min-w-0">
              <h3 className="text-xs font-bold text-slate-700 sm:text-sm tv-large:text-base">
                Amigos que se unen a la manada
              </h3>
              <div className="mt-2 compact-tablet:mt-1.5 grid min-w-0 grid-cols-3 gap-2 sm:grid-cols-5 tv-large:gap-3">
                {PUP_BREEDS.map((breed, idx) => (
                  <div
                    key={breed}
                    className="flex min-w-0 flex-col items-center rounded-xl border border-slate-900/10 bg-white p-2 compact-tablet:p-1.5 tv-large:p-3 text-center"
                  >
                    <LiveAssetPreview
                      asset={{
                        kind: 'puppy',
                        breed,
                        collarColor: PUP_COLLAR_COLORS[idx % PUP_COLLAR_COLORS.length],
                      }}
                      width={40}
                      height={40}
                    />
                    <span className="mt-1 truncate w-full text-[11px] tv-large:text-sm font-semibold text-slate-700">
                      {BREED_LABELS[breed]}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'items' && (
          <div className="grid min-w-0 grid-cols-1 gap-2.5 sm:grid-cols-2 md:grid-cols-3 min-[600px]:landscape:grid-cols-3 sm:gap-3.5 compact-tablet:gap-2.5 tv-large:gap-5">
            {(['bone', 'duck', 'frisbee', 'teddy', 'heart'] as const).map((type) => {
              const spec = COLLECTIBLE_SPECS[type];
              return (
                <div
                  key={type}
                  className="flex min-w-0 flex-col justify-between rounded-2xl border border-slate-900/10 bg-white p-3 sm:p-4 compact-tablet:p-2.5 tv-large:p-5"
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-50 sm:h-12 sm:w-12">
                      <LiveAssetPreview
                        asset={{ kind: 'collectible', type }}
                        width={42}
                        height={42}
                      />
                    </div>
                    <div className="min-w-0">
                      <h3 className="truncate text-xs font-bold text-slate-900 sm:text-sm">
                        {spec.name}
                      </h3>
                      <p className="font-mono text-[11px] tabular-nums text-amber-800">
                        +{spec.points} pts ·{' '}
                        {spec.growth > 0 ? `+${spec.growth} amigo` : '+1 vida'}
                      </p>
                    </div>
                  </div>
                  <p className="mt-2 text-[11px] leading-snug text-slate-600 sm:text-xs">
                    {spec.effectDescription}
                  </p>
                </div>
              );
            })}

            <div className="flex min-w-0 flex-col justify-between rounded-2xl border border-rose-700/20 bg-white p-3 sm:p-4 compact-tablet:p-2.5 tv-large:p-5">
              <div className="flex min-w-0 items-center gap-2.5">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-stone-100 sm:h-12 sm:w-12">
                  <LiveAssetPreview
                    asset={{ kind: 'mud', scenario: 'garden' }}
                    width={42}
                    height={42}
                  />
                </div>
                <div className="min-w-0">
                  <h3 className="truncate text-xs font-bold text-slate-900 sm:text-sm">
                    Charco de Lodo
                  </h3>
                  <p className="font-mono text-[11px] text-rose-700">Obstáculo</p>
                </div>
              </div>
              <p className="mt-2 text-[11px] leading-snug text-slate-600 sm:text-xs">
                Aparece desde el Nivel 2. Evítalo para no perder una de tus 3 vidas.
              </p>
            </div>
          </div>
        )}
          </div>
        </div>
      </div>
    </div>
  );
}
