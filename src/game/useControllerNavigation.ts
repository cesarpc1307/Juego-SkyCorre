import { useCallback, useEffect, useRef, useState } from 'react';
import { soundEngine } from './audio';
import type { Direction } from './types';

interface UseControllerNavigationOptions {
  isPlaying: boolean;
  hasModalOpen: boolean;
  scopeKey: string;
  onGameDirection: (dir: Direction) => void;
  onGamePauseToggle: () => void;
  onBack: () => void;
}

function getActiveFocusContainer(): HTMLElement {
  const modals = document.querySelectorAll<HTMLElement>('[data-focus-scope="modal"]');
  if (modals.length > 0) {
    return modals[modals.length - 1];
  }
  const overlays = document.querySelectorAll<HTMLElement>('[data-focus-scope="overlay"]');
  if (overlays.length > 0) {
    return overlays[overlays.length - 1];
  }
  return document.body;
}

function getFocusableElements(container: HTMLElement): HTMLElement[] {
  const selector =
    'button:not(:disabled), a[href], input:not(:disabled), select:not(:disabled), [tabindex]:not([tabindex="-1"])';
  return Array.from(container.querySelectorAll<HTMLElement>(selector)).filter((el) => {
    if (el.closest('[inert]')) return false;
    const rect = el.getBoundingClientRect();
    return rect.width > 0 && rect.height > 0 && el.offsetParent !== null;
  });
}

function focusElementSafely(el: HTMLElement): void {
  el.focus({ preventScroll: true });
  el.scrollIntoView({ block: 'nearest', inline: 'nearest' });
}

function focusDefaultInContainer(container: HTMLElement): void {
  const focusables = getFocusableElements(container);
  if (focusables.length === 0) return;
  const preferred =
    focusables.find((el) => el.dataset.defaultFocus === 'true') ?? focusables[0];
  focusElementSafely(preferred);
}

function computeAxisOverlap(aStart: number, aEnd: number, bStart: number, bEnd: number): number {
  return Math.max(0, Math.min(aEnd, bEnd) - Math.max(aStart, bStart));
}

export function useControllerNavigation({
  isPlaying,
  hasModalOpen,
  scopeKey,
  onGameDirection,
  onGamePauseToggle,
  onBack,
}: UseControllerNavigationOptions) {
  const [gamepadConnected, setGamepadConnected] = useState(false);

  const optionsRef = useRef({
    isPlaying,
    hasModalOpen,
    onGameDirection,
    onGamePauseToggle,
    onBack,
  });
  optionsRef.current = {
    isPlaying,
    hasModalOpen,
    onGameDirection,
    onGamePauseToggle,
    onBack,
  };

  const scopeStackRef = useRef<string[]>([]);
  const savedFocusByScopeRef = useRef<Map<string, HTMLElement>>(new Map());
  const currentScopeKeyRef = useRef<string>(scopeKey);
  currentScopeKeyRef.current = scopeKey;

  const navigateSpatially = useCallback((dir: Direction) => {
    const container = getActiveFocusContainer();
    const focusables = getFocusableElements(container);
    if (focusables.length === 0) return;

    const active = document.activeElement as HTMLElement | null;
    if (
      !active ||
      active === document.body ||
      !container.contains(active) ||
      !focusables.includes(active)
    ) {
      soundEngine.unlock();
      focusDefaultInContainer(container);
      return;
    }

    const currRect = active.getBoundingClientRect();
    const currCx = currRect.left + currRect.width / 2;
    const currCy = currRect.top + currRect.height / 2;

    let bestEl: HTMLElement | null = null;
    let bestScore = Infinity;

    for (const cand of focusables) {
      if (cand === active) continue;
      const r = cand.getBoundingClientRect();
      const cx = r.left + r.width / 2;
      const cy = r.top + r.height / 2;
      const dx = cx - currCx;
      const dy = cy - currCy;

      let primary = 0;
      let cross = 0;
      let valid = false;

      if (dir === 'UP' && cy < currCy - 4) {
        valid = true;
        primary = currCy - cy;
        const overlap = computeAxisOverlap(currRect.left, currRect.right, r.left, r.right);
        cross = overlap > 0 ? 0 : Math.abs(dx);
      } else if (dir === 'DOWN' && cy > currCy + 4) {
        valid = true;
        primary = cy - currCy;
        const overlap = computeAxisOverlap(currRect.left, currRect.right, r.left, r.right);
        cross = overlap > 0 ? 0 : Math.abs(dx);
      } else if (dir === 'LEFT' && cx < currCx - 4) {
        valid = true;
        primary = currCx - cx;
        const overlap = computeAxisOverlap(currRect.top, currRect.bottom, r.top, r.bottom);
        cross = overlap > 0 ? 0 : Math.abs(dy) * 2.2;
      } else if (dir === 'RIGHT' && cx > currCx + 4) {
        valid = true;
        primary = cx - currCx;
        const overlap = computeAxisOverlap(currRect.top, currRect.bottom, r.top, r.bottom);
        cross = overlap > 0 ? 0 : Math.abs(dy) * 2.2;
      }

      if (!valid) continue;

      const score = primary + cross * 1.45;
      if (score < bestScore) {
        bestScore = score;
        bestEl = cand;
      }
    }

    // Respaldo en orden lógico para nunca quedar atrapado en filas irregulares o botones de esquina
    if (!bestEl && focusables.length > 1) {
      const idx = focusables.indexOf(active);
      if (dir === 'RIGHT' || dir === 'DOWN') {
        bestEl = focusables[(idx + 1) % focusables.length];
      } else if (dir === 'LEFT' || dir === 'UP') {
        bestEl = focusables[(idx - 1 + focusables.length) % focusables.length];
      }
    }

    if (bestEl && bestEl !== active) {
      soundEngine.unlock();
      soundEngine.playMenuMove();
      bestEl.focus({ preventScroll: false });
      bestEl.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'smooth' });
    }
  }, []);

  const activateFocusedElement = useCallback(() => {
    soundEngine.unlock();
    const container = getActiveFocusContainer();
    const focusables = getFocusableElements(container);
    const active = document.activeElement as HTMLElement | null;
    if (
      !active ||
      active === document.body ||
      !container.contains(active) ||
      !focusables.includes(active)
    ) {
      focusDefaultInContainer(container);
      return;
    }
    if (active.tagName === 'INPUT') {
      // Buscar el botón principal dentro del mismo formulario/fila o el botón por defecto
      const parentRow = active.closest('div');
      const siblingBtn = parentRow?.querySelector<HTMLElement>('button:not(:disabled)');
      if (siblingBtn && siblingBtn !== active) {
        soundEngine.playMenuConfirm();
        siblingBtn.focus();
        siblingBtn.click();
        return;
      }
      const preferred = container.querySelector<HTMLElement>('[data-default-focus="true"]');
      if (preferred) {
        soundEngine.playMenuConfirm();
        preferred.focus();
        preferred.click();
      }
      return;
    }
    soundEngine.playMenuConfirm();
    active.click();
  }, []);

  // Registrar el último elemento enfocado dentro del ámbito activo para restaurarlo al volver (pila de pantallas)
  useEffect(() => {
    const onFocusIn = (e: FocusEvent) => {
      const { isPlaying: playing, hasModalOpen: modalOpen } = optionsRef.current;
      if (playing && !modalOpen) return;
      const target = e.target as HTMLElement | null;
      if (!target || target === document.body) return;
      const container = getActiveFocusContainer();
      if (container.contains(target) && !target.closest('[inert]')) {
        savedFocusByScopeRef.current.set(currentScopeKeyRef.current, target);
      }
    };

    const onPointerUp = () => {
      const { isPlaying: playing, hasModalOpen: modalOpen } = optionsRef.current;
      if (playing && !modalOpen) return;
      requestAnimationFrame(() => {
        const container = getActiveFocusContainer();
        const focusables = getFocusableElements(container);
        if (focusables.length === 0) return;
        const active = document.activeElement as HTMLElement | null;
        if (
          !active ||
          active === document.body ||
          !container.contains(active) ||
          !focusables.includes(active)
        ) {
          const saved = savedFocusByScopeRef.current.get(currentScopeKeyRef.current);
          if (saved && saved.isConnected && focusables.includes(saved)) {
            focusElementSafely(saved);
          } else {
            focusDefaultInContainer(container);
          }
        }
      });
    };

    window.addEventListener('focusin', onFocusIn, true);
    window.addEventListener('pointerup', onPointerUp, true);
    return () => {
      window.removeEventListener('focusin', onFocusIn, true);
      window.removeEventListener('pointerup', onPointerUp, true);
    };
  }, []);

  // Pila de pantallas y reenfoque automático sin dejar nunca el foco perdido en document.body
  useEffect(() => {
    if (isPlaying && !hasModalOpen) return;

    const stack = scopeStackRef.current;
    const existingIdx = stack.lastIndexOf(scopeKey);
    const isReturningPop = existingIdx >= 0 && existingIdx < stack.length - 1;

    if (isReturningPop) {
      stack.splice(existingIdx + 1);
    } else if (stack[stack.length - 1] !== scopeKey) {
      stack.push(scopeKey);
      if (stack.length > 16) {
        stack.shift();
      }
    }

    let lastScopeEl: HTMLElement | null = null;
    const syncFocus = (allowSavedRestore: boolean) => {
      const container = getActiveFocusContainer();
      const focusables = getFocusableElements(container);
      if (focusables.length === 0) return;

      const active = document.activeElement as HTMLElement | null;
      const activeIsValid =
        active !== null &&
        active !== document.body &&
        container.contains(active) &&
        focusables.includes(active);

      if (container !== lastScopeEl || !activeIsValid) {
        lastScopeEl = container;
        if (allowSavedRestore && isReturningPop) {
          const saved = savedFocusByScopeRef.current.get(scopeKey);
          if (saved && saved.isConnected && container.contains(saved) && focusables.includes(saved)) {
            focusElementSafely(saved);
            return;
          }
        }
        focusDefaultInContainer(container);
      }
    };

    const raf = requestAnimationFrame(() => syncFocus(true));
    const observer = new MutationObserver(() => {
      requestAnimationFrame(() => syncFocus(false));
    });
    observer.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['data-focus-scope', 'inert'],
    });

    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
    };
  }, [scopeKey, isPlaying, hasModalOpen]);

  // Navegación por teclado y control remoto de TV (flechas, Enter/OK/Select, Atrás/Escape)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const {
        isPlaying: playing,
        hasModalOpen: modalOpen,
        onGamePauseToggle: pauseToggle,
        onBack: goBack,
      } = optionsRef.current;

      const isBackKey =
        e.key === 'Escape' ||
        e.key === 'BrowserBack' ||
        e.key === 'GoBack' ||
        e.key === 'XF86Back';

      const isMediaPlayPause =
        e.key === 'MediaPlayPause' || e.key === 'MediaPlay' || e.key === 'Pause';

      if (isMediaPlayPause && playing && !modalOpen) {
        e.preventDefault();
        pauseToggle();
        return;
      }

      const active = document.activeElement as HTMLElement | null;
      const isTextInput =
        active &&
        (active.tagName === 'INPUT' ||
          active.tagName === 'TEXTAREA' ||
          active.isContentEditable);

      if (isBackKey || (!playing && e.key === 'Backspace' && !isTextInput)) {
        e.preventDefault();
        soundEngine.unlock();
        soundEngine.playMenuBack();
        goBack();
        return;
      }

      if (playing && !modalOpen) return;

      // Atrapar Tab / Shift+Tab dentro del contenedor o modal activo
      if (e.key === 'Tab') {
        const container = getActiveFocusContainer();
        const focusables = getFocusableElements(container);
        if (focusables.length > 0) {
          e.preventDefault();
          const currentIdx = active ? focusables.indexOf(active) : -1;
          const nextIdx = e.shiftKey
            ? currentIdx <= 0
              ? focusables.length - 1
              : currentIdx - 1
            : currentIdx === -1 || currentIdx >= focusables.length - 1
              ? 0
              : currentIdx + 1;
          focusElementSafely(focusables[nextIdx]);
          return;
        }
      }

      if (isTextInput) {
        const inputEl = active as HTMLInputElement;
        const valLen = typeof inputEl.value === 'string' ? inputEl.value.length : 0;
        const atStart = inputEl.selectionStart === 0 && inputEl.selectionEnd === 0;
        const atEnd = inputEl.selectionStart === valLen && inputEl.selectionEnd === valLen;

        if (e.key === 'ArrowUp') {
          e.preventDefault();
          navigateSpatially('UP');
        } else if (e.key === 'ArrowDown') {
          e.preventDefault();
          navigateSpatially('DOWN');
        } else if (e.key === 'ArrowLeft' && (valLen === 0 || atStart)) {
          e.preventDefault();
          navigateSpatially('LEFT');
        } else if (e.key === 'ArrowRight' && (valLen === 0 || atEnd)) {
          e.preventDefault();
          navigateSpatially('RIGHT');
        } else if (e.key === 'Enter' || e.key === 'Select' || e.key === 'Accept') {
          e.preventDefault();
          activateFocusedElement();
        }
        return;
      }

      switch (e.key) {
        case 'ArrowUp':
        case 'w':
        case 'W':
          e.preventDefault();
          navigateSpatially('UP');
          break;
        case 'ArrowDown':
        case 's':
        case 'S':
          e.preventDefault();
          navigateSpatially('DOWN');
          break;
        case 'ArrowLeft':
        case 'a':
        case 'A':
          e.preventDefault();
          navigateSpatially('LEFT');
          break;
        case 'ArrowRight':
        case 'd':
        case 'D':
          e.preventDefault();
          navigateSpatially('RIGHT');
          break;
        case 'Enter':
        case ' ':
        case 'Select':
        case 'Accept':
        case 'OK':
          e.preventDefault();
          activateFocusedElement();
          break;
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activateFocusedElement, navigateSpatially]);

  // Gamepad API (Xbox / PlayStation / Switch / Control remoto USB-Bluetooth / Cruceta)
  useEffect(() => {
    if (typeof navigator === 'undefined' || !navigator.getGamepads) return;

    let rafId = 0;
    let lastMenuDir: Direction | null = null;
    let lastMenuRepeatAt = 0;
    let menuRepeatStartedAt = 0;
    let lastGameDir: Direction | null = null;
    let prevConfirm = false;
    let prevBack = false;
    let prevStart = false;

    const readDirection = (gp: Gamepad): Direction | null => {
      // Algunos controles remotos reportan cruceta en POV Hat (axes[9])
      const hat = gp.axes[9];
      if (typeof hat === 'number' && hat >= -1 && hat <= 1.1) {
        if (hat < -0.75) return 'UP';
        if (hat > -0.15 && hat < 0.15) return 'DOWN';
        if (hat > 0.35 && hat < 0.85) return 'LEFT';
        if (hat > -0.65 && hat < -0.2) return 'RIGHT';
      }

      const up =
        gp.buttons[12]?.pressed || (gp.axes[1] ?? 0) < -0.45 || (gp.axes[3] ?? 0) < -0.55;
      const down =
        gp.buttons[13]?.pressed || (gp.axes[1] ?? 0) > 0.45 || (gp.axes[3] ?? 0) > 0.55;
      const left =
        gp.buttons[14]?.pressed || (gp.axes[0] ?? 0) < -0.45 || (gp.axes[2] ?? 0) < -0.55;
      const right =
        gp.buttons[15]?.pressed || (gp.axes[0] ?? 0) > 0.45 || (gp.axes[2] ?? 0) > 0.55;

      if (up) return 'UP';
      if (down) return 'DOWN';
      if (left) return 'LEFT';
      if (right) return 'RIGHT';
      return null;
    };

    const poll = (nowMs: number) => {
      const pads = navigator.getGamepads();
      const activePad = Array.from(pads).find((p) => p && p.connected) ?? null;

      setGamepadConnected((prev) => (prev !== Boolean(activePad) ? Boolean(activePad) : prev));

      if (activePad) {
        const {
          isPlaying: playing,
          hasModalOpen: modalOpen,
          onGameDirection: steer,
          onGamePauseToggle: togglePause,
          onBack: goBack,
        } = optionsRef.current;

        const dir = readDirection(activePad);
        const confirmPressed = Boolean(
          activePad.buttons[0]?.pressed || activePad.buttons[2]?.pressed
        );
        const backPressed = Boolean(
          activePad.buttons[1]?.pressed || activePad.buttons[8]?.pressed
        );
        const startPressed = Boolean(activePad.buttons[9]?.pressed);

        if (playing && !modalOpen) {
          if (dir && dir !== lastGameDir) {
            steer(dir);
          }
          lastGameDir = dir;

          if (startPressed && !prevStart) {
            togglePause();
          }
          if (backPressed && !prevBack) {
            soundEngine.playMenuBack();
            goBack();
          }
          lastMenuDir = null;
        } else {
          lastGameDir = null;
          if (dir) {
            if (dir !== lastMenuDir) {
              navigateSpatially(dir);
              lastMenuDir = dir;
              menuRepeatStartedAt = nowMs;
              lastMenuRepeatAt = nowMs;
            } else {
              const heldMs = nowMs - menuRepeatStartedAt;
              if (heldMs > 320 && nowMs - lastMenuRepeatAt > 140) {
                navigateSpatially(dir);
                lastMenuRepeatAt = nowMs;
              }
            }
          } else {
            lastMenuDir = null;
          }

          if ((confirmPressed && !prevConfirm) || (startPressed && !prevStart)) {
            activateFocusedElement();
          }
          if (backPressed && !prevBack) {
            soundEngine.playMenuBack();
            goBack();
          }
        }

        prevConfirm = confirmPressed;
        prevBack = backPressed;
        prevStart = startPressed;
      }

      rafId = requestAnimationFrame(poll);
    };

    const onConnect = () => setGamepadConnected(true);
    const onDisconnect = () => {
      const pads = navigator.getGamepads ? Array.from(navigator.getGamepads()) : [];
      setGamepadConnected(pads.some((p) => p && p.connected));
    };

    window.addEventListener('gamepadconnected', onConnect);
    window.addEventListener('gamepaddisconnected', onDisconnect);
    rafId = requestAnimationFrame(poll);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('gamepadconnected', onConnect);
      window.removeEventListener('gamepaddisconnected', onDisconnect);
    };
  }, [activateFocusedElement, navigateSpatially]);

  return { gamepadConnected };
}
