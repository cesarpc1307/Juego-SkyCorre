import { useState } from 'react';
import {
  ArrowLeft,
  Check,
  Dog,
  HardDrive,
  Monitor,
  Music,
  Sliders,
  Sparkles,
  Trash2,
  Trophy,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { LEADER_BREEDS, LEADER_BREED_SPECS } from '../game/levels';
import { SCENARIOS, SCENARIO_ORDER } from '../game/scenarios';
import type { LeaderBreed, ResolutionPreset, ScenarioId } from '../game/types';
import { LiveAssetPreview } from './LiveAssetPreview';

type SettingsTab = 'dog' | 'audio' | 'screen' | 'data';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  resolutionPreset: ResolutionPreset;
  onChangeResolutionPreset: (preset: ResolutionPreset) => void;
  leaderBreed: LeaderBreed;
  onChangeLeaderBreed: (breed: LeaderBreed) => void;
  selectedScenario: ScenarioId;
  onSelectScenario: (scenario: ScenarioId) => void;
  muted: boolean;
  onToggleMute: () => void;
  musicEnabled: boolean;
  onToggleMusic: () => void;
  sfxEnabled: boolean;
  onToggleSfx: () => void;
  onTestAudio: () => void;
  localPlayersCount: number;
  localScoresCount: number;
  onOpenScoreboard: () => void;
  onClearLocalData: () => void;
}

export function SettingsModal({
  isOpen,
  onClose,
  resolutionPreset,
  onChangeResolutionPreset,
  leaderBreed,
  onChangeLeaderBreed,
  selectedScenario,
  onSelectScenario,
  muted,
  onToggleMute,
  musicEnabled,
  onToggleMusic,
  sfxEnabled,
  onToggleSfx,
  onTestAudio,
  localPlayersCount,
  localScoresCount,
  onOpenScoreboard,
  onClearLocalData,
}: SettingsModalProps) {
  const [activeTab, setActiveTab] = useState<SettingsTab>('dog');
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);

  if (!isOpen) return null;

  const handleConfirmReset = () => {
    onClearLocalData();
    setConfirmResetOpen(false);
  };

  const tabs: { id: SettingsTab; label: string; icon: typeof Dog }[] = [
    { id: 'dog', label: 'Perrito', icon: Dog },
    { id: 'audio', label: 'Audio', icon: Volume2 },
    { id: 'screen', label: 'Pantalla', icon: Monitor },
    { id: 'data', label: 'Datos', icon: HardDrive },
  ];

  return (
    <div
      data-focus-scope="modal"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-2.5 backdrop-blur-[2px] sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-modal-title"
    >
      <div className="flex max-h-[94dvh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-slate-900/10 bg-white shadow-2xl">
        {/* Cabecera fija con botón Atrás claro */}
        <div className="flex shrink-0 items-center justify-between gap-3 border-b border-slate-900/10 px-4 py-3 sm:px-6 sm:py-3.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <Sliders className="h-5 w-5 shrink-0 text-amber-700" aria-hidden="true" />
            <h2
              id="settings-modal-title"
              className="truncate text-lg font-bold text-slate-900 sm:text-xl"
            >
              Configuraciones
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Volver atrás"
            className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-slate-900/15 bg-slate-50 px-3 text-xs font-bold text-slate-800 transition-colors hover:bg-slate-100 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Atrás</span>
          </button>
        </div>

        {/* Pestañas navegables con control remoto (sin scroll) */}
        <div className="shrink-0 border-b border-slate-900/10 bg-slate-50/80 px-3 py-2 sm:px-6">
          <div className="grid grid-cols-4 gap-1.5" role="tablist" aria-label="Categorías">
            {tabs.map((tab, idx) => {
              const Icon = tab.icon;
              const selected = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  data-default-focus={idx === 0 ? 'true' : undefined}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex h-10 items-center justify-center gap-1.5 rounded-xl border px-2 text-xs font-bold transition-colors whitespace-nowrap cursor-pointer sm:h-11 sm:text-sm ${
                    selected
                      ? 'border-amber-700 bg-amber-700 text-white shadow-xs'
                      : 'border-slate-900/10 bg-white text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span className="truncate">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Cuerpo compacto por pestaña (diseñado para caber sin scroll en móvil, tablet y PC) */}
        <div className="flex-1 min-h-0 overflow-y-auto px-4 py-3.5 sm:px-6 sm:py-5">
          {activeTab === 'dog' && (
            <div className="space-y-3">
              <p className="text-xs text-slate-600 sm:text-sm">
                Elige a <strong>Sky</strong> o cualquiera de las razas populares para guiar la
                manada:
              </p>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-2.5">
                {LEADER_BREEDS.map((breed) => {
                  const spec = LEADER_BREED_SPECS[breed];
                  const selected = leaderBreed === breed;
                  return (
                    <button
                      key={breed}
                      type="button"
                      onClick={() => onChangeLeaderBreed(breed)}
                      className={`flex items-center gap-2.5 rounded-xl border p-2.5 text-left transition-colors cursor-pointer sm:p-3 ${
                        selected
                          ? 'border-amber-700 bg-amber-50 text-slate-900 ring-1 ring-amber-700/20'
                          : 'border-slate-900/10 bg-slate-50/70 text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-100/75 sm:h-12 sm:w-12">
                        <LiveAssetPreview
                          asset={{ kind: 'leader', breed }}
                          width={42}
                          height={42}
                        />
                      </div>
                      <div className="min-w-0">
                        <div className="truncate text-xs font-bold text-slate-900 sm:text-sm">
                          {spec.shortName}
                        </div>
                        <div className="truncate text-[11px] text-slate-500">
                          {breed === 'poodle' ? 'Protagonista' : 'Popular'}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {activeTab === 'audio' && (
            <div className="space-y-3">
              <p className="text-xs text-slate-600 sm:text-sm">
                Activa o silencia la música de fondo y los efectos del juego:
              </p>
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={onToggleMusic}
                  className={`flex h-13 items-center justify-between gap-3 rounded-xl border px-4 text-sm font-bold transition-colors cursor-pointer ${
                    musicEnabled && !muted
                      ? 'border-amber-700/40 bg-amber-50 text-amber-950'
                      : 'border-slate-900/12 bg-slate-50 text-slate-600'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Music className="h-4 w-4 text-amber-700" />
                    <span>Música de fondo</span>
                  </span>
                  <span className="text-xs font-mono">
                    {musicEnabled ? 'ACTIVA' : 'APAGADA'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={onToggleSfx}
                  className={`flex h-13 items-center justify-between gap-3 rounded-xl border px-4 text-sm font-bold transition-colors cursor-pointer ${
                    sfxEnabled && !muted
                      ? 'border-amber-700/40 bg-amber-50 text-amber-950'
                      : 'border-slate-900/12 bg-slate-50 text-slate-600'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Sparkles className="h-4 w-4 text-amber-700" />
                    <span>Efectos de sonido</span>
                  </span>
                  <span className="text-xs font-mono">
                    {sfxEnabled ? 'ACTIVOS' : 'APAGADOS'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={onToggleMute}
                  className={`flex h-13 items-center justify-between gap-3 rounded-xl border px-4 text-sm font-bold transition-colors cursor-pointer ${
                    !muted
                      ? 'border-emerald-700/30 bg-emerald-50 text-emerald-900'
                      : 'border-rose-700/30 bg-rose-50 text-rose-900'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                    <span>Sonido general</span>
                  </span>
                  <span className="text-xs font-mono">{muted ? 'SILENCIO' : 'ACTIVO'}</span>
                </button>

                <button
                  type="button"
                  onClick={onTestAudio}
                  className="flex h-13 items-center justify-center gap-2.5 rounded-xl bg-amber-700 px-4 text-sm font-bold text-white transition-colors hover:bg-amber-800 cursor-pointer"
                >
                  <Volume2 className="h-4 w-4" />
                  <span>Probar sonido ahora</span>
                </button>
              </div>
            </div>
          )}

          {activeTab === 'screen' && (
            <div className="space-y-4">
              <p className="text-xs text-slate-600 sm:text-sm">
                El juego se adapta automáticamente a toda la pantalla en celular, tablet,
                computadora o TV.
              </p>

              <div>
                <span className="mb-1.5 block text-xs font-semibold text-slate-600">
                  Nitidez del tablero
                </span>
                <div className="grid grid-cols-4 gap-1.5 rounded-xl bg-slate-100 p-1">
                  {(
                    [
                      { id: 'auto', label: 'Auto' },
                      { id: '1x', label: '1x' },
                      { id: '2x', label: 'HD' },
                      { id: '3x', label: '4K' },
                    ] as const
                  ).map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => onChangeResolutionPreset(item.id)}
                      className={`h-11 rounded-lg text-xs font-bold transition-colors cursor-pointer sm:text-sm ${
                        resolutionPreset === item.id
                          ? 'bg-white text-slate-900 shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <span className="mb-1.5 block text-xs font-semibold text-slate-600">
                  Escenario inicial
                </span>
                <div className="grid grid-cols-3 gap-1.5 rounded-xl bg-slate-100 p-1">
                  {SCENARIO_ORDER.map((id) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => onSelectScenario(id)}
                      className={`h-11 rounded-lg px-2 text-xs font-bold transition-colors truncate cursor-pointer sm:text-sm ${
                        selectedScenario === id
                          ? 'bg-white text-slate-900 shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {SCENARIOS[id].name}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'data' && (
            <div className="space-y-3.5">
              <p className="text-xs text-slate-600 sm:text-sm">
                Tus cuentas y puntajes se guardan localmente en este dispositivo, sin internet ni
                servidores externos.
              </p>

              <div className="grid grid-cols-2 gap-2.5 rounded-xl border border-slate-900/10 bg-slate-50 p-3.5 text-center">
                <div>
                  <div className="text-xs text-slate-500">Cuentas aquí</div>
                  <div className="mt-0.5 font-mono text-xl font-bold tabular-nums text-slate-900">
                    {localPlayersCount}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-slate-500">Partidas guardadas</div>
                  <div className="mt-0.5 font-mono text-xl font-bold tabular-nums text-slate-900">
                    {localScoresCount}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenScoreboard();
                  }}
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-slate-900/15 bg-white px-4 text-sm font-bold text-slate-800 hover:bg-slate-50 whitespace-nowrap cursor-pointer"
                >
                  <Trophy className="h-4 w-4 text-amber-700" />
                  <span>Ver registros</span>
                </button>

                {(localPlayersCount > 0 || localScoresCount > 0) && (
                  <button
                    type="button"
                    onClick={() => setConfirmResetOpen(true)}
                    className="inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-rose-700/25 bg-rose-50 px-4 text-sm font-bold text-rose-800 hover:bg-rose-100 whitespace-nowrap cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" />
                    <span>Reiniciar datos</span>
                  </button>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Pie fijo siempre visible para guardar/volver con 1 clic en control remoto */}
        <div className="flex shrink-0 items-center justify-between gap-3 border-t border-slate-900/10 bg-slate-50/70 px-4 py-3 sm:px-6">
          <span className="text-[11px] text-slate-500">
            Los cambios se guardan al instante
          </span>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-10 items-center gap-2 rounded-xl bg-amber-700 px-5 text-xs font-bold text-white transition-colors hover:bg-amber-800 whitespace-nowrap cursor-pointer sm:h-11 sm:text-sm"
          >
            <Check className="h-4 w-4" />
            <span>Guardar y volver</span>
          </button>
        </div>
      </div>

      {confirmResetOpen && (
        <div
          data-focus-scope="modal"
          className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/65 p-4 backdrop-blur-[2px]"
          role="alertdialog"
          aria-modal="true"
          aria-labelledby="confirm-reset-local-title"
        >
          <div className="w-full max-w-sm rounded-2xl border border-rose-700/25 bg-white p-5 shadow-2xl space-y-4">
            <div>
              <h3 id="confirm-reset-local-title" className="text-base font-bold text-slate-900">
                Reiniciar datos locales
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-700 sm:text-sm">
                Se borrarán los{' '}
                <strong>
                  {localPlayersCount} {localPlayersCount === 1 ? 'jugador' : 'jugadores'}
                </strong>{' '}
                y las{' '}
                <strong>
                  {localScoresCount} {localScoresCount === 1 ? 'partida' : 'partidas'}
                </strong>{' '}
                de este dispositivo.
              </p>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                data-default-focus="true"
                onClick={() => setConfirmResetOpen(false)}
                className="flex-1 rounded-xl border border-slate-900/15 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleConfirmReset}
                className="flex-1 rounded-xl bg-rose-700 px-4 py-2.5 text-xs font-bold text-white hover:bg-rose-800 cursor-pointer"
              >
                Sí, borrar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
