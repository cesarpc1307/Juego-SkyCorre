import { CELL_SIZE, GRID_COLS, GRID_ROWS } from './levels';
import { SCENARIOS } from './scenarios';
import type {
  ActiveEffectState,
  CollectibleItem,
  CollectibleType,
  Direction,
  FloatingCallout,
  FollowerSegment,
  LeaderBreed,
  MudObstacle,
  Particle,
  PupBreed,
  ScenarioId,
} from './types';

/**
 * CAPA 3 (Fase 1): Motor de Arte Vectorial y Renderizado por Capas
 * Orden de capas:
 *   1. Escenario y texturas ambientales
 *   2. Obstáculos (charcos de lodo)
 *   3. Objetos coleccionables (huesos, patitos, frisbees, ositos, corazones)
 *   4. Amigos perritos (fila de seguimiento)
 *   5. Perrito protagonista (Sky French Poodle o raza elegida)
 *   6. Partículas y llamadas flotantes
 */

function directionToAngle(dir: Direction): number {
  switch (dir) {
    case 'RIGHT':
      return 0;
    case 'DOWN':
      return Math.PI / 2;
    case 'LEFT':
      return Math.PI;
    case 'UP':
      return -Math.PI / 2;
  }
}

function seededRand(col: number, row: number, salt = 1): number {
  const n = Math.sin(col * 127.1 + row * 311.7 + salt * 74.7) * 43758.5453123;
  return n - Math.floor(n);
}

export function drawScenarioBackground(
  ctx: CanvasRenderingContext2D,
  scenarioId: ScenarioId,
  cols: number,
  rows: number,
  cellSize: number,
  timeMs: number
): void {
  const palette = SCENARIOS[scenarioId];
  const width = cols * cellSize;
  const height = rows * cellSize;

  // Base checkerboard tiles
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const isEven = (r + c) % 2 === 0;
      ctx.fillStyle = isEven ? palette.tileA : palette.tileB;
      ctx.fillRect(c * cellSize, r * cellSize, cellSize, cellSize);

      const detailSeed = seededRand(c, r, 11);

      if (scenarioId === 'garden') {
        // Subtle grass blades & daisies near perimeter or scattered lightly
        if (detailSeed > 0.86) {
          const cx = c * cellSize + cellSize * (0.25 + seededRand(c, r, 2) * 0.5);
          const cy = r * cellSize + cellSize * (0.25 + seededRand(c, r, 3) * 0.5);
          drawDaisy(ctx, cx, cy, cellSize * 0.11);
        } else if (detailSeed < 0.16) {
          ctx.strokeStyle = 'rgba(42, 110, 35, 0.22)';
          ctx.lineWidth = 1.5;
          const bx = c * cellSize + cellSize * 0.5;
          const by = r * cellSize + cellSize * 0.65;
          ctx.beginPath();
          ctx.moveTo(bx - 3, by);
          ctx.lineTo(bx - 5, by - 6);
          ctx.moveTo(bx + 2, by);
          ctx.lineTo(bx + 4, by - 5);
          ctx.stroke();
        }
      } else if (scenarioId === 'park') {
        // Cobblestone tile rim & festive corner stars
        ctx.strokeStyle = 'rgba(130, 98, 56, 0.12)';
        ctx.lineWidth = 1;
        ctx.strokeRect(c * cellSize + 1, r * cellSize + 1, cellSize - 2, cellSize - 2);
        if (detailSeed > 0.9) {
          const sx = c * cellSize + cellSize * 0.5;
          const sy = r * cellSize + cellSize * 0.5;
          ctx.fillStyle = detailSeed > 0.95 ? 'rgba(220, 38, 38, 0.14)' : 'rgba(13, 148, 136, 0.14)';
          drawTinyStar(ctx, sx, sy, cellSize * 0.16);
        }
      } else if (scenarioId === 'beach') {
        // Sand ripples & tiny seashells
        if (detailSeed < 0.25) {
          ctx.strokeStyle = 'rgba(180, 130, 50, 0.18)';
          ctx.lineWidth = 1.2;
          const rx = c * cellSize + cellSize * 0.2;
          const ry = r * cellSize + cellSize * 0.55;
          ctx.beginPath();
          ctx.moveTo(rx, ry);
          ctx.quadraticCurveTo(rx + cellSize * 0.3, ry - 4, rx + cellSize * 0.6, ry);
          ctx.stroke();
        } else if (detailSeed > 0.92) {
          const sx = c * cellSize + cellSize * 0.5;
          const sy = r * cellSize + cellSize * 0.5;
          drawSeashell(ctx, sx, sy, cellSize * 0.13);
        }
      }
    }
  }

  // Scenario-specific atmospheric overlays & borders
  if (scenarioId === 'garden') {
    // Sunlit top-left beam
    const sunGrad = ctx.createRadialGradient(0, 0, 20, 0, 0, width * 0.75);
    sunGrad.addColorStop(0, 'rgba(254, 249, 195, 0.35)');
    sunGrad.addColorStop(1, 'rgba(254, 249, 195, 0)');
    ctx.fillStyle = sunGrad;
    ctx.fillRect(0, 0, width, height);

    // Picket fence accents along top & bottom edges
    ctx.fillStyle = 'rgba(255, 251, 235, 0.48)';
    for (let x = 8; x < width; x += 26) {
      ctx.fillRect(x, 0, 10, 5);
      ctx.fillRect(x, height - 5, 10, 5);
    }
  } else if (scenarioId === 'park') {
    // Festive carnival bunting pennants at top edge
    const flagColors = ['#DC2626', '#F59E0B', '#0D9488', '#2563EB'];
    const flagWidth = 24;
    for (let i = 0; i * flagWidth < width; i++) {
      ctx.fillStyle = flagColors[i % flagColors.length];
      ctx.globalAlpha = 0.72;
      ctx.beginPath();
      ctx.moveTo(i * flagWidth, 0);
      ctx.lineTo((i + 1) * flagWidth, 0);
      ctx.lineTo((i + 0.5) * flagWidth, 10);
      ctx.closePath();
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  } else if (scenarioId === 'beach') {
    // Gentle animated turquoise shoreline wave at the top edge
    const waveShift = Math.sin(timeMs * 0.0022) * 4;
    ctx.fillStyle = 'rgba(14, 165, 233, 0.32)';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(width, 0);
    ctx.lineTo(width, 13 + waveShift);
    for (let x = width; x >= 0; x -= 44) {
      const y = 12 + Math.sin(x * 0.04 + timeMs * 0.003) * 3.5 + waveShift * 0.5;
      ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fill();

    // Seafoam edge
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let x = 0; x <= width; x += 22) {
      const y = 12 + Math.sin(x * 0.04 + timeMs * 0.003) * 3.5 + waveShift * 0.5;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
}

function drawDaisy(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number): void {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3;
    ctx.beginPath();
    ctx.ellipse(Math.cos(a) * r * 0.9, Math.sin(a) * r * 0.9, r * 0.55, r * 0.35, a, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#FACC15';
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawTinyStar(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number): void {
  ctx.beginPath();
  for (let i = 0; i < 5; i++) {
    const outerA = (i * 2 * Math.PI) / 5 - Math.PI / 2;
    const innerA = outerA + Math.PI / 5;
    const ox = cx + Math.cos(outerA) * r;
    const oy = cy + Math.sin(outerA) * r;
    const ix = cx + Math.cos(innerA) * r * 0.45;
    const iy = cy + Math.sin(innerA) * r * 0.45;
    if (i === 0) ctx.moveTo(ox, oy);
    else ctx.lineTo(ox, oy);
    ctx.lineTo(ix, iy);
  }
  ctx.closePath();
  ctx.fill();
}

function drawSeashell(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number): void {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.fillStyle = 'rgba(255, 237, 213, 0.88)';
  ctx.strokeStyle = 'rgba(194, 65, 12, 0.45)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(0, 0, r, Math.PI, 0);
  ctx.lineTo(0, r * 0.45);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

export function drawMudObstacle(
  ctx: CanvasRenderingContext2D,
  obstacle: MudObstacle,
  scenarioId: ScenarioId,
  cellSize: number,
  timeMs: number
): void {
  const palette = SCENARIOS[scenarioId];
  const cx = (obstacle.x + 0.5) * cellSize;
  const cy = (obstacle.y + 0.5) * cellSize;
  const r = cellSize * 0.42;

  ctx.save();
  ctx.translate(cx, cy);

  // Soft ground shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.16)';
  ctx.beginPath();
  ctx.ellipse(0, 3, r * 1.02, r * 0.78, 0, 0, Math.PI * 2);
  ctx.fill();

  // Organic multi-lobed mud puddle
  const lobes = 7;
  const drawBlob = (scale: number) => {
    ctx.beginPath();
    for (let i = 0; i <= 32; i++) {
      const angle = (i / 32) * Math.PI * 2;
      const wobble =
        1 +
        0.16 * Math.sin(angle * 3 + obstacle.seed) +
        0.1 * Math.cos(angle * lobes - obstacle.seed * 2);
      const px = Math.cos(angle) * r * scale * wobble;
      const py = Math.sin(angle) * r * 0.84 * scale * wobble;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
  };

  ctx.fillStyle = palette.mudRim;
  drawBlob(1.0);
  ctx.fill();

  ctx.fillStyle = palette.mudFill;
  drawBlob(0.84);
  ctx.fill();

  // Glossy wet mud shine & animated bubble
  ctx.fillStyle = palette.mudHighlight;
  ctx.beginPath();
  ctx.ellipse(-r * 0.25, -r * 0.16, r * 0.26, r * 0.14, -0.4, 0, Math.PI * 2);
  ctx.fill();

  const bubblePulse = 0.65 + 0.35 * Math.sin(timeMs * 0.004 + obstacle.seed);
  ctx.fillStyle = 'rgba(255, 248, 235, 0.28)';
  ctx.beginPath();
  ctx.arc(r * 0.24, r * 0.12, r * 0.12 * bubblePulse, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

export function drawCollectible(
  ctx: CanvasRenderingContext2D,
  item: CollectibleItem,
  cellSize: number,
  timeMs: number
): void {
  const cx = (item.x + 0.5) * cellSize;
  const bob = Math.sin(timeMs * 0.005 + item.id) * 2.4;
  const cy = (item.y + 0.5) * cellSize + bob;
  const scale = cellSize / 44;

  // Shadow on ground
  ctx.save();
  ctx.fillStyle = 'rgba(0, 0, 0, 0.18)';
  ctx.beginPath();
  ctx.ellipse(cx, (item.y + 0.82) * cellSize, 12 * scale, 4.5 * scale, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  drawCollectibleSprite(ctx, item.type, cx, cy, scale, timeMs);
}

export function drawCollectibleSprite(
  ctx: CanvasRenderingContext2D,
  type: CollectibleType,
  cx: number,
  cy: number,
  scale: number,
  timeMs: number
): void {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);

  if (type === 'bone') {
    ctx.rotate(-0.35 + Math.sin(timeMs * 0.003) * 0.08);
    ctx.fillStyle = '#FFFBEB';
    ctx.strokeStyle = '#78350F';
    ctx.lineWidth = 2;

    // Knobs
    const knobs = [
      [-11, -4],
      [-11, 4],
      [11, -4],
      [11, 4],
    ];
    ctx.beginPath();
    ctx.roundRect(-11, -4, 22, 8, 3);
    ctx.fill();
    ctx.stroke();

    for (const [kx, ky] of knobs) {
      ctx.beginPath();
      ctx.arc(kx, ky, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    // Re-fill center cleanly to hide inner strokes
    ctx.fillRect(-10, -3, 20, 6);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(-6, -2, 12, 2);
  } else if (type === 'duck') {
    ctx.rotate(Math.sin(timeMs * 0.004) * 0.12);
    // Rubber ducky body
    ctx.fillStyle = '#FACC15';
    ctx.strokeStyle = '#92400E';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, 4, 12, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Head
    ctx.beginPath();
    ctx.arc(4, -5, 7.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Wing
    ctx.fillStyle = '#EAB308';
    ctx.beginPath();
    ctx.ellipse(-3, 4, 5.5, 3.2, -0.2, 0, Math.PI * 2);
    ctx.fill();

    // Orange bill
    ctx.fillStyle = '#F97316';
    ctx.beginPath();
    ctx.ellipse(12, -4, 4.5, 2.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Eye
    ctx.fillStyle = '#1C1917';
    ctx.beginPath();
    ctx.arc(6.5, -6.5, 1.5, 0, Math.PI * 2);
    ctx.fill();

    // Highlight
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.beginPath();
    ctx.arc(2, -8, 1.8, 0, Math.PI * 2);
    ctx.fill();
  } else if (type === 'frisbee') {
    ctx.rotate(timeMs * 0.006);
    // Outer frisbee disc
    ctx.fillStyle = '#EF4444';
    ctx.strokeStyle = '#7F1D1D';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Inner bright ring
    ctx.fillStyle = '#FEF08A';
    ctx.beginPath();
    ctx.arc(0, 0, 9.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#2563EB';
    ctx.beginPath();
    ctx.arc(0, 0, 5.5, 0, Math.PI * 2);
    ctx.fill();

    // Aerodynamic spin glint
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, 11.5, -0.4, 0.9);
    ctx.stroke();
  } else if (type === 'teddy') {
    ctx.rotate(Math.sin(timeMs * 0.003) * 0.08);
    ctx.strokeStyle = '#57361C';
    ctx.lineWidth = 1.8;

    // Ears
    ctx.fillStyle = '#B47644';
    ctx.beginPath();
    ctx.arc(-8, -9, 4.5, 0, Math.PI * 2);
    ctx.arc(8, -9, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Body
    ctx.beginPath();
    ctx.ellipse(0, 6, 9.5, 8.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Paws
    ctx.fillStyle = '#D6A173';
    ctx.beginPath();
    ctx.arc(-9, 6, 3.5, 0, Math.PI * 2);
    ctx.arc(9, 6, 3.5, 0, Math.PI * 2);
    ctx.fill();

    // Head
    ctx.fillStyle = '#B47644';
    ctx.beginPath();
    ctx.arc(0, -3, 8.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Muzzle patch
    ctx.fillStyle = '#F5DEC9';
    ctx.beginPath();
    ctx.ellipse(0, -0.5, 4.2, 3.2, 0, 0, Math.PI * 2);
    ctx.fill();

    // Nose & Eyes
    ctx.fillStyle = '#292524';
    ctx.beginPath();
    ctx.arc(0, -1.5, 1.5, 0, Math.PI * 2);
    ctx.arc(-3.5, -4.8, 1.3, 0, Math.PI * 2);
    ctx.arc(3.5, -4.8, 1.3, 0, Math.PI * 2);
    ctx.fill();

    // Red bow tie
    ctx.fillStyle = '#DC2626';
    ctx.beginPath();
    ctx.moveTo(0, 4.5);
    ctx.lineTo(-4.5, 2.5);
    ctx.lineTo(-4.5, 6.5);
    ctx.closePath();
    ctx.moveTo(0, 4.5);
    ctx.lineTo(4.5, 2.5);
    ctx.lineTo(4.5, 6.5);
    ctx.closePath();
    ctx.fill();
  } else if (type === 'heart') {
    const pulse = 1 + Math.sin(timeMs * 0.008) * 0.09;
    ctx.scale(pulse, pulse);

    // Suave resplandor cálido para ubicarlo al instante
    ctx.fillStyle = 'rgba(244, 63, 94, 0.25)';
    ctx.beginPath();
    ctx.arc(0, 1, 15, 0, Math.PI * 2);
    ctx.fill();

    // Forma de corazón brillante
    ctx.fillStyle = '#E11D48';
    ctx.strokeStyle = '#881337';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 11);
    ctx.bezierCurveTo(-15, 2, -14, -11, -6, -11);
    ctx.bezierCurveTo(-2, -11, 0, -7, 0, -5);
    ctx.bezierCurveTo(0, -7, 2, -11, 6, -11);
    ctx.bezierCurveTo(14, -11, 15, 2, 0, 11);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Brillo especular
    ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
    ctx.beginPath();
    ctx.ellipse(-5.5, -5.5, 2.8, 1.7, -0.5, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

function getBreedPalette(breed: PupBreed): {
  coat: string;
  ear: string;
  muzzle: string;
  spot?: string;
} {
  switch (breed) {
    case 'spotted':
      return { coat: '#F8FAFC', ear: '#334155', muzzle: '#E2E8F0', spot: '#1E293B' };
    case 'golden':
      return { coat: '#FBBF24', ear: '#D97706', muzzle: '#FEF3C7' };
    case 'chocolate':
      return { coat: '#78350F', ear: '#451A03', muzzle: '#D6B496' };
    case 'terrier':
      return { coat: '#334155', ear: '#1E293B', muzzle: '#D97706' };
    case 'corgi':
      return { coat: '#EA580C', ear: '#C2410C', muzzle: '#FFFFFF' };
  }
}

export function drawPuppyFollower(
  ctx: CanvasRenderingContext2D,
  segment: FollowerSegment,
  interpX: number,
  interpY: number,
  angle: number,
  index: number,
  cellSize: number,
  timeMs: number
): void {
  const cx = (interpX + 0.5) * cellSize;
  const cy = (interpY + 0.5) * cellSize;
  const scale = cellSize / 44;

  drawPuppySprite(ctx, segment.breed, segment.collarColor, cx, cy, angle, index, scale, timeMs);
}

export function drawPuppySprite(
  ctx: CanvasRenderingContext2D,
  breed: PupBreed,
  collarColor: string,
  cx: number,
  cy: number,
  angle: number,
  index: number,
  scale: number,
  timeMs: number
): void {
  const pal = getBreedPalette(breed);
  const wag = Math.sin(timeMs * 0.015 + index * 1.1) * 0.45;
  const trot = Math.sin(timeMs * 0.018 + index) * 1.1;

  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(angle);
  ctx.scale(scale, scale);

  // Drop shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.16)';
  ctx.beginPath();
  ctx.ellipse(-1, 3, 14, 11, 0, 0, Math.PI * 2);
  ctx.fill();

  // Wagging tail
  ctx.save();
  ctx.translate(-12, 0);
  ctx.rotate(wag);
  ctx.strokeStyle = pal.coat;
  ctx.lineWidth = 4.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(-7, 0);
  ctx.stroke();
  ctx.restore();

  // Little paws trotting
  ctx.fillStyle = pal.muzzle;
  ctx.beginPath();
  ctx.arc(6 + trot, -9, 3, 0, Math.PI * 2);
  ctx.arc(6 - trot, 9, 3, 0, Math.PI * 2);
  ctx.arc(-6 - trot, -8.5, 3, 0, Math.PI * 2);
  ctx.arc(-6 + trot, 8.5, 3, 0, Math.PI * 2);
  ctx.fill();

  // Body
  ctx.fillStyle = pal.coat;
  ctx.strokeStyle = '#292524';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.ellipse(-2, 0, 11, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  if (pal.spot) {
    ctx.fillStyle = pal.spot;
    ctx.beginPath();
    ctx.arc(-5, -3, 2.6, 0, Math.PI * 2);
    ctx.arc(-1, 4, 2.2, 0, Math.PI * 2);
    ctx.fill();
  } else if (breed === 'corgi') {
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.ellipse(-2, 0, 7, 3, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Collar
  ctx.strokeStyle = collarColor;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(5, 0, 7.2, -Math.PI * 0.42, Math.PI * 0.42);
  ctx.stroke();

  // Head
  ctx.fillStyle = pal.coat;
  ctx.strokeStyle = '#292524';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(8, 0, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Ears
  ctx.fillStyle = pal.ear;
  ctx.beginPath();
  ctx.ellipse(6, -8.5, 4.2, 2.6, -0.35, 0, Math.PI * 2);
  ctx.ellipse(6, 8.5, 4.2, 2.6, 0.35, 0, Math.PI * 2);
  ctx.fill();

  // Snout & nose
  ctx.fillStyle = pal.muzzle;
  ctx.beginPath();
  ctx.ellipse(13.5, 0, 4.2, 4.5, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#1C1917';
  ctx.beginPath();
  ctx.arc(16.5, 0, 2, 0, Math.PI * 2);
  ctx.fill();

  // Eyes
  ctx.beginPath();
  ctx.arc(10, -3.2, 1.4, 0, Math.PI * 2);
  ctx.arc(10, 3.2, 1.4, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

export function drawLeaderHead(
  ctx: CanvasRenderingContext2D,
  interpX: number,
  interpY: number,
  direction: Direction,
  cellSize: number,
  timeMs: number,
  activeEffect: ActiveEffectState | null,
  breed: LeaderBreed = 'poodle'
): void {
  const cx = (interpX + 0.5) * cellSize;
  const cy = (interpY + 0.5) * cellSize;
  const scale = cellSize / 44;
  const angle = directionToAngle(direction);

  drawLeaderSprite(ctx, cx, cy, angle, scale, timeMs, activeEffect, breed);
}

export function drawLeaderSprite(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  angle: number,
  scale: number,
  timeMs: number,
  activeEffect: ActiveEffectState | null,
  breed: LeaderBreed = 'poodle'
): void {
  const earSway = Math.sin(timeMs * 0.012) * 0.16;
  const noseTwitch = Math.sin(timeMs * 0.02) * 0.45;
  const wag = Math.sin(timeMs * 0.016) * 0.25;
  const isTurbo = activeEffect?.type === 'TURBO_DASH';
  const isBarking = activeEffect?.type === 'BARK_JOY';

  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(angle);
  ctx.scale(scale, scale);

  // Líneas de velocidad Turbo
  if (isTurbo) {
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.88)';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-18, -10);
    ctx.lineTo(-28, -10);
    ctx.moveTo(-20, 0);
    ctx.lineTo(-32, 0);
    ctx.moveTo(-18, 10);
    ctx.lineTo(-28, 10);
    ctx.stroke();
  }

  // Sombra suave bajo el líder
  ctx.fillStyle = 'rgba(0, 0, 0, 0.2)';
  ctx.beginPath();
  ctx.ellipse(0, 3, 17, 13.5, 0, 0, Math.PI * 2);
  ctx.fill();

  if (breed === 'poodle') {
    // SKY · French Poodle Toy Blanca (corte esponjoso estilo osito)
    // Colita esponjosa plumosa atrás
    ctx.save();
    ctx.translate(-13.5, wag * 4.5);
    ctx.rotate(wag * 0.35);
    ctx.fillStyle = '#FFFFFF';
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.ellipse(-2.2, 0, 5.4, 3.6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(-4.5, -1.6, 2.4, 0, Math.PI * 2);
    ctx.arc(-4.5, 1.6, 2.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Cuerpo esponjoso compacto blanco-crema
    ctx.fillStyle = '#FFFFFF';
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 1.7;
    ctx.beginPath();
    ctx.ellipse(-5.8, 0, 9.8, 10.6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Textura suave crema en el lomo
    ctx.fillStyle = '#FEF9EE';
    ctx.beginPath();
    ctx.arc(-7.8, -3.5, 3.6, 0, Math.PI * 2);
    ctx.arc(-7.8, 3.5, 3.6, 0, Math.PI * 2);
    ctx.arc(-9.8, 0, 3.8, 0, Math.PI * 2);
    ctx.fill();

    // Collar azul cielo ("Sky") con medallita dorada
    ctx.strokeStyle = '#0284C7';
    ctx.lineWidth = 3.4;
    ctx.beginPath();
    ctx.arc(0, 0, 9.2, -Math.PI * 0.45, Math.PI * 0.45);
    ctx.stroke();

    ctx.fillStyle = '#FACC15';
    ctx.beginPath();
    ctx.arc(9.2, 0, 2.2, 0, Math.PI * 2);
    ctx.fill();

    // Orejitas suaves y esponjosas integradas a la cabeza redonda
    const drawFluffyEar = (side: -1 | 1) => {
      ctx.save();
      ctx.translate(3, side * 9);
      ctx.rotate(side * (0.22 - earSway));
      ctx.fillStyle = '#FEF9EE';
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(-1.8, side * 1.4, 4.4, 0, Math.PI * 2);
      ctx.arc(-5.2, side * 1.6, 3.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(-2.5, side * 1.3, 3.7, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };
    drawFluffyEar(-1);
    drawFluffyEar(1);

    // Cabeza bien redonda y esponjosa estilo osito
    ctx.fillStyle = '#FFFFFF';
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 1.7;
    ctx.beginPath();
    ctx.ellipse(5.5, 0, 10.6, 10.6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Cachetes peluditos y hocico cortito esponjoso
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(10.8, -4.6, 4.8, 0, Math.PI * 2);
    ctx.arc(10.8, 4.6, 4.8, 0, Math.PI * 2);
    ctx.arc(13.2, 0, 5.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#64748B';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(13.2, 0, 5.1, -Math.PI * 0.42, Math.PI * 0.42);
    ctx.stroke();

    // Coronilla peludita blanca
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(3.8, -3.5, 3.8, 0, Math.PI * 2);
    ctx.arc(3.8, 3.5, 3.8, 0, Math.PI * 2);
    ctx.arc(6.2, 0, 4.4, 0, Math.PI * 2);
    ctx.fill();

    // Mejillas rosadas sutiles
    ctx.fillStyle = 'rgba(244, 114, 182, 0.32)';
    ctx.beginPath();
    ctx.arc(10.4, -6.2, 2, 0, Math.PI * 2);
    ctx.arc(10.4, 6.2, 2, 0, Math.PI * 2);
    ctx.fill();

    // Ojos de botón negros brillantes
    ctx.fillStyle = '#0F172A';
    ctx.beginPath();
    ctx.arc(9.8, -3.9, 2.3, 0, Math.PI * 2);
    ctx.arc(9.8, 3.9, 2.3, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(10.5, -4.5, 0.85, 0, Math.PI * 2);
    ctx.arc(10.5, 3.3, 0.85, 0, Math.PI * 2);
    ctx.fill();

    // Naricita negra redonda
    ctx.fillStyle = '#0F172A';
    ctx.beginPath();
    ctx.ellipse(17.1 + noseTwitch, 0, 2.3, 2.7, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (breed === 'golden') {
    // Golden Retriever
    ctx.fillStyle = '#F59E0B';
    ctx.strokeStyle = '#78350F';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.ellipse(-6, 0, 10, 11, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Collar rojo con placa dorada
    ctx.strokeStyle = '#DC2626';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(0, 0, 9.5, -Math.PI * 0.45, Math.PI * 0.45);
    ctx.stroke();
    ctx.fillStyle = '#FACC15';
    ctx.beginPath();
    ctx.arc(9.5, 0, 2.2, 0, Math.PI * 2);
    ctx.fill();

    // Orejas sedosas doradas
    ctx.fillStyle = '#D97706';
    ctx.strokeStyle = '#78350F';
    ctx.lineWidth = 1.6;
    for (const side of [-1, 1] as const) {
      ctx.save();
      ctx.translate(2.5, side * 9.5);
      ctx.rotate(side * (0.3 - earSway));
      ctx.beginPath();
      ctx.ellipse(-4, side * 2.5, 8.2, 4, side * -0.15, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // Cabeza amplia y dulce
    ctx.fillStyle = '#FBBF24';
    ctx.strokeStyle = '#78350F';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.ellipse(5.5, 0, 10.5, 9.6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Hocico crema dorado
    ctx.fillStyle = '#FEF3C7';
    ctx.beginPath();
    ctx.ellipse(13.5, 0, 6.2, 5.4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Ojos alegres y nariz
    ctx.fillStyle = '#1C1917';
    ctx.beginPath();
    ctx.arc(9, -4.2, 2.1, 0, Math.PI * 2);
    ctx.arc(9, 4.2, 2.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(9.6, -4.7, 0.75, 0, Math.PI * 2);
    ctx.arc(9.6, 3.7, 0.75, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#1C1917';
    ctx.beginPath();
    ctx.ellipse(19 + noseTwitch, 0, 2.5, 3, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (breed === 'husky') {
    // Husky Siberiano
    ctx.fillStyle = '#475569';
    ctx.strokeStyle = '#0F172A';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.ellipse(-6, 0, 10, 10.8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#F8FAFC';
    ctx.beginPath();
    ctx.ellipse(-4, 0, 5.5, 7, 0, 0, Math.PI * 2);
    ctx.fill();

    // Collar turquesa ártico
    ctx.strokeStyle = '#0D9488';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(0, 0, 9.5, -Math.PI * 0.45, Math.PI * 0.45);
    ctx.stroke();

    // Orejas triangulares puntiagudas
    for (const side of [-1, 1] as const) {
      ctx.save();
      ctx.translate(1.5, side * 7.5);
      ctx.rotate(side * (0.35 - earSway * 0.5));
      ctx.fillStyle = '#334155';
      ctx.strokeStyle = '#0F172A';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(4, 0);
      ctx.lineTo(-6, side * 6.5);
      ctx.lineTo(-5, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#FBCFE8';
      ctx.beginPath();
      ctx.moveTo(2, side * 0.8);
      ctx.lineTo(-4.2, side * 4.4);
      ctx.lineTo(-3.5, side * 0.8);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    // Cabeza gris lobo + máscara blanca
    ctx.fillStyle = '#334155';
    ctx.strokeStyle = '#0F172A';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.ellipse(5.5, 0, 10.5, 9.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#F8FAFC';
    ctx.beginPath();
    ctx.ellipse(11, -3.4, 5.5, 3.6, 0.25, 0, Math.PI * 2);
    ctx.ellipse(11, 3.4, 5.5, 3.6, -0.25, 0, Math.PI * 2);
    ctx.ellipse(13.5, 0, 6, 4.8, 0, 0, Math.PI * 2);
    ctx.fill();

    // Ojos azul hielo
    ctx.fillStyle = '#38BDF8';
    ctx.beginPath();
    ctx.arc(9.2, -4.1, 2.2, 0, Math.PI * 2);
    ctx.arc(9.2, 4.1, 2.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#0F172A';
    ctx.beginPath();
    ctx.arc(9.4, -4.1, 1.1, 0, Math.PI * 2);
    ctx.arc(9.4, 4.1, 1.1, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#0F172A';
    ctx.beginPath();
    ctx.ellipse(18.8 + noseTwitch, 0, 2.4, 2.9, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (breed === 'pug') {
    // Pug Carlino
    ctx.fillStyle = '#E7D3B1';
    ctx.strokeStyle = '#44403C';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.ellipse(-5.5, 0, 9.5, 10.8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Collar violeta
    ctx.strokeStyle = '#7C3AED';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(0, 0, 9.5, -Math.PI * 0.45, Math.PI * 0.45);
    ctx.stroke();

    // Orejitas de terciopelo oscuras caídas
    ctx.fillStyle = '#292524';
    for (const side of [-1, 1] as const) {
      ctx.save();
      ctx.translate(4, side * 8.5);
      ctx.rotate(side * (0.45 - earSway * 0.6));
      ctx.beginPath();
      ctx.ellipse(-2, side * 2, 5.2, 3.2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Cabeza redonda beige
    ctx.fillStyle = '#F3E3C7';
    ctx.strokeStyle = '#44403C';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.ellipse(6.5, 0, 10, 9.8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Hocico chato oscuro
    ctx.fillStyle = '#292524';
    ctx.beginPath();
    ctx.ellipse(14, 0, 4.4, 5.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Lengüita rosada simpática
    ctx.fillStyle = '#FB7185';
    ctx.beginPath();
    ctx.ellipse(17.8, 2.2, 2.3, 1.5, 0.25, 0, Math.PI * 2);
    ctx.fill();

    // Ojos grandes y expresivos
    ctx.fillStyle = '#0F172A';
    ctx.beginPath();
    ctx.arc(9.8, -5.2, 2.4, 0, Math.PI * 2);
    ctx.arc(9.8, 5.2, 2.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(10.4, -5.7, 0.85, 0, Math.PI * 2);
    ctx.arc(10.4, 4.7, 0.85, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#0F172A';
    ctx.beginPath();
    ctx.ellipse(16.8 + noseTwitch * 0.5, 0, 2, 2.6, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (breed === 'corgi') {
    // Corgi Galés
    ctx.fillStyle = '#EA580C';
    ctx.strokeStyle = '#7C2D12';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.ellipse(-6, 0, 10, 10.8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.ellipse(-4, 0, 5.5, 6.2, 0, 0, Math.PI * 2);
    ctx.fill();

    // Collar verde esmeralda
    ctx.strokeStyle = '#059669';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(0, 0, 9.5, -Math.PI * 0.45, Math.PI * 0.45);
    ctx.stroke();

    // Orejas grandes erguidas
    for (const side of [-1, 1] as const) {
      ctx.save();
      ctx.translate(2, side * 8);
      ctx.rotate(side * (0.3 - earSway * 0.6));
      ctx.fillStyle = '#C2410C';
      ctx.strokeStyle = '#7C2D12';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.ellipse(-2, side * 3.5, 6.2, 3.8, side * 0.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FED7AA';
      ctx.beginPath();
      ctx.ellipse(-1.8, side * 3.2, 3.8, 2.2, side * 0.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Cabeza naranja con franja blanca central
    ctx.fillStyle = '#F97316';
    ctx.strokeStyle = '#7C2D12';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.ellipse(5.5, 0, 10.2, 9.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.ellipse(9.5, 0, 7.5, 2.5, 0, 0, Math.PI * 2);
    ctx.ellipse(13.8, 0, 5.8, 5, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#1C1917';
    ctx.beginPath();
    ctx.arc(9.2, -4.2, 2.1, 0, Math.PI * 2);
    ctx.arc(9.2, 4.2, 2.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(9.8, -4.7, 0.75, 0, Math.PI * 2);
    ctx.arc(9.8, 3.7, 0.75, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#1C1917';
    ctx.beginPath();
    ctx.ellipse(18.8 + noseTwitch, 0, 2.3, 2.8, 0, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Beagle Clásico (hound)
    ctx.fillStyle = '#B45309';
    ctx.strokeStyle = '#451A03';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.ellipse(-6, 0, 10, 11, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#451A03';
    ctx.beginPath();
    ctx.ellipse(-8, 0, 5.5, 7.5, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#DC2626';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(0, 0, 9.5, -Math.PI * 0.45, Math.PI * 0.45);
    ctx.stroke();
    ctx.fillStyle = '#FACC15';
    ctx.beginPath();
    ctx.arc(9.5, 0, 2.3, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#7C2D12';
    ctx.strokeStyle = '#451A03';
    ctx.lineWidth = 1.6;
    for (const side of [-1, 1] as const) {
      ctx.save();
      ctx.translate(2, side * 10);
      ctx.rotate(side * (0.35 - earSway));
      ctx.beginPath();
      ctx.ellipse(-4, side * 3, 9.5, 4.5, side * -0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    ctx.fillStyle = '#D97706';
    ctx.strokeStyle = '#451A03';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.ellipse(5, 0, 10.5, 9.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#F59E0B';
    ctx.beginPath();
    ctx.ellipse(13.5, 0, 6.8, 5.8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = '#78350F';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(4, -3.5);
    ctx.lineTo(6.5, -2.5);
    ctx.moveTo(4, 3.5);
    ctx.lineTo(6.5, 2.5);
    ctx.stroke();

    ctx.fillStyle = '#1C1917';
    ctx.beginPath();
    ctx.arc(8.5, -4.3, 2.1, 0, Math.PI * 2);
    ctx.arc(8.5, 4.3, 2.1, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(9.1, -4.8, 0.75, 0, Math.PI * 2);
    ctx.arc(9.1, 3.8, 0.75, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#1C1917';
    ctx.beginPath();
    ctx.ellipse(19.5 + noseTwitch, 0, 2.8, 3.4, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Arcos de ladrido feliz
  if (isBarking) {
    ctx.strokeStyle = '#F59E0B';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(21, 0, 6, -0.6, 0.6);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(22, 0, 10, -0.5, 0.5);
    ctx.stroke();
  }

  ctx.restore();
}

export function drawParticlesAndCallouts(
  ctx: CanvasRenderingContext2D,
  particles: Particle[],
  callouts: FloatingCallout[]
): void {
  for (const p of particles) {
    const alpha = Math.max(0, p.life / p.maxLife);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = p.color;
    ctx.translate(p.x, p.y);
    if (p.shape === 'star') {
      drawTinyStar(ctx, 0, 0, p.size);
    } else if (p.shape === 'heart') {
      ctx.beginPath();
      const s = p.size * 0.7;
      ctx.moveTo(0, s);
      ctx.bezierCurveTo(-s * 1.5, -s * 0.5, -s * 0.6, -s * 1.6, 0, -s * 0.5);
      ctx.bezierCurveTo(s * 0.6, -s * 1.6, s * 1.5, -s * 0.5, 0, s);
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.arc(0, 0, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  for (const c of callouts) {
    const alpha = Math.min(1, (c.life / c.maxLife) * 1.4);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.font = '700 15px "Outfit", sans-serif';
    ctx.textAlign = 'center';
    ctx.lineWidth = 4;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.94)';
    ctx.strokeText(c.text, c.x, c.y);
    ctx.fillStyle = c.color;
    ctx.fillText(c.text, c.x, c.y);
    if (c.subtext) {
      ctx.font = '600 11px "Plus Jakarta Sans", sans-serif';
      ctx.strokeText(c.subtext, c.x, c.y + 15);
      ctx.fillStyle = '#1E242B';
      ctx.fillText(c.subtext, c.x, c.y + 15);
    }
    ctx.restore();
  }
}

function toroidalInterp(prev: number, curr: number, max: number, t: number): number {
  let delta = curr - prev;
  if (delta > 1) delta -= max;
  if (delta < -1) delta += max;
  let pos = prev + delta * t;
  if (pos < -0.5) pos += max;
  if (pos >= max - 0.5) pos -= max;
  return pos;
}

function toroidalDelta(from: number, to: number, max: number): number {
  let d = to - from;
  if (d > max * 0.5) d -= max;
  if (d < -max * 0.5) d += max;
  return d;
}

function getWrapOffsets(ix: number, iy: number, cols: number, rows: number): Array<[number, number]> {
  const xShifts = [0];
  if (ix < 0.7) xShifts.push(cols);
  else if (ix > cols - 1.7) xShifts.push(-cols);

  const yShifts = [0];
  if (iy < 0.7) yShifts.push(rows);
  else if (iy > rows - 1.7) yShifts.push(-rows);

  const result: Array<[number, number]> = [];
  for (const dx of xShifts) {
    for (const dy of yShifts) {
      result.push([dx, dy]);
    }
  }
  return result;
}

function drawLeaderBeacon(
  ctx: CanvasRenderingContext2D,
  ix: number,
  iy: number,
  direction: Direction,
  cellSize: number,
  timeMs: number,
  strong: boolean
): void {
  const cx = (ix + 0.5) * cellSize;
  const cy = (iy + 0.5) * cellSize;
  const angle = directionToAngle(direction);
  const pulse = 1 + Math.sin(timeMs * 0.012) * 0.1;

  ctx.save();
  ctx.translate(cx, cy);

  // Halo dorado bajo la cabeza del perrito líder para ubicarlo al instante en filas largas
  ctx.strokeStyle = strong ? 'rgba(251, 191, 36, 0.92)' : 'rgba(255, 255, 255, 0.65)';
  ctx.lineWidth = strong ? 3 : 2;
  ctx.beginPath();
  ctx.arc(0, 0, cellSize * (strong ? 0.56 : 0.46) * pulse, 0, Math.PI * 2);
  ctx.stroke();

  if (strong) {
    ctx.rotate(angle);
    ctx.fillStyle = '#F59E0B';
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(cellSize * 0.68, 0);
    ctx.lineTo(cellSize * 0.5, -5.5);
    ctx.lineTo(cellSize * 0.5, 5.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  ctx.restore();
}

export function renderFullGameFrame(
  ctx: CanvasRenderingContext2D,
  params: {
    scenario: ScenarioId;
    leaderBreed?: LeaderBreed;
    gridCols?: number;
    gridRows?: number;
    head: { x: number; y: number; prevX: number; prevY: number };
    direction: Direction;
    followers: FollowerSegment[];
    collectibles: CollectibleItem[];
    obstacles: MudObstacle[];
    particles: Particle[];
    callouts: FloatingCallout[];
    activeEffect: ActiveEffectState | null;
    warpBeaconUntilMs?: number;
    progress: number;
    timeMs: number;
  }
): void {
  const {
    scenario,
    leaderBreed = 'poodle',
    gridCols = GRID_COLS,
    gridRows = GRID_ROWS,
    head,
    direction,
    followers,
    collectibles,
    obstacles,
    particles,
    callouts,
    activeEffect,
    warpBeaconUntilMs = 0,
    progress,
    timeMs,
  } = params;

  const t = Math.max(0, Math.min(1, progress));

  // Capa 1: Escenario
  drawScenarioBackground(ctx, scenario, gridCols, gridRows, CELL_SIZE, timeMs);

  // Capa 2: Obstáculos (charcos de lodo)
  for (const obs of obstacles) {
    drawMudObstacle(ctx, obs, scenario, CELL_SIZE, timeMs);
  }

  // Capa 3: Coleccionables
  for (const item of collectibles) {
    drawCollectible(ctx, item, CELL_SIZE, timeMs);
  }

  // Capa 4: Amigos perritos (duplicados en ambos lados al cruzar un borde para no perderse)
  for (let i = followers.length - 1; i >= 0; i--) {
    const seg = followers[i];
    const ix = toroidalInterp(seg.prevX, seg.x, gridCols, t);
    const iy = toroidalInterp(seg.prevY, seg.y, gridRows, t);

    const target = i === 0 ? head : followers[i - 1];
    const targetIx = toroidalInterp(target.prevX, target.x, gridCols, t);
    const targetIy = toroidalInterp(target.prevY, target.y, gridRows, t);

    const dx = toroidalDelta(ix, targetIx, gridCols);
    const dy = toroidalDelta(iy, targetIy, gridRows);
    const segAngle =
      Math.abs(dx) + Math.abs(dy) > 0.01 ? Math.atan2(dy, dx) : directionToAngle(direction);

    for (const [ox, oy] of getWrapOffsets(ix, iy, gridCols, gridRows)) {
      drawPuppyFollower(ctx, seg, ix + ox, iy + oy, segAngle, i, CELL_SIZE, timeMs);
    }
  }

  // Capa 5: Perrito líder protagonista (con halo guía y continuidad perfecta en bordes)
  const headIx = toroidalInterp(head.prevX, head.x, gridCols, t);
  const headIy = toroidalInterp(head.prevY, head.y, gridRows, t);
  const showStrongBeacon = followers.length >= 6 || timeMs < warpBeaconUntilMs;

  for (const [ox, oy] of getWrapOffsets(headIx, headIy, gridCols, gridRows)) {
    drawLeaderBeacon(ctx, headIx + ox, headIy + oy, direction, CELL_SIZE, timeMs, showStrongBeacon);
    drawLeaderHead(
      ctx,
      headIx + ox,
      headIy + oy,
      direction,
      CELL_SIZE,
      timeMs,
      activeEffect,
      leaderBreed
    );
  }

  // Capa 6: Partículas y llamadas
  drawParticlesAndCallouts(ctx, particles, callouts);
}
