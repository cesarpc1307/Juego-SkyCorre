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
      {/* Barra superior fija */}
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
              Niveles y Reglas
            </h1>
          </div>

          <div
            className="grid w-full grid-cols-2 gap-1.5 sm:w-auto"
            role="tablist"
            aria-label="Niveles y reglas"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'levels'}
              onClick={() => setActiveTab('levels')}
              className={`flex h-9 items-center justify-center gap-1.5 rounded-xl border px-4 text-xs font-bold transition-colors whitespace-nowrap cursor-pointer sm:h-10 sm:text-sm ${
                activeTab === 'levels'
                  ? 'border-amber-700 bg-amber-700 text-white shadow-xs'
                  : 'border-slate-900/10 bg-slate-50 text-slate-700 hover:bg-slate-100'
              }`}
            >
              <Flag className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Niveles</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'rules'}
              onClick={() => setActiveTab('rules')}
              className={`flex h-9 items-center justify-center gap-1.5 rounded-xl border px-4 text-xs font-bold transition-colors whitespace-nowrap cursor-pointer sm:h-10 sm:text-sm ${
                activeTab === 'rules'
                  ? 'border-amber-700 bg-amber-700 text-white shadow-xs'
                  : 'border-slate-900/10 bg-slate-50 text-slate-700 hover:bg-slate-100'
              }`}
            >
              <HelpCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Cómo jugar</span>
            </button>
          </div>
        </div>
      </div>

      {/* Contenido sin desborde horizontal */}
      <div className="mx-auto flex w-full max-w-[1600px] flex-1 min-h-0 flex-col justify-center overflow-y-auto px-3 py-3 sm:px-6 lg:px-10 sm:py-5">
        {activeTab === 'levels' && (
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-4 sm:gap-3.5">
            {BASE_LEVELS.map((lvl) => (
              <div
                key={lvl.level}
                className="flex flex-col justify-between rounded-2xl border border-slate-900/10 bg-white p-3 sm:p-4"
              >
                <div>
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="font-mono text-sm font-bold text-amber-800 sm:text-base">
                      Nivel {lvl.level}
                    </span>
                    <span className="text-[11px] font-medium text-slate-500 truncate">
                      {SCENARIOS[lvl.scenario].name}
                    </span>
                  </div>
                  <h2 className="mt-1 text-xs font-bold text-slate-900 sm:text-sm">
                    {lvl.title}
                  </h2>
                </div>

                <div className="mt-2.5 grid grid-cols-2 gap-1.5 border-t border-slate-900/10 pt-2 text-[11px] text-slate-600 font-mono tabular-nums">
                  <span>Meta: {lvl.targetItems}</span>
                  <span className="text-right">Charcos: {lvl.mudCount}</span>
                </div>
              </div>
            ))}

            <div className="flex flex-col justify-between rounded-2xl border border-amber-700/30 bg-amber-50/70 p-3 sm:p-4">
              <div>
                <div className="flex items-baseline justify-between gap-2">
                  <span className="font-mono text-sm font-bold text-amber-900 sm:text-base">
                    Nivel 7+
                  </span>
                  <span className="text-[11px] font-medium text-amber-800">Continuo</span>
                </div>
                <h2 className="mt-1 text-xs font-bold text-slate-900 sm:text-sm">
                  Modo Maestro
                </h2>
              </div>
              <div className="mt-2.5 grid grid-cols-2 gap-1.5 border-t border-amber-700/15 pt-2 text-[11px] text-amber-900 font-mono tabular-nums">
                <span>Meta: 12+</span>
                <span className="text-right">Hasta 14</span>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'rules' && (
          <div className="grid gap-3 sm:grid-cols-2 sm:gap-4">
            <div className="rounded-2xl border border-slate-900/10 bg-white p-4 space-y-1.5">
              <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                <Gamepad2 className="h-4 w-4 text-amber-700" />
                <span>Controles sencillos</span>
              </div>
              <p className="text-xs leading-relaxed text-slate-600 sm:text-sm">
                Usa las flechas del control remoto, gamepad, teclado (flechas o WASD) o desliza el
                dedo sobre la pantalla en celular y tablet. Presiona <strong>Esc</strong> para
                salir de la partida cuando quieras.
              </p>
            </div>

            <div className="rounded-2xl border border-slate-900/10 bg-white p-4 space-y-1.5">
              <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                <Heart className="h-4 w-4 text-rose-600" />
                <span>3 vidas por nivel</span>
              </div>
              <p className="text-xs leading-relaxed text-slate-600 sm:text-sm">
                Si pierdes una vida no regresas al Nivel 1: puedes reintentar el mismo nivel. Al
                quedar 1 vida aparecerán corazones en el tablero para recuperar hasta 3 vidas.
              </p>
            </div>

            <div className="rounded-2xl border border-slate-900/10 bg-white p-4 space-y-1.5">
              <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                <Sparkles className="h-4 w-4 text-sky-600" />
                <span>Bordes continuos</span>
              </div>
              <p className="text-xs leading-relaxed text-slate-600 sm:text-sm">
                Si Sky cruza un borde o esquina de la pantalla, aparece automáticamente en el lado
                opuesto con un destello guía para seguir la aventura sin detenerse.
              </p>
            </div>

            <div className="rounded-2xl border border-slate-900/10 bg-white p-4 space-y-1.5">
              <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                <Flag className="h-4 w-4 text-emerald-700" />
                <span>Guardado en tu dispositivo</span>
              </div>
              <p className="text-xs leading-relaxed text-slate-600 sm:text-sm">
                Cada jugador guarda sus récords y selección de perrito líder localmente en este
                dispositivo, funcionando con o sin conexión.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
