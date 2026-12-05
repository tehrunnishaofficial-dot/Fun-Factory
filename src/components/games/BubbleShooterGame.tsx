import { useEffect, useRef, useState, useCallback } from 'react';
import { GameShell, GameResult } from './GameShell';
import { arcadeAudio } from '../../utils/audio';

interface Props {
  soundEnabled: boolean;
  onToggleSound: () => void;
  onBack: () => void;
  onComplete: (won: boolean, score: number, coins: number) => void;
}

const COLORS = ['#FF3355', '#FFB800', '#22D35F', '#2DB5FF', '#D926FF'];
const COLS = 9;
const MAX_ROWS = 12;

export function BubbleShooterGame({ soundEnabled, onToggleSound, onBack, onComplete }: Props) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [score, setScore] = useState(0);
  const [shotsLeft, setShotsLeft] = useState(28);
  const [result, setResult] = useState<GameResult | null>(null);
  const [runId, setRunId] = useState(0);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  const restart = useCallback(() => {
    setScore(0);
    setShotsLeft(28);
    setResult(null);
    setRunId((n) => n + 1);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = 340;
    const H = 490;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    ctx.scale(dpr, dpr);

    const R = 17.5;
    const ROW_H = R * 1.72;
    const TOP_PAD = 24;
    const SHOOTER_X = W / 2;
    const SHOOTER_Y = H - 34;

    const grid: number[][] = Array.from({ length: MAX_ROWS }, () => Array(COLS).fill(-1));
    // Initial decorative inverted-triangle / top rows inspired by the card art
    for (let r = 0; r < 5; r++) {
      const colsInRow = r % 2 === 1 ? COLS - 1 : COLS;
      for (let c = 0; c < colsInRow; c++) {
        if (r === 4 && (c === 0 || c === colsInRow - 1)) continue;
        grid[r][c] = Math.floor(Math.random() * COLORS.length);
      }
    }

    const cellPos = (r: number, c: number) => {
      const offset = r % 2 === 1 ? R : 0;
      const startX = (W - (COLS * R * 2)) / 2 + R;
      return { x: startX + c * R * 2 + offset, y: TOP_PAD + r * ROW_H };
    };

    const activeColors = () => {
      const s = new Set<number>();
      for (let r = 0; r < MAX_ROWS; r++) {
        for (let c = 0; c < COLS; c++) if (grid[r][c] >= 0) s.add(grid[r][c]);
      }
      return s.size > 0 ? Array.from(s) : [0, 1, 2, 3, 4];
    };

    const pickColor = () => {
      const arr = activeColors();
      return arr[Math.floor(Math.random() * arr.length)];
    };

    let curColor = pickColor();
    let nextColor = pickColor();
    let aimAngle = -Math.PI / 2;
    let projectile: { x: number; y: number; vx: number; vy: number; color: number } | null = null;
    const pops: { x: number; y: number; r: number; color: string; life: number }[] = [];
    let curScore = 0;
    let shots = 28;
    let over = false;

    const neighbors = (r: number, c: number): [number, number][] => {
      const odd = r % 2 === 1;
      const deltas: [number, number][] = odd
        ? [
            [0, -1],
            [0, 1],
            [-1, 0],
            [-1, 1],
            [1, 0],
            [1, 1],
          ]
        : [
            [0, -1],
            [0, 1],
            [-1, -1],
            [-1, 0],
            [1, -1],
            [1, 0],
          ];
      return deltas
        .map(([dr, dc]) => [r + dr, c + dc] as [number, number])
        .filter(([nr, nc]) => {
          if (nr < 0 || nr >= MAX_ROWS) return false;
          const lim = nr % 2 === 1 ? COLS - 1 : COLS;
          return nc >= 0 && nc < lim;
        });
    };

    const finish = (won: boolean, msg: string) => {
      if (over) return;
      over = true;
      const coins = won ? 70 + shots * 2 : Math.max(12, Math.round(curScore / 18));
      if (won) arcadeAudio.playWin();
      else arcadeAudio.playLose();
      onCompleteRef.current(won, curScore, coins);
      setResult({
        title: won ? 'Board Cleared!' : 'Round Complete',
        subtitle: msg,
        scoreLabel: 'Score',
        scoreValue: curScore,
        coinsEarned: coins,
        won,
      });
    };

    const snapBubble = (px: number, py: number, color: number) => {
      let bestR = 0;
      let bestC = 0;
      let bestD = Infinity;
      for (let r = 0; r < MAX_ROWS; r++) {
        const lim = r % 2 === 1 ? COLS - 1 : COLS;
        for (let c = 0; c < lim; c++) {
          if (grid[r][c] >= 0) continue;
          const pos = cellPos(r, c);
          const d = Math.hypot(px - pos.x, py - pos.y);
          if (d < bestD) {
            bestD = d;
            bestR = r;
            bestC = c;
          }
        }
      }
      grid[bestR][bestC] = color;

      // Flood fill matching colors
      const cluster: [number, number][] = [];
      const seen = new Set<string>();
      const q: [number, number][] = [[bestR, bestC]];
      seen.add(`${bestR},${bestC}`);
      while (q.length) {
        const [cr, cc] = q.shift()!;
        cluster.push([cr, cc]);
        for (const [nr, nc] of neighbors(cr, cc)) {
          const key = `${nr},${nc}`;
          if (!seen.has(key) && grid[nr][nc] === color) {
            seen.add(key);
            q.push([nr, nc]);
          }
        }
      }

      if (cluster.length >= 3) {
        for (const [cr, cc] of cluster) {
          const p = cellPos(cr, cc);
          pops.push({ x: p.x, y: p.y, r: R, color: COLORS[color], life: 0.28 });
          grid[cr][cc] = -1;
        }
        let popped = cluster.length;

        // Drop floating islands not connected to row 0
        const anchored = new Set<string>();
        const aq: [number, number][] = [];
        for (let c = 0; c < COLS; c++) {
          if (grid[0][c] >= 0) {
            anchored.add(`0,${c}`);
            aq.push([0, c]);
          }
        }
        while (aq.length) {
          const [cr, cc] = aq.shift()!;
          for (const [nr, nc] of neighbors(cr, cc)) {
            const key = `${nr},${nc}`;
            if (!anchored.has(key) && grid[nr][nc] >= 0) {
              anchored.add(key);
              aq.push([nr, nc]);
            }
          }
        }
        for (let r = 0; r < MAX_ROWS; r++) {
          for (let c = 0; c < COLS; c++) {
            if (grid[r][c] >= 0 && !anchored.has(`${r},${c}`)) {
              const p = cellPos(r, c);
              pops.push({ x: p.x, y: p.y, r: R, color: COLORS[grid[r][c]], life: 0.34 });
              grid[r][c] = -1;
              popped += 1;
            }
          }
        }
        arcadeAudio.playPop(Math.min(6, popped - 2));
        curScore += popped * 25;
        setScore(curScore);
      } else {
        arcadeAudio.playBounce(0.6);
      }

      // Check win / lose
      let remaining = 0;
      let lowestRow = 0;
      for (let r = 0; r < MAX_ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
          if (grid[r][c] >= 0) {
            remaining++;
            lowestRow = Math.max(lowestRow, r);
          }
        }
      }
      if (remaining === 0) {
        finish(true, 'Every single neon bubble popped!');
        return;
      }
      if (lowestRow >= MAX_ROWS - 1) {
        finish(false, 'The bubbles reached the laser line.');
        return;
      }
      if (shots <= 0) {
        finish(curScore >= 450, curScore >= 450 ? 'Awesome popping streak!' : 'Out of bubbles — try again!');
        return;
      }
      curColor = nextColor;
      nextColor = pickColor();
    };

    const drawBubble = (x: number, y: number, r: number, color: string) => {
      const grad = ctx.createRadialGradient(x - r * 0.32, y - r * 0.32, r * 0.12, x, y, r);
      grad.addColorStop(0, '#FFFFFF');
      grad.addColorStop(0.28, color);
      grad.addColorStop(1, '#120324');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(x, y, r - 0.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.3)';
      ctx.lineWidth = 1;
      ctx.stroke();
    };

    const updateAim = (clientX: number, clientY: number) => {
      const rect = canvas.getBoundingClientRect();
      const lx = ((clientX - rect.left) / rect.width) * W;
      const ly = ((clientY - rect.top) / rect.height) * H;
      const a = Math.atan2(ly - SHOOTER_Y, lx - SHOOTER_X);
      aimAngle = Math.max(-Math.PI + 0.18, Math.min(-0.18, a));
    };

    const onDown = (e: PointerEvent) => {
      if (over || projectile) return;
      updateAim(e.clientX, e.clientY);
    };
    const onMove = (e: PointerEvent) => {
      if (over) return;
      updateAim(e.clientX, e.clientY);
    };
    const onUp = (e: PointerEvent) => {
      if (over || projectile) return;
      updateAim(e.clientX, e.clientY);
      const speed = 640;
      projectile = {
        x: SHOOTER_X,
        y: SHOOTER_Y,
        vx: Math.cos(aimAngle) * speed,
        vy: Math.sin(aimAngle) * speed,
        color: curColor,
      };
      shots -= 1;
      setShotsLeft(shots);
      arcadeAudio.playMove();
    };

    canvas.addEventListener('pointerdown', onDown);
    canvas.addEventListener('pointermove', onMove);
    canvas.addEventListener('pointerup', onUp);

    let raf = 0;
    let prev = performance.now();

    const loop = (now: number) => {
      const dt = Math.min((now - prev) / 1000, 0.05);
      prev = now;

      if (projectile && !over) {
        const sub = 3;
        const sdt = dt / sub;
        for (let s = 0; s < sub && projectile; s++) {
          projectile.x += projectile.vx * sdt;
          projectile.y += projectile.vy * sdt;
          if (projectile.x <= R + 4) {
            projectile.x = R + 4;
            projectile.vx = Math.abs(projectile.vx);
            arcadeAudio.playBounce(0.4);
          } else if (projectile.x >= W - R - 4) {
            projectile.x = W - R - 4;
            projectile.vx = -Math.abs(projectile.vx);
            arcadeAudio.playBounce(0.4);
          }
          if (projectile.y <= TOP_PAD) {
            const p = projectile;
            projectile = null;
            snapBubble(p.x, p.y, p.color);
            break;
          }
          outer: for (let r = 0; r < MAX_ROWS; r++) {
            const lim = r % 2 === 1 ? COLS - 1 : COLS;
            for (let c = 0; c < lim; c++) {
              if (grid[r][c] < 0) continue;
              const pos = cellPos(r, c);
              if (Math.hypot(projectile.x - pos.x, projectile.y - pos.y) <= R * 1.88) {
                const p = projectile;
                projectile = null;
                snapBubble(p.x, p.y, p.color);
                break outer;
              }
            }
          }
        }
      }

      for (let i = pops.length - 1; i >= 0; i--) {
        pops[i].life -= dt;
        if (pops[i].life <= 0) pops.splice(i, 1);
      }

      // Render
      const bg = ctx.createLinearGradient(0, 0, 0, H);
      bg.addColorStop(0, '#1D063A');
      bg.addColorStop(1, '#090212');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);

      // Danger line
      ctx.setLineDash([5, 6]);
      ctx.strokeStyle = 'rgba(240, 0, 255, 0.35)';
      ctx.beginPath();
      ctx.moveTo(12, TOP_PAD + (MAX_ROWS - 1) * ROW_H);
      ctx.lineTo(W - 12, TOP_PAD + (MAX_ROWS - 1) * ROW_H);
      ctx.stroke();
      ctx.setLineDash([]);

      // Aim ricochet dotted line
      if (!projectile && !over) {
        let rx = SHOOTER_X;
        let ry = SHOOTER_Y;
        let rvx = Math.cos(aimAngle);
        let rvy = Math.sin(aimAngle);
        ctx.fillStyle = 'rgba(255, 220, 255, 0.65)';
        for (let step = 0; step < 26; step++) {
          rx += rvx * 14;
          ry += rvy * 14;
          if (rx <= R + 4) {
            rx = R + 4;
            rvx = Math.abs(rvx);
          } else if (rx >= W - R - 4) {
            rx = W - R - 4;
            rvx = -Math.abs(rvx);
          }
          if (ry < TOP_PAD) break;
          ctx.beginPath();
          ctx.arc(rx, ry, 2.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Grid bubbles
      for (let r = 0; r < MAX_ROWS; r++) {
        const lim = r % 2 === 1 ? COLS - 1 : COLS;
        for (let c = 0; c < lim; c++) {
          const ci = grid[r][c];
          if (ci < 0) continue;
          const pos = cellPos(r, c);
          drawBubble(pos.x, pos.y, R, COLORS[ci]);
        }
      }

      // Pop bursts
      for (const p of pops) {
        const t = 1 - p.life / 0.34;
        ctx.save();
        ctx.globalAlpha = Math.max(0, 1 - t);
        ctx.strokeStyle = p.color;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r * (0.9 + t * 0.9), 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Active projectile
      if (projectile) {
        drawBubble(projectile.x, projectile.y, R, COLORS[projectile.color]);
      }

      // Shooter ring & next preview
      ctx.strokeStyle = 'rgba(240,0,255,0.55)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(SHOOTER_X, SHOOTER_Y, R + 7, 0, Math.PI * 2);
      ctx.stroke();
      if (!projectile) {
        drawBubble(SHOOTER_X, SHOOTER_Y, R, COLORS[curColor]);
      }
      ctx.fillStyle = 'rgba(220,200,255,0.7)';
      ctx.font = '600 10px Outfit, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('NEXT', 42, SHOOTER_Y - 18);
      drawBubble(42, SHOOTER_Y + 2, 12, COLORS[nextColor]);

      raf = requestAnimationFrame(loop);
    };

    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      canvas.removeEventListener('pointerdown', onDown);
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerup', onUp);
    };
  }, [runId]);

  return (
    <GameShell
      title="Bubble Shooter"
      statText={`Score: ${score}  ·  Bubbles Left: ${shotsLeft}`}
      soundEnabled={soundEnabled}
      onToggleSound={onToggleSound}
      onBack={onBack}
      onRestart={restart}
      result={result}
      footerHint="Drag to aim off walls · Release to shoot & match 3+"
    >
      <div className="relative w-full max-w-[340px] aspect-[340/490] max-h-full rounded-[24px] overflow-hidden game-card-frame touch-none">
        <canvas ref={canvasRef} className="w-full h-full block touch-none cursor-crosshair" />
      </div>
    </GameShell>
  );
}
