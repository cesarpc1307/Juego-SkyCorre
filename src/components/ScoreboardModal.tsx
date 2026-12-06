import { useState } from 'react';
import { ArrowLeft, Download, Trash2, Trophy } from 'lucide-react';
import type { LocalPlayerProfile, ScoreRecord } from '../game/types';

interface ScoreboardModalProps {
  isOpen: boolean;
  isTopLayer?: boolean;
  onClose: () => void;
  records: ScoreRecord[];
  profiles: LocalPlayerProfile[];
  onClearLocalData: () => void;
}

function escapeCsvCell(value: string | number): string {
  const str = String(value);
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function ScoreboardModal({
  isOpen,
  isTopLayer = true,
  onClose,
  records,
  profiles,
  onClearLocalData,
}: ScoreboardModalProps) {
  const [selectedPlayer, setSelectedPlayer] = useState<string>('ALL');
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);

  if (!isOpen) return null;

  const filteredRecords =
    selectedPlayer === 'ALL'
      ? records
      : records.filter(
          (rec) => rec.playerName.trim().toLowerCase() === selectedPlayer.toLowerCase()
        );

  const handleExportCsv = () => {
    if (filteredRecords.length === 0) return;
    const headers = ['Jugador', 'Puntos', 'Nivel', 'Escenario', 'Manada', 'Fecha'];
    const lines = [
      headers.map(escapeCsvCell).join(','),
      ...filteredRecords.map((r) =>
        [r.playerName, r.score, r.level, r.scenario, r.packCount, r.playedAt]
          .map(escapeCsvCell)
          .join(',')
      ),
    ];
    const blob = new Blob(['\uFEFF' + lines.join('\r\n')], {
      type: 'text/csv;charset=utf-8;',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'sky-corre-registros.csv';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div
      data-focus-scope={isTopLayer && !confirmClearOpen ? 'modal' : 'modal-inactive'}
      inert={!isTopLayer || undefined}
      className="safe-p fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-[2px] sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="scoreboard-modal-title"
    >
      <div
        inert={confirmClearOpen || undefined}
        className="flex max-h-[92dvh] w-full max-w-3xl tv-large:max-w-4xl flex-col overflow-hidden rounded-2xl border border-slate-900/10 bg-white shadow-2xl"
      >
        {/* Cabecera fija con botón Atrás visible */}
        <div className="flex shrink-0 items-center justify-between gap-3 border-b border-slate-900/10 px-4 py-3 sm:px-6 sm:py-3.5 compact-tablet:py-2.5 short-landscape:py-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <Trophy className="h-5 w-5 shrink-0 text-amber-700" aria-hidden="true" />
            <div className="min-w-0">
              <h2
                id="scoreboard-modal-title"
                className="truncate text-lg font-bold text-slate-900 sm:text-xl tv-large:text-2xl compact-tablet:text-base"
              >
                Registros y Récords
              </h2>
            </div>
          </div>

          <button
            type="button"
            data-default-focus="true"
            onClick={onClose}
            aria-label="Volver atrás"
            className="inline-flex h-10 compact-tablet:h-9 short-landscape:h-8 tv-large:h-11 items-center gap-1.5 rounded-xl border border-slate-900/15 bg-slate-50 px-3 text-xs tv-large:text-sm font-bold text-slate-800 transition-colors hover:bg-slate-100 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Atrás</span>
          </button>
        </div>

        {/* Barra compacta de acciones y filtro */}
        <div className="shrink-0 space-y-2 border-b border-slate-900/10 bg-slate-50/80 px-4 py-2.5 sm:px-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-3 text-xs text-slate-600">
              <span>
                Jugadores:{' '}
                <strong className="font-mono tabular-nums text-slate-900">{profiles.length}</strong>
              </span>
              <span>
                Partidas:{' '}
                <strong className="font-mono tabular-nums text-slate-900">{records.length}</strong>
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              {filteredRecords.length > 0 && (
                <button
                  type="button"
                  onClick={handleExportCsv}
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-900/15 bg-white px-2.5 text-xs font-bold text-slate-800 hover:bg-slate-50 whitespace-nowrap cursor-pointer"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>CSV</span>
                </button>
              )}
              {(records.length > 0 || profiles.length > 0) && (
                <button
                  type="button"
                  onClick={() => setConfirmClearOpen(true)}
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-rose-700/20 bg-rose-50 px-2.5 text-xs font-bold text-rose-800 hover:bg-rose-100 whitespace-nowrap cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Borrar</span>
                </button>
              )}
            </div>
          </div>

          {profiles.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setSelectedPlayer('ALL')}
                className={`h-8 rounded-lg border px-2.5 text-xs font-bold transition-colors cursor-pointer ${
                  selectedPlayer === 'ALL'
                    ? 'border-amber-700 bg-amber-700 text-white'
                    : 'border-slate-900/10 bg-white text-slate-700 hover:bg-slate-100'
                }`}
              >
                Todos ({records.length})
              </button>
              {profiles.slice(0, 6).map((profile) => (
                <button
                  key={profile.name}
                  type="button"
                  onClick={() => setSelectedPlayer(profile.name)}
                  className={`h-8 rounded-lg border px-2.5 text-xs font-bold transition-colors cursor-pointer ${
                    selectedPlayer.toLowerCase() === profile.name.toLowerCase()
                      ? 'border-amber-700 bg-amber-700 text-white'
                      : 'border-slate-900/10 bg-white text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {profile.name} · {profile.bestScore}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Lista adaptable (tarjetas sin scroll horizontal en móvil + tabla limpia en tablet/PC) */}
        <div className="flex-1 min-h-0 min-w-0 overflow-y-auto overflow-x-hidden p-3.5 sm:p-5">
          {filteredRecords.length === 0 ? (
            <div className="rounded-xl border border-slate-900/10 bg-slate-50 py-8 text-center">
              <p className="text-sm font-semibold text-slate-700">
                {profiles.length > 0
                  ? 'Este jugador aún no ha terminado una partida.'
                  : 'Todavía no hay partidas guardadas en este dispositivo.'}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Juega una partida y tus puntajes aparecerán aquí automáticamente.
              </p>
            </div>
          ) : (
            <>
              {/* Móvil: tarjetas compactas sin desborde horizontal */}
              <div className="space-y-2 sm:hidden">
                {filteredRecords.map((rec, idx) => (
                  <div
                    key={rec.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-slate-900/10 bg-slate-50/70 px-3.5 py-2.5"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 text-sm font-bold text-slate-900">
                        <span className="font-mono text-xs text-slate-400">#{idx + 1}</span>
                        <span className="truncate">{rec.playerName}</span>
                      </div>
                      <div className="text-[11px] text-slate-500">
                        Nv.{rec.level} · {rec.scenario} · {rec.packCount} amigos
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="font-mono text-base font-bold tabular-nums text-amber-800">
                        {rec.score}
                      </div>
                      <div className="text-[10px] text-slate-400">{rec.playedAt}</div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Tablet y Computadora: tabla ordenada */}
              <table className="hidden w-full border-collapse text-left text-sm sm:table">
                <thead>
                  <tr className="border-b border-slate-900/10 text-xs font-semibold text-slate-500">
                    <th className="py-2 pr-3">#</th>
                    <th className="py-2 pr-3">Jugador</th>
                    <th className="py-2 pr-3 text-right">Puntos</th>
                    <th className="py-2 pr-3 text-right">Nivel</th>
                    <th className="py-2 pr-3">Escenario</th>
                    <th className="py-2 pr-3 text-right">Manada</th>
                    <th className="py-2">Fecha</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-900/10">
                  {filteredRecords.map((rec, idx) => (
                    <tr key={rec.id} className="hover:bg-slate-50/70">
                      <td className="py-2.5 pr-3 font-mono tabular-nums text-slate-500">
                        {idx + 1}
                      </td>
                      <td className="py-2.5 pr-3 font-semibold text-slate-900">
                        {rec.playerName}
                      </td>
                      <td className="py-2.5 pr-3 text-right font-mono font-bold tabular-nums text-amber-800">
                        {rec.score}
                      </td>
                      <td className="py-2.5 pr-3 text-right font-mono tabular-nums text-slate-700">
                        {rec.level}
                      </td>
                      <td className="py-2.5 pr-3 text-slate-700">{rec.scenario}</td>
                      <td className="py-2.5 pr-3 text-right font-mono tabular-nums text-slate-700">
                        {rec.packCount}
                      </td>
                      <td className="py-2.5 text-xs text-slate-500">{rec.playedAt}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </>
          )}
        </div>

        {/* Pie fijo */}
        <div className="flex shrink-0 justify-end border-t border-slate-900/10 bg-slate-50/70 px-4 py-3 sm:px-6 compact-tablet:py-2">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-10 compact-tablet:h-9 items-center gap-2 rounded-xl bg-amber-700 px-5 text-xs font-bold text-white transition-colors hover:bg-amber-800 whitespace-nowrap cursor-pointer sm:h-11 sm:text-sm tv-large:text-base"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Volver al menú</span>
          </button>
        </div>
      </div>

      {confirmClearOpen && (
        <div
          data-focus-scope={isTopLayer ? 'modal' : 'modal-inactive'}
          className="safe-p fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/65 backdrop-blur-[2px]"
          role="alertdialog"
          aria-modal="true"
          aria-labelledby="confirm-clear-scoreboard-title"
        >
          <div className="w-full max-w-sm rounded-2xl border border-rose-700/25 bg-white p-5 shadow-2xl space-y-4">
            <div>
              <h3 id="confirm-clear-scoreboard-title" className="text-base font-bold text-slate-900">
                Borrar registros locales
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-700 sm:text-sm">
                ¿Confirmas borrar todos los jugadores y puntajes guardados en este dispositivo?
              </p>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                data-default-focus="true"
                onClick={() => setConfirmClearOpen(false)}
                className="flex-1 rounded-xl border border-slate-900/15 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => {
                  onClearLocalData();
                  setSelectedPlayer('ALL');
                  setConfirmClearOpen(false);
                }}
                className="flex-1 rounded-xl bg-rose-700 px-4 py-2.5 text-xs font-bold text-white hover:bg-rose-800 cursor-pointer"
              >
                Confirmar y borrar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
