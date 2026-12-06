import { useState } from 'react';
import { ArrowLeft, Flag, Gamepad2, Heart, HelpCircle, Sparkles } from 'lucide-react';
import { BASE_LEVELS } from '../game/levels';
import { SCENARIOS } from '../game/scenarios';

type LevelsTab = 'levels' | 'rules';

interface LayersAndLevelsViewProps {
  onBackToGame: () => void;
}

export function LayersAndLevelsView({ onBackToGame }: LayersAndLevelsViewProps) {
  const [activeTab, setActiveTab] = useState<LevelsTab>('levels');

  return (
    <div className="flex h-dvh w-full flex-col overflow-hidden bg-[#f6f5f0] text-slate-900">
      {/* Barra superior fija con área segura */}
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
              Niveles y Reglas
            </h1>
          </div>

          <div
            className="grid w-full min-w-0 grid-cols-2 gap-1.5 sm:w-auto shrink-0"
            role="tablist"
            aria-label="Niveles y reglas"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'levels'}
              onClick={() => setActiveTab('levels')}
              className={`flex h-9 min-w-0 items-center justify-center gap-1.5 rounded-xl border px-3 text-xs font-bold transition-colors whitespace-nowrap cursor-pointer sm:h-10 compact-tablet:h-9 tv-large:h-11 sm:px-4 sm:text-sm tv-large:text-base short-landscape:h-8 ${
                activeTab === 'levels'
                  ? 'border-amber-700 bg-amber-700 text-white shadow-xs'
                  : 'border-slate-900/10 bg-slate-50 text-slate-700 hover:bg-slate-100'
              }`}
            >
              <Flag className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span className="truncate">Niveles</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'rules'}
              onClick={() => setActiveTab('rules')}
              className={`flex h-9 min-w-0 items-center justify-center gap-1.5 rounded-xl border px-3 text-xs font-bold transition-colors whitespace-nowrap cursor-pointer sm:h-10 compact-tablet:h-9 tv-large:h-11 sm:px-4 sm:text-sm tv-large:text-base short-landscape:h-8 ${
                activeTab === 'rules'
                  ? 'border-amber-700 bg-amber-700 text-white shadow-xs'
                  : 'border-slate-900/10 bg-slate-50 text-slate-700 hover:bg-slate-100'
              }`}
            >
              <HelpCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span className="truncate">Cómo jugar</span>
            </button>
          </div>
        </div>
      </div>

      {/* Contenido sin desborde horizontal ni recorte superior */}
      <div className="safe-pb safe-px flex-1 min-h-0 min-w-0 overflow-y-auto overflow-x-hidden px-3 py-3 sm:px-6 lg:px-10 sm:py-4 compact-tablet:py-2.5 short-landscape:py-2 tv-large:py-6">
        <div className="mx-auto flex min-h-full w-full min-w-0 max-w-[1680px] flex-col">
          <div className="my-auto w-full min-w-0">
        {activeTab === 'levels' && (
          <div className="grid min-w-0 grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-4 min-[600px]:landscape:grid-cols-4 sm:gap-3.5 compact-tablet:gap-2.5 short-landscape:gap-2 tv-large:gap-5">
            {BASE_LEVELS.map((lvl) => (
              <div
                key={lvl.level}
                className="flex min-w-0 flex-col justify-between rounded-2xl border border-slate-900/10 bg-white p-3 sm:p-4 compact-tablet:p-2.5 tv-large:p-5"
              >
                <div className="min-w-0">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="font-mono text-sm font-bold text-amber-800 sm:text-base tv-large:text-lg">
                      Nivel {lvl.level}
                    </span>
                    <span className="text-[11px] tv-large:text-xs font-medium text-slate-500 truncate">
                      {SCENARIOS[lvl.scenario].name}
                    </span>
                  </div>
                  <h2 className="mt-1 truncate text-xs font-bold text-slate-900 sm:text-sm tv-large:text-base">
                    {lvl.title}
                  </h2>
                </div>

                <div className="mt-2.5 compact-tablet:mt-2 grid grid-cols-2 gap-1 border-t border-slate-900/10 pt-2 text-[11px] tv-large:text-sm text-slate-600 font-mono tabular-nums">
                  <span className="truncate">Meta: {lvl.targetItems}</span>
                  <span className="truncate text-right">Charcos: {lvl.mudCount}</span>
                </div>
              </div>
            ))}

            <div className="flex min-w-0 flex-col justify-between rounded-2xl border border-amber-700/30 bg-amber-50/70 p-3 sm:p-4 compact-tablet:p-2.5 tv-large:p-5">
              <div className="min-w-0">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="font-mono text-sm font-bold text-amber-900 sm:text-base tv-large:text-lg">
                    Nivel 7+
                  </span>
                  <span className="text-[11px] tv-large:text-xs font-medium text-amber-800 truncate">Continuo</span>
                </div>
                <h2 className="mt-1 truncate text-xs font-bold text-slate-900 sm:text-sm tv-large:text-base">
                  Modo Maestro
                </h2>
              </div>
              <div className="mt-2.5 compact-tablet:mt-2 grid grid-cols-2 gap-1 border-t border-amber-700/15 pt-2 text-[11px] tv-large:text-sm text-amber-900 font-mono tabular-nums">
                <span className="truncate">Meta: 12+</span>
                <span className="truncate text-right">Hasta 14</span>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'rules' && (
          <div className="grid min-w-0 gap-3 sm:grid-cols-2 sm:gap-4 compact-tablet:gap-2.5 tv-large:gap-6">
            <div className="min-w-0 rounded-2xl border border-slate-900/10 bg-white p-4 compact-tablet:p-3 tv-large:p-6 space-y-1.5">
              <div className="flex items-center gap-2 text-sm tv-large:text-lg font-bold text-slate-900">
                <Gamepad2 className="h-4 w-4 text-amber-700" />
                <span>Controles sencillos</span>
              </div>
              <p className="text-xs leading-relaxed text-slate-600 sm:text-sm tv-large:text-base">
                Desliza el dedo sobre la pantalla en celular o tablet, o usa control remoto, gamepad
                y flechas del teclado. Presiona <strong>Esc</strong> o el botón salir cuando quieras
                volver.
              </p>
            </div>

            <div className="min-w-0 rounded-2xl border border-slate-900/10 bg-white p-4 compact-tablet:p-3 tv-large:p-6 space-y-1.5">
              <div className="flex items-center gap-2 text-sm tv-large:text-lg font-bold text-slate-900">
                <Heart className="h-4 w-4 text-rose-600" />
                <span>3 vidas por nivel</span>
              </div>
              <p className="text-xs leading-relaxed text-slate-600 sm:text-sm tv-large:text-base">
                Si pierdes una vida no regresas al Nivel 1: puedes reintentar el mismo nivel. Al
                quedar 1 vida aparecerán corazones en el tablero para recuperar hasta 3 vidas.
              </p>
            </div>

            <div className="min-w-0 rounded-2xl border border-slate-900/10 bg-white p-4 compact-tablet:p-3 tv-large:p-6 space-y-1.5">
              <div className="flex items-center gap-2 text-sm tv-large:text-lg font-bold text-slate-900">
                <Sparkles className="h-4 w-4 text-sky-600" />
                <span>Bordes continuos</span>
              </div>
              <p className="text-xs leading-relaxed text-slate-600 sm:text-sm tv-large:text-base">
                Si Sky cruza un borde o esquina de la pantalla, aparece automáticamente en el lado
                opuesto con un destello guía para seguir la aventura sin detenerse.
              </p>
            </div>

            <div className="min-w-0 rounded-2xl border border-slate-900/10 bg-white p-4 compact-tablet:p-3 tv-large:p-6 space-y-1.5">
              <div className="flex items-center gap-2 text-sm tv-large:text-lg font-bold text-slate-900">
                <Flag className="h-4 w-4 text-emerald-700" />
                <span>Guardado en tu dispositivo</span>
              </div>
              <p className="text-xs leading-relaxed text-slate-600 sm:text-sm tv-large:text-base">
                Cada jugador guarda sus récords y selección de perrito líder localmente en este
                dispositivo, funcionando con o sin conexión.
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
