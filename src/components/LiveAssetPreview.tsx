import { useEffect, useRef } from 'react';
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

  useEffect(() => {
    let rafId = 0;
    const render = (nowMs: number) => {
      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          const dpr = window.devicePixelRatio || 1;
          if (canvas.width !== width * dpr || canvas.height !== height * dpr) {
            canvas.width = width * dpr;
            canvas.height = height * dpr;
          }
          ctx.save();
          ctx.scale(dpr, dpr);
          ctx.clearRect(0, 0, width, height);

          if (asset.kind === 'scenario') {
            const cellSize = Math.floor(width / 6);
            const cols = Math.ceil(width / cellSize);
            const rows = Math.ceil(height / cellSize);
            drawScenarioBackground(ctx, asset.scenario, cols, rows, cellSize, nowMs);
            drawMudObstacle(
              ctx,
              { id: 1, x: Math.floor(cols * 0.72), y: Math.floor(rows * 0.62), seed: 2.4, variant: 0 },
              asset.scenario,
              cellSize,
              nowMs
            );
            drawCollectibleSprite(ctx, 'bone', width * 0.56, height * 0.38, cellSize / 44, nowMs);
            drawLeaderSprite(
              ctx,
              width * 0.34,
              height * 0.55,
              -0.15,
              cellSize / 44,
              nowMs,
              null,
              asset.leaderBreed ?? 'poodle'
            );
          } else if (asset.kind === 'leader') {
            const scale = Math.min(width, height) / 48;
            drawLeaderSprite(
              ctx,
              width * 0.44,
              height * 0.5,
              0,
              scale,
              nowMs,
              null,
              asset.breed ?? 'poodle'
            );
          } else if (asset.kind === 'puppy') {
            const scale = Math.min(width, height) / 46;
            drawPuppySprite(
              ctx,
              asset.breed,
              asset.collarColor,
              width * 0.45,
              height * 0.5,
              0,
              0,
              scale,
              nowMs
            );
          } else if (asset.kind === 'collectible') {
            const scale = Math.min(width, height) / 40;
            const bob = Math.sin(nowMs * 0.004) * 2;
            drawCollectibleSprite(ctx, asset.type, width * 0.5, height * 0.5 + bob, scale, nowMs);
          } else if (asset.kind === 'mud') {
            const cellSize = Math.min(width, height) * 0.9;
            ctx.save();
            ctx.translate((width - cellSize) / 2, (height - cellSize) / 2);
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
  }, [asset, width, height]);

  return (
    <canvas
      ref={canvasRef}
      style={{ width, height }}
      className={className}
      aria-hidden="true"
    />
  );
}
