import { useEffect, useRef, useState, useCallback } from 'react';
import { GameShell, GameResult } from './GameShell';
import { arcadeAudio } from '../../utils/audio';

interface Props {
  soundEnabled: boolean;
  onToggleSound: () => void;
  onBack: () => void;
  onComplete: (won: boolean, score: number, coins: number) => void;
}

interface Disc {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  kind: 'striker' | 'white' | 'black' | 'queen';
  mass: number;
  pocketed: boolean;
}

export function CarromGame({ soundEnabled, onToggleSound, onBack, onComplete }: Props) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [sliderX, setSliderX] = useState(50);
  const sliderRef = useRef(50);
  const [score, setScore] = useState(0);
  const [shots, setShots] = useState(14);
  const [canShoot, setCanShoot] = useState(true);
  const [result, setResult] = useState<GameResult | null>(null);
  const [runId, setRunId] = useState(0);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  const restart = useCallback(() => {
    setScore(0);
    setShots(14);
    setSliderX(50);
    sliderRef.current = 50;
    setCanShoot(true);
    setResult(null);
    setRunId((n) => n + 1);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const S = 336;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = S * dpr;
    canvas.height = S * dpr;
    ctx.scale(dpr, dpr);

    const BORDER = 22;
    const PLAY_MIN = BORDER;
    const PLAY_MAX = S - BORDER;
    const BASE_Y = S - 64;
    const POCKET_R = 16;
    const pockets = [
      { x: PLAY_MIN + 8, y: PLAY_MIN + 8 },
      { x: PLAY_MAX - 8, y: PLAY_MIN + 8 },
      { x: PLAY_MIN + 8, y: PLAY_MAX - 8 },
      { x: PLAY_MAX - 8, y: PLAY_MAX - 8 },
    ];

    const discs: Disc[] = [];
    const cx = S / 2;
    const cy = S / 2 - 8;
    // Center Queen
    discs.push({ x: cx, y: cy, vx: 0, vy: 0, r: 10.5, kind: 'queen', mass: 1, pocketed: false });
    // Inner 6 ring
    for (let i = 0; i < 6; i++) {
      const a = (Math.PI * 2 * i) / 6;
      discs.push({
        x: cx + Math.cos(a) * 23,
        y: cy + Math.sin(a) * 23,
        vx: 0,
        vy: 0,
        r: 10.5,
        kind: i % 2 === 0 ? 'white' : 'black',
        mass: 1,
        pocketed: false,
      });
    }
    // Striker
    const striker: Disc = {
      x: cx,
      y: BASE_Y,
      vx: 0,
      vy: 0,
      r: 13.5,
      kind: 'striker',
      mass: 2.1,
      pocketed: false,
    };
    discs.push(striker);

    let moving = false;
    let dragging = false;
    let dragPt = { x: cx, y: BASE_Y };
    let curScore = 0;
    let shotsLeft = 14;
    let over = false;
    let shotPocketedAny = false;

    const resetStriker = () => {
      const t = sliderRef.current / 100;
      striker.x = PLAY_MIN + 46 + t * (PLAY_MAX - PLAY_MIN - 92);
      striker.y = BASE_Y;
      striker.vx = 0;
      striker.vy = 0;
      striker.pocketed = false;
    };

    const finish = (won: boolean, msg: string) => {
      if (over) return;
      over = true;
      const coins = won ? 75 + shotsLeft * 4 : Math.max(15, Math.round(curScore * 0.6));
      if (won) arcadeAudio.playWin();
      else arcadeAudio.playLose();
      onCompleteRef.current(won, curScore, coins);
      setResult({
        title: won ? 'Board Cleared!' : 'Match Complete',
        subtitle: msg,
        scoreLabel: 'Points',
        scoreValue: curScore,
        coinsEarned: coins,
        won,
      });
    };

    const toLocal = (clientX: number, clientY: number) => {
      const rect = canvas.getBoundingClientRect();
      return {
        x: ((clientX - rect.left) / rect.width) * S,
        y: ((clientY - rect.top) / rect.height) * S,
      };
    };

    const onDown = (e: PointerEvent) => {
      if (moving || over) return;
      const p = toLocal(e.clientX, e.clientY);
      if (Math.hypot(p.x - striker.x, p.y - striker.y) < 58) {
        canvas.setPointerCapture(e.pointerId);
        dragging = true;
        dragPt = p;
      }
    };

    const onMove = (e: PointerEvent) => {
      if (!dragging) return;
      dragPt = toLocal(e.clientX, e.clientY);
    };

    const onUp = () => {
      if (!dragging) return;
      dragging = false;
      const dx = striker.x - dragPt.x;
      const dy = striker.y - dragPt.y;
      const pull = Math.hypot(dx, dy);
      if (pull < 10) return;
      const clamped = Math.min(82, pull);
      const power = (clamped / 82) * 760;
      striker.vx = (dx / pull) * power;
      striker.vy = (dy / pull) * power;
      moving = true;
      shotPocketedAny = false;
      setCanShoot(false);
      arcadeAudio.playBounce(clamped / 60);
    };

    canvas.addEventListener('pointerdown', onDown);
    canvas.addEventListener('pointermove', onMove);
    canvas.addEventListener('pointerup', onUp);

    let raf = 0;
    let prev = performance.now();

    const frame = (now: number) => {
      const dt = Math.min((now - prev) / 1000, 0.05);
      prev = now;

      if (!moving && !dragging && !over) {
        resetStriker();
      }

      if (moving && !over) {
        const sub = 4;
        const sdt = dt / sub;
        for (let s = 0; s < sub; s++) {
          for (const d of discs) {
            if (d.pocketed) continue;
            d.x += d.vx * sdt;
            d.y += d.vy * sdt;
            const damp = Math.pow(0.24, sdt);
            d.vx *= damp;
            d.vy *= damp;

            if (d.x - d.r < PLAY_MIN) {
              d.x = PLAY_MIN + d.r;
              d.vx = Math.abs(d.vx) * 0.84;
              arcadeAudio.playBounce(0.35);
            } else if (d.x + d.r > PLAY_MAX) {
              d.x = PLAY_MAX - d.r;
              d.vx = -Math.abs(d.vx) * 0.84;
              arcadeAudio.playBounce(0.35);
            }
            if (d.y - d.r < PLAY_MIN) {
              d.y = PLAY_MIN + d.r;
              d.vy = Math.abs(d.vy) * 0.84;
              arcadeAudio.playBounce(0.35);
            } else if (d.y + d.r > PLAY_MAX) {
              d.y = PLAY_MAX - d.r;
              d.vy = -Math.abs(d.vy) * 0.84;
              arcadeAudio.playBounce(0.35);
            }

            // Pocket detection
            for (const pk of pockets) {
              if (Math.hypot(d.x - pk.x, d.y - pk.y) < POCKET_R - 1) {
                d.pocketed = true;
                d.vx = 0;
                d.vy = 0;
                if (d.kind === 'striker') {
                  curScore = Math.max(0, curScore - 10);
                  setScore(curScore);
                  arcadeAudio.playLose();
                } else {
                  shotPocketedAny = true;
                  const pts = d.kind === 'queen' ? 50 : d.kind === 'white' ? 20 : 15;
                  curScore += pts;
                  setScore(curScore);
                  arcadeAudio.playPocket();
                }
                break;
              }
            }
          }

          // Elastic disc-disc collisions
          for (let i = 0; i < discs.length; i++) {
            const a = discs[i];
            if (a.pocketed) continue;
            for (let j = i + 1; j < discs.length; j++) {
              const b = discs[j];
              if (b.pocketed) continue;
              const dx = b.x - a.x;
              const dy = b.y - a.y;
              const dist = Math.hypot(dx, dy);
              const minD = a.r + b.r;
              if (dist > 0 && dist < minD) {
                const nx = dx / dist;
                const ny = dy / dist;
                const overlap = minD - dist;
                const totalM = a.mass + b.mass;
                a.x -= nx * overlap * (b.mass / totalM);
                a.y -= ny * overlap * (b.mass / totalM);
                b.x += nx * overlap * (a.mass / totalM);
                b.y += ny * overlap * (a.mass / totalM);
                const rvx = b.vx - a.vx;
                const rvy = b.vy - a.vy;
                const velAlong = rvx * nx + rvy * ny;
                if (velAlong < 0) {
                  const e = 0.89;
                  const imp = (-(1 + e) * velAlong) / (1 / a.mass + 1 / b.mass);
                  a.vx -= (imp / a.mass) * nx;
                  a.vy -= (imp / a.mass) * ny;
                  b.vx += (imp / b.mass) * nx;
                  b.vy += (imp / b.mass) * ny;
                  if (Math.abs(velAlong) > 65) {
                    arcadeAudio.playBounce(Math.min(1.4, Math.abs(velAlong) / 260));
                  }
                }
              }
            }
          }
        }

        const anyFast = discs.some((d) => !d.pocketed && Math.hypot(d.vx, d.vy) > 9);
        if (!anyFast) {
          for (const d of discs) {
            d.vx = 0;
            d.vy = 0;
          }
          moving = false;
          const coinsRemaining = discs.filter((d) => d.kind !== 'striker' && !d.pocketed).length;
          if (!shotPocketedAny) {
            shotsLeft -= 1;
            setShots(shotsLeft);
          }
          if (coinsRemaining === 0) {
            finish(true, 'Pocketed every coin and the Queen!');
          } else if (shotsLeft <= 0) {
            finish(curScore >= 90, `You cleared ${7 - coinsRemaining} of 7 coins!`);
          } else {
            resetStriker();
            setCanShoot(true);
          }
        }
      }

      // Draw warm wooden Carrom frame matching the card art
      const frameGrad = ctx.createLinearGradient(0, 0, S, S);
      frameGrad.addColorStop(0, '#7A3E1D');
      frameGrad.addColorStop(0.5, '#4A210D');
      frameGrad.addColorStop(1, '#2D1206');
      ctx.fillStyle = frameGrad;
      ctx.fillRect(0, 0, S, S);

      // Inner polished wood surface
      const wood = ctx.createRadialGradient(S / 2, S / 2, 20, S / 2, S / 2, S * 0.65);
      wood.addColorStop(0, '#F5CFA0');
      wood.addColorStop(0.72, '#E5B47A');
      wood.addColorStop(1, '#CC9255');
      ctx.fillStyle = wood;
      ctx.beginPath();
      ctx.roundRect(PLAY_MIN, PLAY_MIN, PLAY_MAX - PLAY_MIN, PLAY_MAX - PLAY_MIN, 14);
      ctx.fill();

      // Decorative diagonal arrows & center circle
      ctx.strokeStyle = 'rgba(110, 42, 16, 0.42)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(cx, cy, 42, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(180, 28, 42, 0.6)';
      ctx.beginPath();
      ctx.arc(cx, cy, 13, 0, Math.PI * 2);
      ctx.stroke();

      // Diagonal corner foul lines
      ctx.strokeStyle = 'rgba(110, 42, 16, 0.32)';
      for (const pk of pockets) {
        const dx = cx - pk.x;
        const dy = cy - pk.y;
        const l = Math.hypot(dx, dy);
        ctx.beginPath();
        ctx.moveTo(pk.x + (dx / l) * 28, pk.y + (dy / l) * 28);
        ctx.lineTo(pk.x + (dx / l) * 86, pk.y + (dy / l) * 86);
        ctx.stroke();
      }

      // Bottom & top baselines
      for (const by of [BASE_Y, PLAY_MIN + 42]) {
        ctx.strokeStyle = 'rgba(95, 36, 12, 0.55)';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(PLAY_MIN + 46, by - 7);
        ctx.lineTo(PLAY_MAX - 46, by - 7);
        ctx.moveTo(PLAY_MIN + 46, by + 7);
        ctx.lineTo(PLAY_MAX - 46, by + 7);
        ctx.stroke();
        ctx.fillStyle = '#B81D33';
        ctx.beginPath();
        ctx.arc(PLAY_MIN + 46, by, 6.5, 0, Math.PI * 2);
        ctx.arc(PLAY_MAX - 46, by, 6.5, 0, Math.PI * 2);
        ctx.fill();
      }

      // Corner pockets
      for (const pk of pockets) {
        ctx.fillStyle = '#120704';
        ctx.beginPath();
        ctx.arc(pk.x, pk.y, POCKET_R, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#6B3415';
        ctx.lineWidth = 2;
        ctx.stroke();
      }

      // Aiming pullback indicator
      if (dragging && !moving) {
        const dx = striker.x - dragPt.x;
        const dy = striker.y - dragPt.y;
        const pull = Math.min(82, Math.hypot(dx, dy));
        if (pull > 10) {
          const ang = Math.atan2(dy, dx);
          // Power ring around striker
          ctx.strokeStyle = `rgba(176, 0, 255, ${0.45 + (pull / 82) * 0.5})`;
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.arc(striker.x, striker.y, striker.r + 6 + pull * 0.25, 0, Math.PI * 2);
          ctx.stroke();

          // Aim dotted arrow forward
          ctx.setLineDash([5, 5]);
          ctx.strokeStyle = '#9E00FF';
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.moveTo(striker.x, striker.y);
          ctx.lineTo(striker.x + Math.cos(ang) * (pull * 1.9), striker.y + Math.sin(ang) * (pull * 1.9));
          ctx.stroke();
          ctx.setLineDash([]);
        }
      }

      // Draw discs
      for (const d of discs) {
        if (d.pocketed) continue;
        ctx.save();
        ctx.shadowColor = 'rgba(0,0,0,0.38)';
        ctx.shadowBlur = 5;
        ctx.shadowOffsetY = 2;
        if (d.kind === 'white') {
          ctx.fillStyle = '#FFF3DC';
          ctx.beginPath();
          ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#C9A875';
          ctx.lineWidth = 2;
          ctx.stroke();
        } else if (d.kind === 'black') {
          ctx.fillStyle = '#261C1B';
          ctx.beginPath();
          ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#5C4A48';
          ctx.lineWidth = 1.6;
          ctx.stroke();
        } else if (d.kind === 'queen') {
          ctx.fillStyle = '#E01E5A';
          ctx.beginPath();
          ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#FFD166';
          ctx.lineWidth = 2;
          ctx.stroke();
        } else {
          const sg = ctx.createRadialGradient(d.x - 3, d.y - 3, 2, d.x, d.y, d.r);
          sg.addColorStop(0, '#FFFFFF');
          sg.addColorStop(0.55, '#E4D4FF');
          sg.addColorStop(1, '#7B1FA2');
          ctx.fillStyle = sg;
          ctx.beginPath();
          ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#4A0072';
          ctx.lineWidth = 2;
          ctx.stroke();
        }
        ctx.restore();
      }

      raf = requestAnimationFrame(frame);
    };

    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      canvas.removeEventListener('pointerdown', onDown);
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerup', onUp);
    };
  }, [runId]);

  return (
    <GameShell
      title="Carrom"
      statText={`Points: ${score}  ·  Strikes Left: ${shots}`}
      soundEnabled={soundEnabled}
      onToggleSound={onToggleSound}
      onBack={onBack}
      onRestart={restart}
      result={result}
      footerHint="Slide below to position striker · Pull back on striker & release to shoot"
    >
      <div className="w-full max-w-[336px] flex flex-col items-center gap-4">
        <div className="w-full aspect-square rounded-[22px] overflow-hidden game-card-frame touch-none">
          <canvas ref={canvasRef} className="w-full h-full block touch-none cursor-grab active:cursor-grabbing" />
        </div>

        {/* Baseline striker slider */}
        <div className="w-full px-4 py-3 rounded-2xl bg-[#16052B] border border-[#B000FF]/40 flex flex-col gap-1.5">
          <div className="flex items-center justify-between text-[11px] font-medium text-[#D9C4FA]">
            <span>Striker Position</span>
            <span className="text-[#F09BFF]">{canShoot ? 'Ready · Bonus turn on pocket' : 'Rolling...'}</span>
          </div>
          <input
            type="range"
            min={0}
            max={100}
            value={sliderX}
            disabled={!canShoot}
            onChange={(e) => {
              const v = Number(e.target.value);
              setSliderX(v);
              sliderRef.current = v;
            }}
            aria-label="Position carrom striker along baseline"
            className="w-full accent-[#D900FF] cursor-pointer disabled:opacity-45"
          />
        </div>
      </div>
    </GameShell>
  );
}
