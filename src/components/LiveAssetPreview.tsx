import { useEffect, useRef, useState } from 'react';
import {
  drawCollectibleSprite,
  drawLeaderSprite,
  drawMudObstacle,
  drawPuppySprite,
  drawScenarioBackground,
} from '../game/renderer';
import type { CollectibleType, LeaderBreed, PupBreed, ScenarioId } from '../game/types';

type PreviewKind =
  | { kind: 'leader'; breed?: LeaderBreed }
  | { kind: 'puppy'; breed: PupBreed; collarColor: string }
  | { kind: 'collectible'; type: CollectibleType }
  | { kind: 'mud'; scenario: ScenarioId }
  | { kind: 'scenario'; scenario: ScenarioId; leaderBreed?: LeaderBreed };

interface LiveAssetPreviewProps {
  asset: PreviewKind;
  width: number;
  height: number;
  className?: string;
}

export function LiveAssetPreview({ asset, width, height, className = '' }: LiveAssetPreviewProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [measuredSize, setMeasuredSize] = useState<{ width: number; height: number } | null>(null);

  const responsiveMode = className.trim().length > 0;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !responsiveMode) {
      setMeasuredSize(null);
      return;
    }

    const targetEl = canvas.parentElement ?? canvas;
    const updateSize = () => {
      const nextW = Math.round(canvas.clientWidth || targetEl.clientWidth);
      const nextH = Math.round(canvas.clientHeight || targetEl.clientHeight);
      if (nextW > 0 && nextH > 0) {
        setMeasuredSize((prev) =>
          prev && prev.width === nextW && prev.height === nextH
            ? prev
            : { width: nextW, height: nextH }
        );
      }
    };

    updateSize();
    const ro = new ResizeObserver(updateSize);
    ro.observe(targetEl);
    return () => ro.disconnect();
  }, [responsiveMode]);

  const drawWidth = responsiveMode && measuredSize ? measuredSize.width : width;
  const drawHeight = responsiveMode && measuredSize ? measuredSize.height : height;

  useEffect(() => {
    let rafId = 0;
    const render = (nowMs: number) => {
      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          const dpr = window.devicePixelRatio || 1;
          const targetW = Math.max(1, Math.round(drawWidth * dpr));
          const targetH = Math.max(1, Math.round(drawHeight * dpr));
          if (canvas.width !== targetW || canvas.height !== targetH) {
            canvas.width = targetW;
            canvas.height = targetH;
          }
          ctx.save();
          ctx.scale(dpr, dpr);
          ctx.clearRect(0, 0, drawWidth, drawHeight);

          if (asset.kind === 'scenario') {
            const cellSize = Math.max(22, Math.floor(Math.min(drawWidth / 5.5, drawHeight / 2.2)));
            const cols = Math.max(1, Math.ceil(drawWidth / cellSize));
            const rows = Math.max(1, Math.ceil(drawHeight / cellSize));
            drawScenarioBackground(ctx, asset.scenario, cols, rows, cellSize, nowMs);
            drawMudObstacle(
              ctx,
              { id: 1, x: Math.max(1, Math.floor(cols * 0.72)), y: Math.max(0, Math.floor(rows * 0.58)), seed: 2.4, variant: 0 },
              asset.scenario,
              cellSize,
              nowMs
            );
            drawCollectibleSprite(
              ctx,
              'bone',
              drawWidth * 0.56,
              drawHeight * 0.38,
              cellSize / 44,
              nowMs
            );
            drawLeaderSprite(
              ctx,
              drawWidth * 0.34,
              drawHeight * 0.55,
              -0.15,
              cellSize / 44,
              nowMs,
              null,
              asset.leaderBreed ?? 'poodle'
            );
          } else if (asset.kind === 'leader') {
            const scale = Math.min(drawWidth, drawHeight) / 48;
            drawLeaderSprite(
              ctx,
              drawWidth * 0.44,
              drawHeight * 0.5,
              0,
              scale,
              nowMs,
              null,
              asset.breed ?? 'poodle'
            );
          } else if (asset.kind === 'puppy') {
            const scale = Math.min(drawWidth, drawHeight) / 46;
            drawPuppySprite(
              ctx,
              asset.breed,
              asset.collarColor,
              drawWidth * 0.45,
              drawHeight * 0.5,
              0,
              0,
              scale,
              nowMs
            );
          } else if (asset.kind === 'collectible') {
            const scale = Math.min(drawWidth, drawHeight) / 40;
            const bob = Math.sin(nowMs * 0.004) * 2;
            drawCollectibleSprite(
              ctx,
              asset.type,
              drawWidth * 0.5,
              drawHeight * 0.5 + bob,
              scale,
              nowMs
            );
          } else if (asset.kind === 'mud') {
            const cellSize = Math.min(drawWidth, drawHeight) * 0.9;
            ctx.save();
            ctx.translate((drawWidth - cellSize) / 2, (drawHeight - cellSize) / 2);
            drawMudObstacle(
              ctx,
              { id: 1, x: 0, y: 0, seed: 1.7, variant: 0 },
              asset.scenario,
              cellSize,
              nowMs
            );
            ctx.restore();
          }

          ctx.restore();
        }
      }
      rafId = requestAnimationFrame(render);
    };
    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, [asset, drawWidth, drawHeight]);

  return (
    <canvas
      ref={canvasRef}
      style={responsiveMode ? undefined : { width, height }}
      className={responsiveMode ? `block max-w-full ${className}` : 'block max-w-full'}
      aria-hidden="true"
    />
  );
}
