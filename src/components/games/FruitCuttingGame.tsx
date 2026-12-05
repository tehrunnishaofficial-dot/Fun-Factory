import { useEffect, useRef, useState, useCallback } from 'react';
import { GameShell, GameResult } from './GameShell';
import { arcadeAudio } from '../../utils/audio';

interface Props {
  soundEnabled: boolean;
  onToggleSound: () => void;
  onBack: () => void;
  onComplete: (won: boolean, score: number, coins: number) => void;
}

interface FruitObj {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  rot: number;
  vrot: number;
  kind: 'watermelon' | 'orange' | 'lime' | 'berry' | 'mango' | 'bomb';
  sliced: boolean;
}

interface HalfObj {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  rot: number;
  vrot: number;
  color: string;
  rind: string;
  side: -1 | 1;
  alpha: number;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  color: string;
  life: number;
}

interface FloatingText {
  x: number;
  y: number;
  text: string;
  color: string;
  life: number;
}

const FRUIT_COLORS: Record<Exclude<FruitObj['kind'], 'bomb'>, { rind: string; flesh: string }> = {
  watermelon: { rind: '#1DB954', flesh: '#FF3355' },
  orange: { rind: '#FF7A00', flesh: '#FFB833' },
  lime: { rind: '#22C55E', flesh: '#BEF264' },
  berry: { rind: '#9333EA', flesh: '#F472B6' },
  mango: { rind: '#F59E0B', flesh: '#FDE047' },
};

export function FruitCuttingGame({ soundEnabled, onToggleSound, onBack, onComplete }: Props) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [result, setResult] = useState<GameResult | null>(null);
  const [runId, setRunId] = useState(0);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  const handleRestart = useCallback(() => {
    setScore(0);
    setLives(3);
    setResult(null);
    setRunId((n) => n + 1);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = 340;
    const H = 500;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    ctx.scale(dpr, dpr);

    const fruits: FruitObj[] = [];
    const halves: HalfObj[] = [];
    const particles: Particle[] = [];
    const floats: FloatingText[] = [];
    const trail: { x: number; y: number; life: number }[] = [];

    let curScore = 0;
    let curLives = 3;
    let spawnTimer = 0.45;
    let elapsed = 0;
    let over = false;
    let slicing = false;
    let lastPt: { x: number; y: number } | null = null;
    let comboCount = 0;
    let comboTimer = 0;
    let shake = 0;

    const finishGame = (hitBomb: boolean) => {
      if (over) return;
      over = true;
      const won = curScore >= 120;
      const coins = Math.max(10, Math.min(120, Math.round(curScore * 0.45)));
      if (won) arcadeAudio.playWin();
      else arcadeAudio.playLose();
      onCompleteRef.current(won, curScore, coins);
      setResult({
        title: hitBomb ? 'Boom!' : won ? 'Blade Master!' : 'Game Over',
        subtitle: hitBomb ? 'Watch out for neon plasma bombs.' : `You sliced ${Math.floor(curScore / 10)} juicy fruits!`,
        scoreLabel: 'Score',
        scoreValue: curScore,
        coinsEarned: coins,
        won,
      });
    };

    const spawnWave = () => {
      const count = 1 + (Math.random() < Math.min(0.65, 0.25 + elapsed * 0.015) ? 1 : 0) + (elapsed > 14 && Math.random() < 0.35 ? 1 : 0);
      const kinds: Exclude<FruitObj['kind'], 'bomb'>[] = ['watermelon', 'orange', 'lime', 'berry', 'mango'];
      for (let i = 0; i < count; i++) {
        const isBomb = elapsed > 4 && Math.random() < 0.16;
        const x = 52 + Math.random() * (W - 104);
        const vx = (W / 2 - x) * (0.35 + Math.random() * 0.55) + (Math.random() - 0.5) * 90;
        const vy = -(545 + Math.random() * 145);
        fruits.push({
          x,
          y: H + 34 + i * 18,
          vx,
          vy,
          r: isBomb ? 24 : 26 + Math.random() * 7,
          rot: Math.random() * Math.PI * 2,
          vrot: (Math.random() - 0.5) * 4.2,
          kind: isBomb ? 'bomb' : kinds[Math.floor(Math.random() * kinds.length)],
          sliced: false,
        });
      }
    };

    const toLocal = (clientX: number, clientY: number) => {
      const rect = canvas.getBoundingClientRect();
      return {
        x: ((clientX - rect.left) / rect.width) * W,
        y: ((clientY - rect.top) / rect.height) * H,
      };
    };

    const checkSlice = (p1: { x: number; y: number }, p2: { x: number; y: number }) => {
      if (over) return;
      for (const f of fruits) {
        if (f.sliced) continue;
        // Distance from fruit center to line segment p1-p2
        const dx = p2.x - p1.x;
        const dy = p2.y - p1.y;
        const lenSq = dx * dx + dy * dy;
        let t = 0;
        if (lenSq > 0.01) {
          t = Math.max(0, Math.min(1, ((f.x - p1.x) * dx + (f.y - p1.y) * dy) / lenSq));
        }
        const cx = p1.x + t * dx;
        const cy = p1.y + t * dy;
        const dist = Math.hypot(f.x - cx, f.y - cy);
        if (dist <= f.r + 9) {
          f.sliced = true;
          if (f.kind === 'bomb') {
            shake = 14;
            for (let k = 0; k < 24; k++) {
              const a = (Math.PI * 2 * k) / 24;
              const sp = 110 + Math.random() * 180;
              particles.push({
                x: f.x,
                y: f.y,
                vx: Math.cos(a) * sp,
                vy: Math.sin(a) * sp,
                r: 3 + Math.random() * 4,
                color: k % 2 === 0 ? '#FF3864' : '#FFD166',
                life: 0.55,
              });
            }
            finishGame(true);
            return;
          }
          const palette = FRUIT_COLORS[f.kind];
          arcadeAudio.playSlice();
          comboCount += 1;
          comboTimer = 0.28;
          const pts = comboCount >= 3 ? 20 : 10;
          curScore += pts;
          setScore(curScore);
          shake = 4;

          floats.push({
            x: f.x,
            y: f.y - 10,
            text: comboCount >= 3 ? `${comboCount}x +${pts}` : '+10',
            color: comboCount >= 3 ? '#FFD85A' : '#FFFFFF',
            life: 0.65,
          });

          const ang = Math.atan2(dy, dx);
          halves.push(
            {
              x: f.x,
              y: f.y,
              vx: f.vx - Math.sin(ang) * 75,
              vy: f.vy - 40,
              r: f.r,
              rot: ang,
              vrot: -3.2,
              color: palette.flesh,
              rind: palette.rind,
              side: -1,
              alpha: 1,
            },
            {
              x: f.x,
              y: f.y,
              vx: f.vx + Math.sin(ang) * 75,
              vy: f.vy - 20,
              r: f.r,
              rot: ang,
              vrot: 3.2,
              color: palette.flesh,
              rind: palette.rind,
              side: 1,
              alpha: 1,
            }
          );

          for (let k = 0; k < 12; k++) {
            const a = Math.random() * Math.PI * 2;
            const sp = 60 + Math.random() * 170;
            particles.push({
              x: f.x,
              y: f.y,
              vx: Math.cos(a) * sp,
              vy: Math.sin(a) * sp,
              r: 2.5 + Math.random() * 3.5,
              color: k % 3 === 0 ? '#FFFFFF' : palette.flesh,
              life: 0.45 + Math.random() * 0.2,
            });
          }
        }
      }
    };

    const onDown = (e: PointerEvent) => {
      canvas.setPointerCapture(e.pointerId);
      slicing = true;
      const p = toLocal(e.clientX, e.clientY);
      lastPt = p;
      trail.push({ ...p, life: 0.18 });
      checkSlice(p, p);
    };

    const onMove = (e: PointerEvent) => {
      if (!slicing) return;
      const p = toLocal(e.clientX, e.clientY);
      trail.push({ ...p, life: 0.18 });
      if (lastPt) checkSlice(lastPt, p);
      lastPt = p;
    };

    const onUp = () => {
      slicing = false;
      lastPt = null;
    };

    canvas.addEventListener('pointerdown', onDown);
    canvas.addEventListener('pointermove', onMove);
    canvas.addEventListener('pointerup', onUp);
    canvas.addEventListener('pointercancel', onUp);

    let raf = 0;
    let prev = performance.now();

    const frame = (now: number) => {
      const dt = Math.min((now - prev) / 1000, 0.05);
      prev = now;
      if (!over) {
        elapsed += dt;
        spawnTimer -= dt;
        if (spawnTimer <= 0) {
          spawnWave();
          spawnTimer = Math.max(0.68, 1.35 - elapsed * 0.014);
        }
      }
      if (comboTimer > 0) {
        comboTimer -= dt;
        if (comboTimer <= 0) comboCount = 0;
      }
      shake = Math.max(0, shake - dt * 36);

      // Update fruits
      const g = 690;
      for (let i = fruits.length - 1; i >= 0; i--) {
        const f = fruits[i];
        f.x += f.vx * dt;
        f.y += f.vy * dt;
        f.vy += g * dt;
        f.rot += f.vrot * dt;
        if (f.sliced) {
          fruits.splice(i, 1);
          continue;
        }
        if (f.y > H + 60 && f.vy > 0) {
          if (f.kind !== 'bomb' && !over) {
            curLives -= 1;
            setLives(curLives);
            arcadeAudio.playBounce(0.6);
            if (curLives <= 0) finishGame(false);
          }
          fruits.splice(i, 1);
        }
      }

      for (let i = halves.length - 1; i >= 0; i--) {
        const h = halves[i];
        h.x += h.vx * dt;
        h.y += h.vy * dt;
        h.vy += g * dt;
        h.rot += h.vrot * dt;
        h.alpha -= dt * 0.9;
        if (h.alpha <= 0 || h.y > H + 70) halves.splice(i, 1);
      }

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += 420 * dt;
        p.life -= dt;
        if (p.life <= 0) particles.splice(i, 1);
      }

      for (let i = floats.length - 1; i >= 0; i--) {
        const fl = floats[i];
        fl.y -= 48 * dt;
        fl.life -= dt;
        if (fl.life <= 0) floats.splice(i, 1);
      }

      for (let i = trail.length - 1; i >= 0; i--) {
        trail[i].life -= dt;
        if (trail[i].life <= 0) trail.splice(i, 1);
      }

      // Render
      ctx.save();
      if (shake > 0.2) {
        ctx.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake);
      }

      const bg = ctx.createRadialGradient(W / 2, H * 0.42, 30, W / 2, H / 2, H * 0.72);
      bg.addColorStop(0, '#2C0A54');
      bg.addColorStop(0.58, '#140428');
      bg.addColorStop(1, '#090212');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);

      // Draw particles
      for (const p of particles) {
        ctx.globalAlpha = Math.max(0, p.life * 1.8);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // Draw halves
      for (const h of halves) {
        ctx.save();
        ctx.globalAlpha = Math.max(0, h.alpha);
        ctx.translate(h.x, h.y);
        ctx.rotate(h.rot);
        ctx.beginPath();
        ctx.arc(0, 0, h.r, h.side === -1 ? Math.PI : 0, h.side === -1 ? Math.PI * 2 : Math.PI);
        ctx.closePath();
        ctx.fillStyle = h.rind;
        ctx.fill();
        ctx.beginPath();
        ctx.arc(0, 0, h.r * 0.82, h.side === -1 ? Math.PI : 0, h.side === -1 ? Math.PI * 2 : Math.PI);
        ctx.closePath();
        ctx.fillStyle = h.color;
        ctx.fill();
        ctx.restore();
      }

      // Draw whole fruits & bombs
      for (const f of fruits) {
        ctx.save();
        ctx.translate(f.x, f.y);
        ctx.rotate(f.rot);
        if (f.kind === 'bomb') {
          ctx.shadowColor = '#FF2A5F';
          ctx.shadowBlur = 16;
          const bgGrad = ctx.createRadialGradient(-6, -6, 3, 0, 0, f.r);
          bgGrad.addColorStop(0, '#4B4458');
          bgGrad.addColorStop(1, '#120D1A');
          ctx.fillStyle = bgGrad;
          ctx.beginPath();
          ctx.arc(0, 0, f.r, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#FF3864';
          ctx.lineWidth = 2.5;
          ctx.stroke();
          // Fuse spark
          ctx.fillStyle = '#FFD85A';
          ctx.beginPath();
          ctx.arc(0, -f.r - 4, 4.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#FF3864';
          ctx.font = 'bold 16px Outfit, sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('✕', 0, 1);
        } else {
          const pal = FRUIT_COLORS[f.kind];
          ctx.shadowColor = pal.rind;
          ctx.shadowBlur = 12;
          ctx.fillStyle = pal.rind;
          ctx.beginPath();
          ctx.arc(0, 0, f.r, 0, Math.PI * 2);
          ctx.fill();

          ctx.shadowBlur = 0;
          ctx.fillStyle = pal.flesh;
          ctx.beginPath();
          ctx.arc(0, 0, f.r * 0.8, 0, Math.PI * 2);
          ctx.fill();

          // Glossy highlight
          ctx.fillStyle = 'rgba(255,255,255,0.42)';
          ctx.beginPath();
          ctx.ellipse(-f.r * 0.3, -f.r * 0.32, f.r * 0.28, f.r * 0.14, -0.6, 0, Math.PI * 2);
          ctx.fill();

          // Seeds on watermelon
          if (f.kind === 'watermelon') {
            ctx.fillStyle = '#1E0E18';
            for (let s = 0; s < 5; s++) {
              const sa = (Math.PI * 2 * s) / 5;
              ctx.beginPath();
              ctx.arc(Math.cos(sa) * f.r * 0.42, Math.sin(sa) * f.r * 0.42, 2.2, 0, Math.PI * 2);
              ctx.fill();
            }
          }
        }
        ctx.restore();
      }

      // Draw glowing neon pink blade trail
      if (trail.length >= 2) {
        ctx.save();
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        for (let i = 1; i < trail.length; i++) {
          const t0 = trail[i - 1];
          const t1 = trail[i];
          const ratio = t1.life / 0.18;
          ctx.strokeStyle = `rgba(240, 0, 255, ${ratio * 0.85})`;
          ctx.lineWidth = Math.max(2, ratio * 12);
          ctx.beginPath();
          ctx.moveTo(t0.x, t0.y);
          ctx.lineTo(t1.x, t1.y);
          ctx.stroke();

          ctx.strokeStyle = `rgba(255, 255, 255, ${ratio})`;
          ctx.lineWidth = Math.max(1, ratio * 4.5);
          ctx.beginPath();
          ctx.moveTo(t0.x, t0.y);
          ctx.lineTo(t1.x, t1.y);
          ctx.stroke();
        }
        ctx.restore();
      }

      // Floating score text
      for (const fl of floats) {
        ctx.save();
        ctx.globalAlpha = Math.max(0, fl.life * 1.5);
        ctx.fillStyle = fl.color;
        ctx.font = '800 18px Outfit, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(fl.text, fl.x, fl.y);
        ctx.restore();
      }

      ctx.restore();
      raf = requestAnimationFrame(frame);
    };

    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      canvas.removeEventListener('pointerdown', onDown);
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerup', onUp);
      canvas.removeEventListener('pointercancel', onUp);
    };
  }, [runId]);

  return (
    <GameShell
      title="Fruit Cutting"
      statText={`Score: ${score}  ·  Lives: ${'♥'.repeat(Math.max(0, lives))}${'♡'.repeat(Math.max(0, 3 - lives))}`}
      soundEnabled={soundEnabled}
      onToggleSound={onToggleSound}
      onBack={onBack}
      onRestart={handleRestart}
      result={result}
      footerHint="Swipe across the arena to slice flying fruit · Avoid red bombs"
    >
      <div className="relative w-full max-w-[340px] aspect-[340/500] max-h-full rounded-[24px] overflow-hidden game-card-frame touch-none">
        <canvas ref={canvasRef} className="w-full h-full block touch-none cursor-crosshair" />
      </div>
    </GameShell>
  );
}
