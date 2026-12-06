import { useState } from 'react';
import {
  ArrowRight,
  Play,
  Trophy,
  UserPlus,
  Users,
  Volume2,
  VolumeX,
} from 'lucide-react';
import coverHeroImg from '../assets/images/sky_corre_cover_v2_1796567113335.jpg';
import { LEADER_BREED_SPECS } from '../game/levels';
import type { LeaderBreed, LocalPlayerProfile } from '../game/types';
import { LiveAssetPreview } from './LiveAssetPreview';
import { PWAInstallButton } from './PWAInstallButton';

interface CoverScreenProps {
  playerName: string;
  onChangePlayerName: (name: string) => void;
  profiles: LocalPlayerProfile[];
  leaderBreed: LeaderBreed;
  muted: boolean;
  onToggleMute: () => void;
  onEnterWithProfile: (name: string) => void;
  onEnterAsGuest: () => void;
}

export function CoverScreen({
  playerName,
  onChangePlayerName,
  profiles,
  leaderBreed,
  muted,
  onToggleMute,
  onEnterWithProfile,
  onEnterAsGuest,
}: CoverScreenProps) {
  const [imageFailed, setImageFailed] = useState(false);
  const [validationMsg, setValidationMsg] = useState<string | null>(null);

  const trimmedName = playerName.trim();
  const matchingProfile = trimmedName
    ? profiles.find((p) => p.name.toLowerCase() === trimmedName.toLowerCase()) ?? null
    : null;

  const handleSubmitName = () => {
    if (!trimmedName) {
      setValidationMsg('Escribe un nombre para crear tu cuenta o entra como Invitado.');
      return;
    }
    setValidationMsg(null);
    onEnterWithProfile(trimmedName);
  };

  const handleQuickPickProfile = (name: string) => {
    setValidationMsg(null);
    onEnterWithProfile(name);
  };

  return (
    <div className="relative flex h-dvh w-full flex-col min-[600px]:landscape:flex-row overflow-hidden bg-emerald-950 text-slate-900">
      {/* Escenario ilustrado: arriba en vertical y de pantalla completa al fondo en horizontal */}
      <div className="relative flex-1 min-h-[120px] w-full overflow-hidden min-[600px]:landscape:absolute min-[600px]:landscape:inset-0">
        <div className="absolute inset-0 bg-gradient-to-br from-sky-700 via-emerald-800 to-amber-900" />
        {!imageFailed && (
          <img
            src={coverHeroImg}
            alt="Sky, una French Poodle blanca, corriendo por el sendero del jardín junto a sus amigos perritos"
            referrerPolicy="no-referrer"
            onError={() => setImageFailed(true)}
            className="absolute inset-0 h-full w-full object-cover object-[70%_45%] min-[600px]:landscape:object-[78%_center]"
          />
        )}
        <div
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-slate-950/30 via-transparent to-transparent min-[600px]:landscape:bg-gradient-to-r min-[600px]:landscape:from-slate-950/35 min-[600px]:landscape:via-transparent min-[600px]:landscape:to-transparent"
          aria-hidden="true"
        />

        {/* Barra superior flotante sobre el cielo respetando área segura */}
        <div className="safe-pt safe-px relative z-10 flex items-start justify-between gap-2 p-2.5 sm:p-5 compact-tablet:p-3 short-landscape:p-2.5">
          {/* Título compacto sobre el cielo cuando el panel está abajo */}
          <div className="flex min-w-0 items-center gap-2 rounded-2xl border border-white/30 bg-white/90 px-2.5 py-1.5 shadow-lg backdrop-blur-md min-[600px]:landscape:hidden sm:gap-3 sm:px-3.5 sm:py-2">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-sky-200 bg-sky-50 sm:h-11 sm:w-11">
              <LiveAssetPreview
                asset={{ kind: 'leader', breed: leaderBreed }}
                width={32}
                height={32}
              />
            </div>
            <div className="min-w-0">
              <p className="truncate text-[10px] font-bold text-amber-800 leading-none sm:text-xs">
                {LEADER_BREED_SPECS[leaderBreed].shortName}
              </p>
              <h1 className="truncate text-base font-bold leading-tight tracking-tight text-slate-900 sm:text-xl">
                Sky Corre
              </h1>
            </div>
          </div>

          <div className="hidden min-[600px]:landscape:block" aria-hidden="true" />

          <div className="flex items-center gap-2 shrink-0">
            <PWAInstallButton variant="glass" />

            <button
              type="button"
              onClick={onToggleMute}
              aria-label={muted ? 'Activar sonido' : 'Silenciar sonido'}
              className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-xl border border-white/30 bg-slate-950/55 px-3 text-xs font-semibold text-white backdrop-blur-sm transition-colors hover:bg-slate-900/75 whitespace-nowrap cursor-pointer sm:h-10 tv-large:h-12 tv-large:px-4 tv-large:text-sm"
            >
              {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
              <span className="hidden sm:inline">{muted ? 'Sin sonido' : 'Audio'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Panel de cuentas: hoja inferior limpia en vertical y tarjeta flotante a la izquierda en horizontal (>=600px) */}
      <div className="safe-pb safe-px relative z-10 shrink-0 w-full min-w-0 max-h-[68dvh] overflow-y-auto overflow-x-hidden rounded-t-3xl border-t border-white/50 bg-white/95 px-4 py-3 shadow-[0_-12px_32px_rgba(15,23,42,0.24)] backdrop-blur-md sm:px-8 sm:py-5 min-[600px]:landscape:my-auto min-[600px]:landscape:ml-4 lg:min-[600px]:landscape:ml-8 min-[600px]:landscape:w-[clamp(305px,40vw,440px)] min-[600px]:landscape:max-h-[calc(100dvh-20px)] min-[600px]:landscape:rounded-2xl min-[600px]:landscape:border min-[600px]:landscape:p-4 lg:min-[600px]:landscape:p-5 min-[600px]:landscape:shadow-2xl compact-tablet:p-3.5 min-[600px]:short-landscape:w-[clamp(275px,44vw,410px)] short-landscape:max-h-[calc(100dvh-12px)] short-landscape:p-2.5 tv-large:w-[480px] tv-large:p-6">
        <div className="mx-auto w-full min-w-0 max-w-2xl">
          {/* Cabecera completa en orientación horizontal */}
          <div className="hidden min-[600px]:landscape:flex items-center gap-3 pb-2 border-b border-slate-900/10 compact-tablet:pb-1.5 short-landscape:gap-2 short-landscape:pb-1.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-sky-200 bg-sky-50 compact-tablet:h-9 compact-tablet:w-9 short-landscape:h-8 short-landscape:w-8 tv-large:h-12 tv-large:w-12">
              <LiveAssetPreview
                asset={{ kind: 'leader', breed: leaderBreed }}
                width={34}
                height={34}
              />
            </div>
            <div className="min-w-0">
              <p className="truncate text-[11px] tv-large:text-xs font-semibold text-amber-800 short-landscape:text-[10px]">
                Aventura Arcade · {LEADER_BREED_SPECS[leaderBreed].shortName}
              </p>
              <h1 className="truncate text-xl font-bold tracking-tight text-slate-900 lg:text-2xl tv-large:text-3xl compact-tablet:text-lg short-landscape:text-base">
                Sky Corre
              </h1>
            </div>
          </div>

          <p className="hidden min-[600px]:landscape:block compact-tablet:hidden short-landscape:hidden mt-2 text-xs tv-large:text-sm leading-snug text-slate-600">
            Guía a Sky y su manada. Crea o elige tu cuenta local en este dispositivo.
          </p>

          {profiles.length > 0 && (
            <div className="space-y-1.5 min-[600px]:landscape:mt-2.5 short-landscape:mt-1.5 short-landscape:space-y-1">
              <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-700 sm:text-xs">
                <Users className="h-3.5 w-3.5 shrink-0 text-amber-700" />
                <span className="truncate">Cuentas en este dispositivo</span>
              </div>
              <div className="grid min-w-0 grid-cols-2 gap-1.5 sm:gap-2.5 short-landscape:gap-1">
                {profiles.slice(0, 4).map((profile, idx) => (
                  <button
                    key={profile.name}
                    type="button"
                    data-default-focus={idx === 0 ? 'true' : undefined}
                    onClick={() => handleQuickPickProfile(profile.name)}
                    className="flex min-w-0 items-center justify-between gap-1.5 rounded-xl border border-slate-900/12 bg-slate-50 px-2.5 py-1.5 text-left transition-colors hover:border-amber-700/50 hover:bg-amber-50/70 cursor-pointer sm:px-3 sm:py-2 short-landscape:px-2 short-landscape:py-1"
                  >
                    <div className="min-w-0">
                      <div className="truncate text-xs font-bold text-slate-900 short-landscape:text-[11px]">
                        {profile.name}
                      </div>
                      <div className="flex items-center gap-1 text-[10px] text-slate-500 font-mono tabular-nums">
                        <Trophy className="h-2.5 w-2.5 text-amber-700 shrink-0" />
                        <span className="truncate">
                          {profile.bestScore} · Nv.{profile.bestLevel}
                        </span>
                      </div>
                    </div>
                    <ArrowRight className="h-3.5 w-3.5 shrink-0 text-amber-700" />
                  </button>
                ))}
              </div>
            </div>
          )}

          <div
            className={`space-y-1.5 compact-tablet:space-y-1 short-landscape:space-y-1 ${
              profiles.length > 0
                ? 'mt-2.5 border-t border-slate-900/10 pt-2 compact-tablet:mt-2 compact-tablet:pt-1.5 short-landscape:mt-1.5 short-landscape:pt-1.5'
                : 'min-[600px]:landscape:mt-2.5 compact-tablet:mt-2 short-landscape:mt-1.5'
            }`}
          >
            <label
              htmlFor="cover-player-input"
              className="block text-[11px] font-bold text-slate-800 sm:text-xs tv-large:text-sm"
            >
              {profiles.length > 0 ? 'O crea una cuenta nueva' : 'Crea tu cuenta de jugador'}
            </label>

            <div className="flex min-w-0 gap-2">
              <input
                id="cover-player-input"
                type="text"
                maxLength={24}
                data-default-focus={profiles.length === 0 ? 'true' : undefined}
                value={playerName}
                onChange={(e) => {
                  setValidationMsg(null);
                  onChangePlayerName(e.target.value);
                }}
                placeholder="Tu nombre (ej. Mateo, Papá)"
                className="h-10 tv-large:h-12 w-full min-w-0 flex-1 rounded-xl border border-slate-900/15 bg-slate-50 px-3 text-base sm:text-sm tv-large:text-base font-semibold text-slate-900 placeholder:text-slate-400 focus:border-amber-700 focus:bg-white compact-tablet:h-9 short-landscape:h-8 short-landscape:text-xs"
              />
              <button
                type="button"
                onClick={handleSubmitName}
                className="inline-flex h-10 tv-large:h-12 items-center justify-center gap-1.5 rounded-xl bg-amber-700 px-3.5 text-xs font-bold text-white transition-colors hover:bg-amber-800 whitespace-nowrap shrink-0 cursor-pointer sm:px-4 sm:text-sm tv-large:text-base compact-tablet:h-9 short-landscape:h-8 short-landscape:px-3"
              >
                <UserPlus className="h-4 w-4" />
                <span>{matchingProfile ? 'Entrar' : 'Crear'}</span>
              </button>
            </div>

            {validationMsg && (
              <p className="text-xs font-semibold text-rose-700">{validationMsg}</p>
            )}
          </div>

          <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-slate-900/10 pt-2 compact-tablet:mt-2 compact-tablet:pt-1.5 short-landscape:mt-1.5 short-landscape:pt-1.5">
            <button
              type="button"
              onClick={onEnterAsGuest}
              className="inline-flex h-9 sm:h-10 compact-tablet:h-9 short-landscape:h-8 tv-large:h-11 items-center justify-center gap-1.5 rounded-xl border border-slate-900/15 bg-slate-50 px-3 text-xs tv-large:text-sm font-bold text-slate-800 transition-colors hover:bg-slate-100 whitespace-nowrap cursor-pointer"
            >
              <Play className="h-3.5 w-3.5 text-amber-700" />
              <span>Entrar como Invitado</span>
            </button>

            <span className="text-[11px] tv-large:text-xs text-slate-500 whitespace-nowrap">
              Flechas y OK
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
