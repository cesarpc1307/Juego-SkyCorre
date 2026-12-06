import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { CheckCircle2, Download, PlusSquare, Share, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../game/usePWAInstall';

type PWAInstallVariant = 'glass' | 'header' | 'card';

interface PWAInstallButtonProps {
  variant?: PWAInstallVariant;
}

export function PWAInstallButton({ variant = 'header' }: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, isIOS, isFileProtocol, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  useEffect(() => {
    if (!showIOSGuide) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.key === 'Escape' ||
        e.key === 'BrowserBack' ||
        e.key === 'GoBack' ||
        e.key === 'XF86Back'
      ) {
        e.preventDefault();
        e.stopPropagation();
        setShowIOSGuide(false);
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [showIOSGuide]);

  const iosGuidePortal =
    showIOSGuide && typeof document !== 'undefined'
      ? createPortal(
          <div
            data-focus-scope="modal"
            className="safe-p fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/65 p-4 backdrop-blur-[2px]"
            role="dialog"
            aria-modal="true"
            aria-labelledby="pwa-ios-guide-title"
          >
            <div className="w-full max-w-sm rounded-2xl border border-slate-900/10 bg-white p-5 shadow-2xl space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sky-100 text-sky-700">
                    <Smartphone className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div className="min-w-0">
                    <h3
                      id="pwa-ios-guide-title"
                      className="text-base font-bold text-slate-900 leading-tight"
                    >
                      Instalar en iPhone o iPad
                    </h3>
                    <p className="text-xs text-slate-500">
                      Juega a pantalla completa como app
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  aria-label="Cerrar guía de instalación"
                  className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-900/10 bg-slate-50 text-slate-600 hover:bg-slate-100 cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <ol className="space-y-2.5 text-xs sm:text-sm text-slate-700">
                <li className="flex items-start gap-2.5 rounded-xl bg-slate-50 p-2.5">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-sky-600 text-xs font-bold text-white">
                    1
                  </span>
                  <span className="leading-snug">
                    En Safari, toca el botón{' '}
                    <strong className="inline-flex items-center gap-1 text-slate-900">
                      Compartir <Share className="inline h-3.5 w-3.5 text-sky-700" />
                    </strong>{' '}
                    en la barra del navegador.
                  </span>
                </li>

                <li className="flex items-start gap-2.5 rounded-xl bg-slate-50 p-2.5">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-sky-600 text-xs font-bold text-white">
                    2
                  </span>
                  <span className="leading-snug">
                    Desliza hacia abajo y elige{' '}
                    <strong className="inline-flex items-center gap-1 text-slate-900">
                      Agregar a pantalla de inicio{' '}
                      <PlusSquare className="inline h-3.5 w-3.5 text-sky-700" />
                    </strong>
                    .
                  </span>
                </li>

                <li className="flex items-start gap-2.5 rounded-xl bg-slate-50 p-2.5">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-sky-600 text-xs font-bold text-white">
                    3
                  </span>
                  <span className="leading-snug">
                    Toca <strong className="text-slate-900">Agregar</strong> arriba a la derecha.
                  </span>
                </li>
              </ol>

              <button
                type="button"
                data-default-focus="true"
                onClick={() => setShowIOSGuide(false)}
                className="w-full rounded-xl bg-amber-700 py-2.5 text-sm font-bold text-white transition-colors hover:bg-amber-800 cursor-pointer"
              >
                Entendido
              </button>
            </div>
          </div>,
          document.body
        )
      : null;

  // En Ajustes -> Pantalla mostramos siempre el estado de la app
  if (variant === 'card') {
    if (isInstalled) {
      return (
        <div className="flex items-center gap-2.5 rounded-xl border border-emerald-700/25 bg-emerald-50 p-3 text-xs sm:text-sm text-emerald-900">
          <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-700" aria-hidden="true" />
          <span>
            <strong>Sky Corre</strong> ya está instalada como aplicación en este dispositivo.
          </span>
        </div>
      );
    }

    if (isFileProtocol) {
      return (
        <div className="rounded-xl border border-slate-900/10 bg-slate-50 p-3 text-xs text-slate-600">
          Estás jugando desde el archivo local sin servidor. Para instalar como app en celular, abre
          la versión web de Sky Corre.
        </div>
      );
    }

    if (isInstallable) {
      return (
        <>
          <button
            type="button"
            onClick={() => void install()}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-sky-700 px-4 py-3 text-sm font-bold text-white shadow-xs transition-colors hover:bg-sky-800 cursor-pointer"
          >
            <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Instalar Sky Corre como aplicación</span>
          </button>
          {iosGuidePortal}
        </>
      );
    }

    if (isIOS) {
      return (
        <>
          <button
            type="button"
            onClick={() => setShowIOSGuide(true)}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-sky-700/30 bg-sky-50 px-4 py-3 text-sm font-bold text-sky-900 transition-colors hover:bg-sky-100 cursor-pointer"
          >
            <Smartphone className="h-4 w-4 shrink-0 text-sky-700" aria-hidden="true" />
            <span>Instalar en iPhone / iPad</span>
          </button>
          {iosGuidePortal}
        </>
      );
    }

    return (
      <div className="rounded-xl border border-slate-900/10 bg-slate-50 p-3 text-xs leading-relaxed text-slate-600">
        <strong>¿Cómo instalar en tu celular?</strong> Abre el menú del navegador (
        <strong>⋮</strong> en Chrome o <strong>Compartir</strong> en Safari) y elige{' '}
        <strong>Instalar aplicación</strong> o <strong>Agregar a pantalla de inicio</strong>.
      </div>
    );
  }

  // Ocultar botones de barra superior si ya está instalada, si corre en file:// o no aplica
  if (isInstalled || isFileProtocol || (!isInstallable && !isIOS)) {
    return null;
  }

  const handleClick = () => {
    if (isInstallable) {
      void install();
    } else if (isIOS) {
      setShowIOSGuide(true);
    }
  };

  if (variant === 'glass') {
    return (
      <>
        <button
          type="button"
          onClick={handleClick}
          aria-label="Instalar aplicación Sky Corre"
          className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-xl border border-white/40 bg-sky-600/90 px-3 text-xs font-bold text-white shadow-lg backdrop-blur-sm transition-colors hover:bg-sky-700 whitespace-nowrap cursor-pointer sm:h-10 tv-large:h-12 tv-large:px-4 tv-large:text-sm"
        >
          <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Instalar app</span>
        </button>
        {iosGuidePortal}
      </>
    );
  }

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        aria-label="Instalar aplicación Sky Corre"
        className="inline-flex h-8 shrink-0 items-center gap-1 rounded-lg border border-sky-700/25 bg-sky-50 px-2 text-[11px] font-bold text-sky-900 transition-colors hover:bg-sky-100 whitespace-nowrap cursor-pointer sm:h-10 sm:gap-1.5 sm:px-3.5 sm:text-xs short-landscape:h-8"
      >
        <Download className="h-3.5 w-3.5 shrink-0 text-sky-700" aria-hidden="true" />
        <span className="hidden sm:inline">Instalar app</span>
        <span className="sm:hidden">Instalar</span>
      </button>
      {iosGuidePortal}
    </>
  );
}
