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
      <div className="shrink-0 border-b border-slate-900/10 bg-white">
        <div className="mx-auto flex w-full max-w-[1600px] flex-wrap items-center justify-between gap-2 px-3 py-2.5 sm:px-6 lg:px-10 sm:py-3">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              data-default-focus="true"
              onClick={onBackToGame}
              className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-slate-900/15 bg-slate-50 px-3 text-xs font-bold text-slate-800 transition-colors hover:bg-slate-100 whitespace-nowrap cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Atrás</span>
            </button>
            <h1 className="text-base font-bold tracking-tight text-slate-900 sm:text-xl">
              Escenarios y Arte
            </h1>
          </div>

          <div
            className="grid w-full grid-cols-3 gap-1.5 sm:w-auto"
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
                  className={`flex h-9 items-center justify-center gap-1.5 rounded-xl border px-3 text-xs font-bold transition-colors whitespace-nowrap cursor-pointer sm:h-10 sm:text-sm ${
                    selected
                      ? 'border-amber-700 bg-amber-700 text-white shadow-xs'
                      : 'border-slate-900/10 bg-slate-50 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Contenido adaptable por pestaña */}
      <div className="mx-auto flex w-full max-w-[1600px] flex-1 min-h-0 flex-col justify-center overflow-y-auto px-3 py-3 sm:px-6 lg:px-10 sm:py-5">
        {activeTab === 'scenarios' && (
          <div className="grid gap-3 md:grid-cols-3 sm:gap-5">
            {SCENARIO_ORDER.map((id) => {
              const sc = SCENARIOS[id];
              return (
                <div
                  key={id}
                  className="flex flex-col overflow-hidden rounded-2xl border border-slate-900/10 bg-white shadow-xs"
                >
                  <div className="flex items-center justify-center bg-slate-100 p-2 sm:p-3">
                    <LiveAssetPreview
                      asset={{ kind: 'scenario', scenario: id, leaderBreed }}
                      width={320}
                      height={190}
                      className="h-28 w-full rounded-lg border border-slate-900/10 object-cover sm:h-40 md:h-44"
                    />
                  </div>
                  <div className="flex flex-1 items-center justify-between gap-3 p-3.5 sm:flex-col sm:items-stretch sm:p-4">
                    <div className="min-w-0">
                      <h2 className="truncate text-sm font-bold text-slate-900 sm:text-base">
                        {sc.name}
                      </h2>
                      <p className="mt-0.5 text-xs text-slate-600 line-clamp-2">{sc.subtitle}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onPlayScenario(id)}
                      className="inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-xl bg-amber-700 px-3.5 text-xs font-bold text-white transition-colors hover:bg-amber-800 whitespace-nowrap cursor-pointer sm:mt-3"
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
          <div className="space-y-4">
            <div>
              <h2 className="text-sm font-bold text-slate-900 sm:text-base">
                Elige a Sky o a cualquiera de las 5 razas populares
              </h2>
              <div className="mt-2.5 grid grid-cols-2 gap-2.5 lg:grid-cols-3">
                {LEADER_BREEDS.map((breed) => {
                  const spec = LEADER_BREED_SPECS[breed];
                  const active = leaderBreed === breed;
                  return (
                    <button
                      key={breed}
                      type="button"
                      onClick={() => onSelectLeaderBreed(breed)}
                      className={`flex items-center justify-between gap-2.5 rounded-2xl border p-2.5 text-left transition-colors cursor-pointer sm:p-3.5 ${
                        active
                          ? 'border-amber-700 bg-amber-50 ring-1 ring-amber-700/20'
                          : 'border-slate-900/10 bg-white hover:bg-slate-50'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-100/75 sm:h-13 sm:w-13">
                          <LiveAssetPreview
                            asset={{ kind: 'leader', breed }}
                            width={46}
                            height={46}
                          />
                        </div>
                        <div className="min-w-0">
                          <div className="truncate text-xs font-bold text-slate-900 sm:text-sm">
                            {spec.shortName}
                          </div>
                          <div className="truncate text-[11px] text-slate-500">
                            {breed === 'poodle' ? 'Perrita líder' : 'Raza popular'}
                          </div>
                        </div>
                      </div>
                      {active && (
                        <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-amber-700 text-white">
                          <Check className="h-3.5 w-3.5" />
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="border-t border-slate-900/10 pt-3">
              <h3 className="text-xs font-bold text-slate-700 sm:text-sm">
                Amigos que se unen a la manada
              </h3>
              <div className="mt-2 grid grid-cols-5 gap-2">
                {PUP_BREEDS.map((breed, idx) => (
                  <div
                    key={breed}
                    className="flex flex-col items-center rounded-xl border border-slate-900/10 bg-white p-2 text-center"
                  >
                    <LiveAssetPreview
                      asset={{
                        kind: 'puppy',
                        breed,
                        collarColor: PUP_COLLAR_COLORS[idx % PUP_COLLAR_COLORS.length],
                      }}
                      width={42}
                      height={42}
                    />
                    <span className="mt-1 truncate w-full text-[11px] font-semibold text-slate-700">
                      {BREED_LABELS[breed]}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'items' && (
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-4">
            {(['bone', 'duck', 'frisbee', 'teddy', 'heart'] as const).map((type) => {
              const spec = COLLECTIBLE_SPECS[type];
              return (
                <div
                  key={type}
                  className="flex flex-col justify-between rounded-2xl border border-slate-900/10 bg-white p-3 sm:p-4"
                >
                  <div className="flex items-center gap-2.5">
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

            <div className="flex flex-col justify-between rounded-2xl border border-rose-700/20 bg-white p-3 sm:p-4">
              <div className="flex items-center gap-2.5">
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
  );
}
