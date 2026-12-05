import { useEffect, useRef, useState, useCallback } from 'react';
import { GameShell, GameResult } from './GameShell';
import { arcadeAudio } from '../../utils/audio';

interface Props {
  soundEnabled: boolean;
  onToggleSound: () => void;
  onBack: () => void;
  onComplete: (won: boolean, score: number, coins: number) => void;
}

interface Ball {
  num: number; // 0 = cue, 8 = eight-ball
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  pocketed: boolean;
}

export function PoolGame({ soundEnabled, onToggleSound, onBack, onComplete }: Props) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [sunk, setSunk] = useState(0);
  const [shotsLeft, setShotsLeft] = useState(14);
  const [result, setResult] = useState<GameResult | null>(null);
  const [runId, setRunId] = useState(0);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  const restart = useCallback(() => {
    setSunk(0);
    setShotsLeft(14);
    setResult(null);
    setRunId((n) => n + 1);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = 310;
    const H = 480;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    ctx.scale(dpr, dpr);

    const RAIL = 22;
    const R = 11.5;
    const POCKET_R = 16.5;
    const pockets = [
      { x: RAIL + 3, y: RAIL + 3 },
      { x: W - RAIL - 3, y: RAIL + 3 },
      { x: RAIL + 1, y: H / 2 },
      { x: W - RAIL - 1, y: H / 2 },
      { x: RAIL + 3, y: H - RAIL - 3 },
      { x: W - RAIL - 3, y: H - RAIL - 3 },
    ];

    const rackX = W / 2;
    const rackY = 148;
    const dx = R * 2.08;
    const dy = R * 1.82;
    const balls: Ball[] = [
      { num: 0, x: W / 2, y: H - 115, vx: 0, vy: 0, color: '#FFFFFF', pocketed: false },
      { num: 1, x: rackX, y: rackY + dy, vx: 0, vy: 0, color: '#FFD000', pocketed: false },
      { num: 2, x: rackX - dx / 2, y: rackY, vx: 0, vy: 0, color: '#007BFF', pocketed: false },
      { num: 3, x: rackX + dx / 2, y: rackY, vx: 0, vy: 0, color: '#FF3131', pocketed: false },
      { num: 4, x: rackX - dx, y: rackY - dy, vx: 0, vy: 0, color: '#A600FF', pocketed: false },
      { num: 8, x: rackX, y: rackY - dy, vx: 0, vy: 0, color: '#14111A', pocketed: false },
      { num: 5, x: rackX + dx, y: rackY - dy, vx: 0, vy: 0, color: '#FF7A00', pocketed: false },
      { num: 6, x: rackX - dx / 2, y: rackY - dy * 2, vx: 0, vy: 0, color: '#10B981', pocketed: false },
      { num: 7, x: rackX + dx / 2, y: rackY - dy * 2, vx: 0, vy: 0, color: '#EC4899', pocketed: false },
    ];

    const cue = balls[0];
    let moving = false;
    let dragging = false;
    let dragPt = { x: cue.x, y: cue.y + 40 };
    let shots = 14;
    let sunkCount = 0;
    let shotSunk = false;
    let scratched = false;
    let eightEarly = false;
    let over = false;

    const finish = (won: boolean, title: string, subtitle: string) => {
      if (over) return;
      over = true;
      const sc = sunkCount * 100 + (won ? shots * 25 : 0);
      const coins = won ? 80 + shots * 4 : Math.max(12, sunkCount * 9);
      if (won) arcadeAudio.playWin();
      else arcadeAudio.playLose();
      onCompleteRef.current(won, sc, coins);
      setResult({
        title,
        subtitle,
        scoreLabel: 'Balls Sunk',
        scoreValue: `${sunkCount}/8`,
        coinsEarned: coins,
        won,
      });
    };

    const toLocal = (clientX: number, clientY: number) => {
      const rect = canvas.getBoundingClientRect();
      return {
        x: ((clientX - rect.left) / rect.width) * W,
        y: ((clientY - rect.top) / rect.height) * H,
      };
    };

    const onDown = (e: PointerEvent) => {
      if (moving || over) return;
      canvas.setPointerCapture(e.pointerId);
      dragging = true;
      dragPt = toLocal(e.clientX, e.clientY);
    };
    const onMove = (e: PointerEvent) => {
      if (!dragging) return;
      dragPt = toLocal(e.clientX, e.clientY);
    };
    const onUp = () => {
      if (!dragging) return;
      dragging = false;
      const vx = cue.x - dragPt.x;
      const vy = cue.y - dragPt.y;
      const dist = Math.hypot(vx, vy);
      if (dist < 10) return;
      const pull = Math.min(95, dist);
      const speed = (pull / 95) * 820;
      cue.vx = (vx / dist) * speed;
      cue.vy = (vy / dist) * speed;
      moving = true;
      shotSunk = false;
      scratched = false;
      arcadeAudio.playBounce(pull / 55);
    };

    canvas.addEventListener('pointerdown', onDown);
    canvas.addEventListener('pointermove', onMove);
    canvas.addEventListener('pointerup', onUp);

    let raf = 0;
    let prev = performance.now();

    const loop = (now: number) => {
      const dt = Math.min((now - prev) / 1000, 0.05);
      prev = now;

      if (moving && !over) {
        const sub = 4;
        const sdt = dt / sub;
        for (let s = 0; s < sub; s++) {
          for (const b of balls) {
            if (b.pocketed) continue;
            b.x += b.vx * sdt;
            b.y += b.vy * sdt;
            const f = Math.pow(0.28, sdt);
            b.vx *= f;
            b.vy *= f;

            for (const pk of pockets) {
              if (Math.hypot(b.x - pk.x, b.y - pk.y) < POCKET_R) {
                b.pocketed = true;
                b.vx = 0;
                b.vy = 0;
                if (b.num === 0) {
                  scratched = true;
                  arcadeAudio.playLose();
                } else {
                  const othersLeft = balls.filter((o) => o.num !== 0 && o.num !== 8 && !o.pocketed).length;
                  if (b.num === 8 && othersLeft > 0) {
                    eightEarly = true;
                  }
                  sunkCount += 1;
                  setSunk(sunkCount);
                  shotSunk = true;
                  arcadeAudio.playPocket();
                }
                break;
              }
            }
            if (b.pocketed) continue;

            if (b.x - R < RAIL) {
              b.x = RAIL + R;
              b.vx = Math.abs(b.vx) * 0.85;
              arcadeAudio.playBounce(0.3);
            } else if (b.x + R > W - RAIL) {
              b.x = W - RAIL - R;
              b.vx = -Math.abs(b.vx) * 0.85;
              arcadeAudio.playBounce(0.3);
            }
            if (b.y - R < RAIL) {
              b.y = RAIL + R;
              b.vy = Math.abs(b.vy) * 0.85;
              arcadeAudio.playBounce(0.3);
            } else if (b.y + R > H - RAIL) {
              b.y = H - RAIL - R;
              b.vy = -Math.abs(b.vy) * 0.85;
              arcadeAudio.playBounce(0.3);
            }
          }

          for (let i = 0; i < balls.length; i++) {
            const a = balls[i];
            if (a.pocketed) continue;
            for (let j = i + 1; j < balls.length; j++) {
              const b = balls[j];
              if (b.pocketed) continue;
              const rx = b.x - a.x;
              const ry = b.y - a.y;
              const d = Math.hypot(rx, ry);
              if (d > 0 && d < R * 2) {
                const nx = rx / d;
                const ny = ry / d;
                const ov = (R * 2 - d) / 2;
                a.x -= nx * ov;
                a.y -= ny * ov;
                b.x += nx * ov;
                b.y += ny * ov;
                const dvx = b.vx - a.vx;
                const dvy = b.vy - a.vy;
                const vn = dvx * nx + dvy * ny;
                if (vn < 0) {
                  const imp = -0.94 * vn;
                  a.vx -= imp * nx;
                  a.vy -= imp * ny;
                  b.vx += imp * nx;
                  b.vy += imp * ny;
                  if (Math.abs(vn) > 55) arcadeAudio.playBounce(Math.min(1.2, Math.abs(vn) / 280));
                }
              }
            }
          }
        }

        const stillMoving = balls.some((b) => !b.pocketed && Math.hypot(b.vx, b.vy) > 9);
        if (!stillMoving) {
          for (const b of balls) {
            b.vx = 0;
            b.vy = 0;
          }
          moving = false;
          if (scratched) {
            cue.pocketed = false;
            cue.x = W / 2;
            cue.y = H - 115;
          }
          if (!shotSunk || scratched) {
            shots -= 1;
            setShotsLeft(shots);
          }
          const eightBall = balls.find((b) => b.num === 8)!;
          if (eightEarly) {
            finish(false, '8-Ball Foul!', 'Sink all colored balls before the black 8-ball.');
          } else if (eightBall.pocketed) {
            finish(true, '8-Ball Cleared!', 'Clean table run — you win the rack!');
          } else if (shots <= 0) {
            finish(sunkCount >= 5, 'Out of Shots', `You sunk ${sunkCount} of 8 balls.`);
          }
        }
      }

      // Draw dark mahogany + neon-rimmed rail
      const railGrad = ctx.createLinearGradient(0, 0, W, H);
      railGrad.addColorStop(0, '#3C1466');
      railGrad.addColorStop(0.5, '#1D0936');
      railGrad.addColorStop(1, '#320E59');
      ctx.fillStyle = railGrad;
      ctx.fillRect(0, 0, W, H);

      // Rich royal-blue/indigo tournament felt (matches card_pool blue-purple backdrop!)
      const felt = ctx.createRadialGradient(W / 2, H / 2, 20, W / 2, H / 2, H * 0.6);
      felt.addColorStop(0, '#1C4B8F');
      felt.addColorStop(0.65, '#0F2E61');
      felt.addColorStop(1, '#091A3A');
      ctx.fillStyle = felt;
      ctx.beginPath();
      ctx.roundRect(RAIL, RAIL, W - RAIL * 2, H - RAIL * 2, 12);
      ctx.fill();
      ctx.strokeStyle = 'rgba(195, 110, 255, 0.45)';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Baulk line & center spot
      ctx.strokeStyle = 'rgba(255,255,255,0.14)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(RAIL + 4, H - 115);
      ctx.lineTo(W - RAIL - 4, H - 115);
      ctx.stroke();

      // Pockets
      for (const pk of pockets) {
        ctx.fillStyle = '#05020A';
        ctx.beginPath();
        ctx.arc(pk.x, pk.y, POCKET_R, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(220, 120, 255, 0.35)';
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }

      // Aim guide + wooden cue stick while dragging
      if (dragging && !moving && !cue.pocketed) {
        const vx = cue.x - dragPt.x;
        const vy = cue.y - dragPt.y;
        const dist = Math.hypot(vx, vy);
        if (dist > 10) {
          const pull = Math.min(95, dist);
          const ang = Math.atan2(vy, vx);
          ctx.setLineDash([5, 6]);
          ctx.strokeStyle = 'rgba(255,255,255,0.68)';
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.moveTo(cue.x, cue.y);
          ctx.lineTo(cue.x + Math.cos(ang) * 185, cue.y + Math.sin(ang) * 185);
          ctx.stroke();
          ctx.setLineDash([]);

          // Wooden cue stick drawn behind cue ball
          const gap = R + 6 + pull * 0.45;
          const stickLen = 135;
          const x1 = cue.x - Math.cos(ang) * gap;
          const y1 = cue.y - Math.sin(ang) * gap;
          const x2 = cue.x - Math.cos(ang) * (gap + stickLen);
          const y2 = cue.y - Math.sin(ang) * (gap + stickLen);
          const cg = ctx.createLinearGradient(x1, y1, x2, y2);
          cg.addColorStop(0, '#F5D8A8');
          cg.addColorStop(0.55, '#B66B2F');
          cg.addColorStop(1, '#4A1F0B');
          ctx.strokeStyle = cg;
          ctx.lineWidth = 5.5;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(x1, y1);
          ctx.lineTo(x2, y2);
          ctx.stroke();
        }
      }

      // Balls
      for (const b of balls) {
        if (b.pocketed) continue;
        ctx.save();
        ctx.shadowColor = 'rgba(0,0,0,0.45)';
        ctx.shadowBlur = 5;
        ctx.shadowOffsetY = 2;
        const bg = ctx.createRadialGradient(b.x - 3.5, b.y - 3.5, 1.5, b.x, b.y, R);
        if (b.num === 0) {
          bg.addColorStop(0, '#FFFFFF');
          bg.addColorStop(1, '#CBD5E1');
        } else {
          bg.addColorStop(0, b.num === 8 ? '#474252' : '#FFFFFF');
          bg.addColorStop(0.28, b.color);
          bg.addColorStop(1, '#080410');
        }
        ctx.fillStyle = bg;
        ctx.beginPath();
        ctx.arc(b.x, b.y, R, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;

        if (b.num > 0) {
          ctx.fillStyle = '#FFFFFF';
          ctx.beginPath();
          ctx.arc(b.x, b.y, 4.9, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#09090B';
          ctx.font = '800 7.5px Outfit, sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(String(b.num), b.x, b.y + 0.5);
        }
        ctx.restore();
      }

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
      title="8 Ball Pool"
      statText={`Sunk: ${sunk}/8  ·  Shots Left: ${shotsLeft}`}
      soundEnabled={soundEnabled}
      onToggleSound={onToggleSound}
      onBack={onBack}
      onRestart={restart}
      result={result}
      footerHint="Drag backward from the table to pull cue stick · Sink 8-ball last"
    >
      <div className="relative w-full max-w-[310px] aspect-[310/480] max-h-full rounded-[24px] overflow-hidden game-card-frame touch-none">
        <canvas ref={canvasRef} className="w-full h-full block touch-none cursor-grab active:cursor-grabbing" />
      </div>
    </GameShell>
  );
}
