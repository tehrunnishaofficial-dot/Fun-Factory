import { useState, useCallback, useEffect } from 'react';
import { motion } from 'motion/react';
import { GameShell, GameResult } from './GameShell';
import { arcadeAudio } from '../../utils/audio';

interface Props {
  soundEnabled: boolean;
  onToggleSound: () => void;
  onBack: () => void;
  onComplete: (won: boolean, score: number, coins: number) => void;
}

const SIZE = 7;
const TARGET_SCORE = 600;
const MAX_MOVES = 18;

const CANDIES = [
  { id: 0, bg: 'from-[#FF4AE0] via-[#D900FF] to-[#8A00B8]', stripe: true, label: 'Pink Swirl' },
  { id: 1, bg: 'from-[#FF6B6B] via-[#EF233C] to-[#9B0D22]', stripe: false, label: 'Ruby Drop' },
  { id: 2, bg: 'from-[#6BFF95] via-[#16C64F] to-[#087A2E]', stripe: false, label: 'Lime Gem' },
  { id: 3, bg: 'from-[#FFE85C] via-[#F5B700] to-[#B87600]', stripe: false, label: 'Lemon Star' },
  { id: 4, bg: 'from-[#5CD4FF] via-[#0096FF] to-[#004EB8]', stripe: true, label: 'Aqua Mint' },
];

function findMatches(grid: number[]): Set<number> {
  const matched = new Set<number>();
  // Horizontal
  for (let r = 0; r < SIZE; r++) {
    let run = 1;
    for (let c = 1; c < SIZE; c++) {
      if (grid[r * SIZE + c] >= 0 && grid[r * SIZE + c] === grid[r * SIZE + c - 1]) {
        run++;
      } else {
        if (run >= 3) for (let k = c - run; k < c; k++) matched.add(r * SIZE + k);
        run = 1;
      }
    }
    if (run >= 3) for (let k = SIZE - run; k < SIZE; k++) matched.add(r * SIZE + k);
  }
  // Vertical
  for (let c = 0; c < SIZE; c++) {
    let run = 1;
    for (let r = 1; r < SIZE; r++) {
      if (grid[r * SIZE + c] >= 0 && grid[r * SIZE + c] === grid[(r - 1) * SIZE + c]) {
        run++;
      } else {
        if (run >= 3) for (let k = r - run; k < r; k++) matched.add(k * SIZE + c);
        run = 1;
      }
    }
    if (run >= 3) for (let k = SIZE - run; k < SIZE; k++) matched.add(k * SIZE + c);
  }
  return matched;
}

function createBoard(): number[] {
  const g = Array.from({ length: SIZE * SIZE }, () => Math.floor(Math.random() * CANDIES.length));
  // Clear initial accidental matches
  for (let r = 0; r < SIZE; r++) {
    for (let c = 0; c < SIZE; c++) {
      const idx = r * SIZE + c;
      while (
        (c >= 2 && g[idx] === g[idx - 1] && g[idx] === g[idx - 2]) ||
        (r >= 2 && g[idx] === g[idx - SIZE] && g[idx] === g[idx - SIZE * 2])
      ) {
        g[idx] = (g[idx] + 1) % CANDIES.length;
      }
    }
  }
  return g;
}

function dropAndRefill(grid: number[], matched: Set<number>): number[] {
  const next = [...grid];
  matched.forEach((i) => {
    next[i] = -1;
  });
  for (let c = 0; c < SIZE; c++) {
    let write = SIZE - 1;
    for (let r = SIZE - 1; r >= 0; r--) {
      const v = next[r * SIZE + c];
      if (v >= 0) {
        next[write * SIZE + c] = v;
        write--;
      }
    }
    while (write >= 0) {
      next[write * SIZE + c] = Math.floor(Math.random() * CANDIES.length);
      write--;
    }
  }
  return next;
}

function findValidSwap(grid: number[]): [number, number] | null {
  for (let r = 0; r < SIZE; r++) {
    for (let c = 0; c < SIZE; c++) {
      const i = r * SIZE + c;
      const nbrs = [];
      if (c + 1 < SIZE) nbrs.push(i + 1);
      if (r + 1 < SIZE) nbrs.push(i + SIZE);
      for (const j of nbrs) {
        const tmp = [...grid];
        [tmp[i], tmp[j]] = [tmp[j], tmp[i]];
        if (findMatches(tmp).size > 0) return [i, j];
      }
    }
  }
  return null;
}

export function CandyCrushGame({ soundEnabled, onToggleSound, onBack, onComplete }: Props) {
  const [grid, setGrid] = useState<number[]>(() => createBoard());
  const [selected, setSelected] = useState<number | null>(null);
  const [flashing, setFlashing] = useState<Set<number>>(new Set());
  const [hintPair, setHintPair] = useState<number[]>([]);
  const [score, setScore] = useState(0);
  const [moves, setMoves] = useState(MAX_MOVES);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<GameResult | null>(null);

  const reset = useCallback(() => {
    setGrid(createBoard());
    setSelected(null);
    setFlashing(new Set());
    setHintPair([]);
    setScore(0);
    setMoves(MAX_MOVES);
    setBusy(false);
    setResult(null);
  }, []);

  const checkEnd = useCallback(
    (sc: number, mv: number) => {
      if (sc >= TARGET_SCORE) {
        const coins = 65 + mv * 3;
        arcadeAudio.playWin();
        onComplete(true, sc, coins);
        setResult({
          title: 'Sweet Victory!',
          subtitle: `Target reached with ${mv} moves left!`,
          scoreLabel: 'Score',
          scoreValue: sc,
          coinsEarned: coins,
          won: true,
        });
      } else if (mv <= 0) {
        const coins = Math.max(10, Math.round(sc / 22));
        arcadeAudio.playLose();
        onComplete(false, sc, coins);
        setResult({
          title: 'Out of Moves',
          subtitle: `Score ${TARGET_SCORE} to unlock the full bonus!`,
          scoreLabel: 'Score',
          scoreValue: sc,
          coinsEarned: coins,
          won: false,
        });
      }
    },
    [onComplete]
  );

  useEffect(() => {
    if (!busy && !result && !findValidSwap(grid)) {
      setGrid(createBoard());
    }
  }, [busy, grid, result]);

  const resolveCascade = useCallback(
    (startGrid: number[], startScore: number, remainingMoves: number) => {
      let curGrid = startGrid;
      let curScore = startScore;
      let chain = 0;

      const step = () => {
        const matched = findMatches(curGrid);
        if (matched.size === 0) {
          setFlashing(new Set());
          setBusy(false);
          checkEnd(curScore, remainingMoves);
          return;
        }
        chain += 1;
        arcadeAudio.playPop(chain);
        const gained = matched.size * 20 * chain;
        curScore += gained;
        setScore(curScore);
        setFlashing(matched);

        window.setTimeout(() => {
          curGrid = dropAndRefill(curGrid, matched);
          setGrid(curGrid);
          setFlashing(new Set());
          window.setTimeout(step, 170);
        }, 190);
      };

      step();
    },
    [checkEnd]
  );

  const handleCellTap = (idx: number) => {
    if (busy || result) return;
    setHintPair([]);
    if (selected === null) {
      arcadeAudio.playTap();
      setSelected(idx);
      return;
    }
    if (selected === idx) {
      setSelected(null);
      return;
    }
    const r1 = Math.floor(selected / SIZE);
    const c1 = selected % SIZE;
    const r2 = Math.floor(idx / SIZE);
    const c2 = idx % SIZE;
    if (Math.abs(r1 - r2) + Math.abs(c1 - c2) !== 1) {
      arcadeAudio.playTap();
      setSelected(idx);
      return;
    }

    const swapped = [...grid];
    [swapped[selected], swapped[idx]] = [swapped[idx], swapped[selected]];
    const m = findMatches(swapped);
    if (m.size === 0) {
      arcadeAudio.playBounce(0.5);
      setSelected(null);
      return;
    }

    const nextMoves = moves - 1;
    setMoves(nextMoves);
    setSelected(null);
    setBusy(true);
    setGrid(swapped);
    resolveCascade(swapped, score, nextMoves);
  };

  const progressPct = Math.min(100, Math.round((score / TARGET_SCORE) * 100));

  return (
    <GameShell
      title="Candy Crush"
      statText={`Score: ${score}/${TARGET_SCORE}  ·  Moves: ${moves}`}
      soundEnabled={soundEnabled}
      onToggleSound={onToggleSound}
      onBack={onBack}
      onRestart={reset}
      result={result}
      footerHint="Tap two adjacent candies to swap and match 3 or more"
    >
      <div className="w-full max-w-[344px] flex flex-col items-center gap-3">
        {/* Progress bar & Hint button */}
        <div className="w-full flex items-center gap-2.5">
          <div className="flex-1 h-3 rounded-full bg-[#1C0636] border border-[#B000FF]/35 overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-300"
              style={{
                width: `${progressPct}%`,
                background: 'linear-gradient(90deg, #F000FF 0%, #B000FF 60%, #FFD85A 100%)',
              }}
            />
          </div>
          <button
            type="button"
            onClick={() => {
              arcadeAudio.playTap();
              const pair = findValidSwap(grid);
              if (pair) setHintPair(pair);
            }}
            className="px-3 py-1 rounded-full bg-[#250846] border border-[#C652FF]/55 text-[11px] font-semibold text-[#F1DFFF] active:scale-95 transition-transform whitespace-nowrap"
          >
            Hint
          </button>
        </div>

        {/* 7×7 glossy candy grid */}
        <div className="w-full aspect-square p-2 rounded-[22px] game-card-frame grid grid-cols-7 gap-1.5">
          {grid.map((val, idx) => {
            const c = CANDIES[val] ?? CANDIES[0];
            const isSel = selected === idx;
            const isFlash = flashing.has(idx);
            const isHint = hintPair.includes(idx);
            return (
              <motion.button
                key={idx}
                type="button"
                whileTap={{ scale: 0.88 }}
                animate={{
                  scale: isFlash ? 0.25 : isSel ? 1.12 : isHint ? [1, 1.12, 1] : 1,
                  opacity: isFlash ? 0.2 : 1,
                }}
                transition={{ duration: 0.16 }}
                onClick={() => handleCellTap(idx)}
                aria-label={`${c.label} row ${Math.floor(idx / SIZE) + 1} col ${(idx % SIZE) + 1}`}
                className={`relative rounded-xl flex items-center justify-center p-1 transition-colors ${
                  isSel
                    ? 'bg-[#B000FF]/40 ring-2 ring-white'
                    : isHint
                    ? 'bg-[#FFD85A]/25 ring-1 ring-[#FFD85A]'
                    : 'bg-[#120324]/80'
                }`}
              >
                <div
                  className={`relative w-full h-full rounded-full bg-gradient-to-br ${c.bg} shadow-[inset_0_-3px_5px_rgba(0,0,0,0.42),0_2px_6px_rgba(0,0,0,0.5)] overflow-hidden`}
                >
                  {c.stripe && (
                    <div
                      className="absolute inset-0 opacity-35"
                      style={{
                        background:
                          'repeating-linear-gradient(45deg, transparent 0 4px, rgba(255,255,255,0.85) 4px 7px)',
                      }}
                    />
                  )}
                  <div className="absolute top-[16%] left-[20%] w-[36%] h-[22%] rounded-full bg-white/65 -rotate-25" />
                </div>
              </motion.button>
            );
          })}
        </div>
      </div>
    </GameShell>
  );
}
