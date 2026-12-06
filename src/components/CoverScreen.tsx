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
    <div className="relative flex h-dvh w-full flex-col landscape:flex-row overflow-hidden bg-emerald-950 text-slate-900">
      {/* Escenario ilustrado: arriba sin tapar en vertical, a pantalla completa con perritos a la derecha en horizontal */}
      <div className="relative flex-1 min-h-[180px] w-full overflow-hidden landscape:order-2 landscape:static landscape:flex-1">
        <div className="absolute inset-0 bg-gradient-to-br from-sky-700 via-emerald-800 to-amber-900" />
        {!imageFailed && (
          <img
            src={coverHeroImg}
            alt="Sky, una French Poodle blanca, corriendo por el sendero del jardín junto a sus amigos perritos"
            referrerPolicy="no-referrer"
            onError={() => setImageFailed(true)}
            className="absolute inset-0 h-full w-full object-cover object-[76%_48%] landscape:object-[78%_center]"
          />
        )}
        {/* Contraste sutil solo en bordes para preservar los colores vivos de los perritos */}
        <div
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-slate-950/35 via-transparent to-transparent landscape:bg-gradient-to-r landscape:from-slate-950/30 landscape:via-transparent landscape:to-transparent"
          aria-hidden="true"
        />

        {/* Barra superior flotante sobre el cielo */}
        <div className="relative z-10 flex items-start justify-between gap-2 p-3 sm:p-5">
          {/* Título compacto sobre el cielo en orientación vertical */}
          <div className="flex items-center gap-2.5 rounded-2xl border border-white/30 bg-white/88 px-3 py-2 shadow-lg backdrop-blur-md landscape:hidden">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-sky-200 bg-sky-50">
              <LiveAssetPreview
                asset={{ kind: 'leader', breed: leaderBreed }}
                width={34}
                height={34}
              />
            </div>
            <div className="min-w-0">
              <p className="text-[10px] font-bold text-amber-800">
                {LEADER_BREED_SPECS[leaderBreed].shortName}
              </p>
              <h1 className="text-lg font-bold leading-tight tracking-tight text-slate-900">
                Sky Corre
              </h1>
            </div>
          </div>

          <div className="hidden landscape:block" aria-hidden="true" />

          <button
            type="button"
            onClick={onToggleMute}
            aria-label={muted ? 'Activar sonido' : 'Silenciar sonido'}
            className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-white/30 bg-slate-950/55 px-3 text-xs font-semibold text-white backdrop-blur-sm transition-colors hover:bg-slate-900/75 whitespace-nowrap cursor-pointer"
          >
            {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
            <span className="hidden sm:inline">{muted ? 'Sin sonido' : 'Audio'}</span>
          </button>
        </div>
      </div>

      {/* Panel de cuentas: abajo en vertical y compacto al borde izquierdo en horizontal para no tapar a Sky */}
      <div className="relative z-10 shrink-0 w-full border-t border-white/40 bg-white/95 px-3.5 py-3 shadow-[0_-12px_32px_rgba(15,23,42,0.22)] backdrop-blur-md sm:px-6 sm:py-4 landscape:order-1 landscape:my-auto landscape:ml-4 xl:landscape:ml-8 landscape:w-[clamp(275px,35vw,410px)] landscape:max-h-[calc(100dvh-20px)] landscape:overflow-y-auto landscape:rounded-2xl landscape:border landscape:border-white/35 landscape:p-4 lg:landscape:p-5 landscape:shadow-2xl">
        <div className="mx-auto w-full max-w-xl landscape:max-w-none">
          {/* Cabecera completa visible en orientación horizontal */}
          <div className="hidden landscape:flex items-center gap-3 pb-2.5 border-b border-slate-900/10">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-sky-200 bg-sky-50">
              <LiveAssetPreview
                asset={{ kind: 'leader', breed: leaderBreed }}
                width={42}
                height={42}
              />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-semibold text-amber-800">
                Aventura Arcade · {LEADER_BREED_SPECS[leaderBreed].shortName}
              </p>
              <h1 className="text-xl font-bold tracking-tight text-slate-900 lg:text-2xl">
                Sky Corre
              </h1>
            </div>
          </div>

          <p className="hidden landscape:block mt-2 text-xs leading-snug text-slate-600">
            Guía a Sky y su manada. Crea o elige tu cuenta local en este dispositivo.
          </p>

          {profiles.length > 0 && (
            <div className="space-y-1.5 landscape:mt-2.5">
              <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-700 sm:text-xs">
                <Users className="h-3.5 w-3.5 text-amber-700" />
                <span>Cuentas en este dispositivo</span>
              </div>
              <div className="grid grid-cols-2 gap-1.5 sm:gap-2">
                {profiles.slice(0, 4).map((profile, idx) => (
                  <button
                    key={profile.name}
                    type="button"
                    data-default-focus={idx === 0 ? 'true' : undefined}
                    onClick={() => handleQuickPickProfile(profile.name)}
                    className="flex items-center justify-between gap-1.5 rounded-xl border border-slate-900/12 bg-slate-50 px-2.5 py-1.5 text-left transition-colors hover:border-amber-700/50 hover:bg-amber-50/70 cursor-pointer sm:px-3 sm:py-2"
                  >
                    <div className="min-w-0">
                      <div className="truncate text-xs font-bold text-slate-900">
                        {profile.name}
                      </div>
                      <div className="flex items-center gap-1 text-[10px] text-slate-500 font-mono tabular-nums">
                        <Trophy className="h-2.5 w-2.5 text-amber-700 shrink-0" />
                        <span>{profile.bestScore}</span>
                        <span aria-hidden="true">·</span>
                        <span>Nv.{profile.bestLevel}</span>
                      </div>
                    </div>
                    <ArrowRight className="h-3.5 w-3.5 shrink-0 text-amber-700" />
                  </button>
                ))}
              </div>
            </div>
          )}

          <div
            className={`space-y-1.5 ${
              profiles.length > 0
                ? 'mt-2.5 border-t border-slate-900/10 pt-2.5'
                : 'landscape:mt-3'
            }`}
          >
            <label
              htmlFor="cover-player-input"
              className="block text-[11px] font-bold text-slate-800 sm:text-xs"
            >
              {profiles.length > 0 ? 'O crea una cuenta nueva' : 'Crea tu cuenta de jugador'}
            </label>

            <div className="flex gap-2">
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
                className="h-10 min-w-0 flex-1 rounded-xl border border-slate-900/15 bg-slate-50 px-3 text-sm font-semibold text-slate-900 placeholder:text-slate-400 focus:border-amber-700 focus:bg-white focus:outline-none"
              />
              <button
                type="button"
                onClick={handleSubmitName}
                className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl bg-amber-700 px-3.5 text-xs font-bold text-white transition-colors hover:bg-amber-800 whitespace-nowrap shrink-0 cursor-pointer sm:px-4 sm:text-sm"
              >
                <UserPlus className="h-4 w-4" />
                <span>{matchingProfile ? 'Entrar' : 'Crear'}</span>
              </button>
            </div>

            {validationMsg && (
              <p className="text-xs font-semibold text-rose-700">{validationMsg}</p>
            )}
          </div>

          <div className="mt-2.5 flex items-center justify-between gap-2 border-t border-slate-900/10 pt-2.5">
            <button
              type="button"
              onClick={onEnterAsGuest}
              className="inline-flex h-9 items-center justify-center gap-1.5 rounded-xl border border-slate-900/15 bg-slate-50 px-3 text-xs font-bold text-slate-800 transition-colors hover:bg-slate-100 whitespace-nowrap cursor-pointer sm:h-10"
            >
              <Play className="h-3.5 w-3.5 text-amber-700" />
              <span>Entrar como Invitado</span>
            </button>

            <span className="text-[11px] text-slate-500 whitespace-nowrap">
              Flechas y OK
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
