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

// Fast 11x11 Quick Ludo board (40-tile outer perimeter + 4-tile home lane + center finish)
// progress: -1 = in yard, 0..39 = outer track offset from player's start, 40..43 = home lane, 44 = HOME!
const PERIMETER: [number, number][] = [
  // Left arm top moving right (row 4, col 0..3)
  [4, 0], [4, 1], [4, 2], [4, 3],
  // Top arm left moving up (row 3..0, col 4)
  [3, 4], [2, 4], [1, 4], [0, 4],
  // Top center
  [0, 5], [0, 6],
  // Top arm right moving down (row 1..4, col 6)
  [1, 6], [2, 6], [3, 6], [4, 6],
  // Right arm top moving right (row 4, col 7..10)
  [4, 7], [4, 8], [4, 9], [4, 10],
  // Right center
  [5, 10], [6, 10],
  // Right arm bottom moving left (row 6, col 9..6)
  [6, 9], [6, 8], [6, 7], [6, 6],
  // Bottom arm right moving down (row 7..10, col 6)
  [7, 6], [8, 6], [9, 6], [10, 6],
  // Bottom center
  [10, 5], [10, 4],
  // Bottom arm left moving up (row 9..6, col 4)
  [9, 4], [8, 4], [7, 4], [6, 4],
  // Left arm bottom moving left (row 6, col 3..0)
  [6, 3], [6, 2], [6, 1], [6, 0],
  // Left center
  [5, 0], [4, 0], // note: deduplicate below!
];

// Clean 36-step loop on 11x11 cross:
const LOOP: [number, number][] = [
  [6, 0], [6, 1], [6, 2], [6, 3], [6, 4],
  [7, 4], [8, 4], [9, 4], [10, 4],
  [10, 5], [10, 6],
  [9, 6], [8, 6], [7, 6], [6, 6],
  [6, 7], [6, 8], [6, 9], [6, 10],
  [5, 10], [4, 10],
  [4, 9], [4, 8], [4, 7], [4, 6],
  [3, 6], [2, 6], [1, 6], [0, 6],
  [0, 5], [0, 4],
  [1, 4], [2, 4], [3, 4], [4, 4],
  [4, 3], [4, 2], [4, 1], [4, 0],
  [5, 0],
]; // length 40!
void PERIMETER;

const RED_START = 35; // [4, 3] wait let's put Red at top-left [4, 1] -> idx 37
const RED_OFFSET = 37; // [4,1] goes left->down? Wait LOOP goes clockwise or counter-clockwise:
// Reverse LOOP so it travels CLOCKWISE cleanly!
const CW_LOOP: [number, number][] = [
  [4, 0], [4, 1], [4, 2], [4, 3], [4, 4],
  [3, 4], [2, 4], [1, 4], [0, 4],
  [0, 5], [0, 6],
  [1, 6], [2, 6], [3, 6], [4, 6],
  [4, 7], [4, 8], [4, 9], [4, 10],
  [5, 10], [6, 10],
  [6, 9], [6, 8], [6, 7], [6, 6],
  [7, 6], [8, 6], [9, 6], [10, 6],
  [10, 5], [10, 4],
  [9, 4], [8, 4], [7, 4], [6, 4],
  [6, 3], [6, 2], [6, 1], [6, 0],
  [5, 0],
]; // 40 unique tiles clockwise!
void LOOP;
void RED_START;
void RED_OFFSET;

const START_IDX = { red: 1, blue: 21 }; // red starts [4,1], blue starts [6,9] (opposite corner!)
const SAFE_GLOBAL = new Set([1, 11, 21, 31, 6, 16, 26, 36]);
const HOME_LANE: Record<'red' | 'blue', [number, number][]> = {
  red: [[5, 1], [5, 2], [5, 3], [5, 4]],
  blue: [[5, 9], [5, 8], [5, 7], [5, 6]],
};
const FINISH_PROGRESS = 43; // 0..38 on CW_LOOP (39 steps), 39..42 home lane, 43 = home!

const YARD_SLOTS: Record<'red' | 'blue', [number, number][]> = {
  red: [[1.15, 1.15], [2.45, 2.45]],
  blue: [[8.15, 8.15], [9.45, 9.45]],
};

function tokenCoord(color: 'red' | 'blue', idx: number, prog: number): [number, number] {
  if (prog < 0) return YARD_SLOTS[color][idx];
  if (prog === FINISH_PROGRESS) return color === 'red' ? [5, 4.7] : [5, 5.3];
  if (prog >= 39) return HOME_LANE[color][prog - 39];
  const g = (START_IDX[color] + prog) % CW_LOOP.length;
  return CW_LOOP[g];
}

function DiceFace({ value, rolling }: { value: number; rolling: boolean }) {
  const pips: Record<number, number[]> = {
    1: [4],
    2: [0, 8],
    3: [0, 4, 8],
    4: [0, 2, 6, 8],
    5: [0, 2, 4, 6, 8],
    6: [0, 2, 3, 5, 6, 8],
  };
  const active = pips[value] ?? pips[1];
  return (
    <motion.div
      animate={rolling ? { rotate: [0, -18, 22, -12, 0], scale: [1, 1.12, 0.94, 1.06, 1] } : { rotate: 0, scale: 1 }}
      transition={{ duration: 0.36 }}
      className="w-12 h-12 rounded-xl bg-gradient-to-br from-white via-[#F3E8FF] to-[#D8B4FE] shadow-[0_4px_14px_rgba(176,0,255,0.5),inset_0_1px_2px_#fff] p-2 grid grid-cols-3 grid-rows-3 gap-1"
    >
      {Array.from({ length: 9 }).map((_, i) => (
        <span
          key={i}
          className={`rounded-full ${active.includes(i) ? 'bg-[#2A054D]' : 'bg-transparent'}`}
        />
      ))}
    </motion.div>
  );
}

export function LudoGame({ soundEnabled, onToggleSound, onBack, onComplete }: Props) {
  const [tokens, setTokens] = useState<{ red: number[]; blue: number[] }>({
    red: [0, -1], // 1 token starts ready on track for snappy mobile pacing!
    blue: [0, -1],
  });
  const [turn, setTurn] = useState<'red' | 'blue'>('red');
  const [dice, setDice] = useState(6);
  const [rolled, setRolled] = useState(false);
  const [rolling, setRolling] = useState(false);
  const [status, setStatus] = useState('Tap Roll Dice to start!');
  const [result, setResult] = useState<GameResult | null>(null);

  const restart = useCallback(() => {
    setTokens({ red: [0, -1], blue: [0, -1] });
    setTurn('red');
    setDice(6);
    setRolled(false);
    setRolling(false);
    setStatus('Tap Roll Dice to start!');
    setResult(null);
  }, []);

  const canMove = (prog: number, d: number) => {
    if (prog === FINISH_PROGRESS) return false;
    if (prog < 0) return d === 6;
    return prog + d <= FINISH_PROGRESS;
  };

  const executeMove = useCallback(
    (color: 'red' | 'blue', tIdx: number, d: number, curTokens: { red: number[]; blue: number[] }) => {
      const opp: 'red' | 'blue' = color === 'red' ? 'blue' : 'red';
      const next = { red: [...curTokens.red], blue: [...curTokens.blue] };
      const prev = next[color][tIdx];
      const np = prev < 0 ? 0 : prev + d;
      next[color][tIdx] = np;

      let captured = false;
      if (np >= 0 && np < 39) {
        const gIdx = (START_IDX[color] + np) % CW_LOOP.length;
        if (!SAFE_GLOBAL.has(gIdx)) {
          next[opp].forEach((op, oi) => {
            if (op >= 0 && op < 39 && (START_IDX[opp] + op) % CW_LOOP.length === gIdx) {
              next[opp][oi] = -1;
              captured = true;
            }
          });
        }
      }

      if (captured) arcadeAudio.playPocket();
      else if (np === FINISH_PROGRESS) arcadeAudio.playClaim();
      else arcadeAudio.playMove();

      setTokens(next);
      setRolled(false);

      if (next[color].every((p) => p === FINISH_PROGRESS)) {
        const won = color === 'red';
        const coins = won ? 60 : 12;
        if (won) arcadeAudio.playWin();
        else arcadeAudio.playLose();
        onComplete(won, won ? 100 : 40, coins);
        setResult({
          title: won ? 'Ludo Champion!' : 'Bot Wins!',
          subtitle: won ? 'Both your Red tokens reached home first.' : 'Blue bot reached the crown first.',
          scoreLabel: 'Tokens Home',
          scoreValue: `${next.red.filter((p) => p === FINISH_PROGRESS).length}/2`,
          coinsEarned: coins,
          won,
        });
        return;
      }

      const bonus = d === 6 || captured || np === FINISH_PROGRESS;
      if (bonus) {
        setStatus(
          captured
            ? `${color === 'red' ? 'You captured' : 'Bot captured'}! Bonus roll!`
            : d === 6
            ? `${color === 'red' ? 'Rolled 6!' : 'Bot rolled 6!'} Roll again.`
            : 'Token reached home! Bonus roll!'
        );
      } else {
        setTurn(opp);
        setStatus(opp === 'red' ? 'Your turn — roll the dice!' : 'Blue Bot is rolling...');
      }
    },
    [onComplete]
  );

  const handleRoll = () => {
    if (turn !== 'red' || rolled || rolling || result) return;
    setRolling(true);
    arcadeAudio.playDice();
    window.setTimeout(() => {
      const val = 1 + Math.floor(Math.random() * 6);
      setDice(val);
      setRolling(false);
      const movable = tokens.red.map((p, i) => (canMove(p, val) ? i : -1)).filter((i) => i >= 0);
      if (movable.length === 0) {
        setStatus(`Rolled ${val} — no valid moves.`);
        window.setTimeout(() => {
          setTurn('blue');
          setStatus('Blue Bot is rolling...');
        }, 650);
      } else if (movable.length === 1) {
        setStatus(`Rolled ${val} — moving token...`);
        setRolled(true);
        window.setTimeout(() => executeMove('red', movable[0], val, tokens), 320);
      } else {
        setRolled(true);
        setStatus(`Rolled ${val}! Tap a glowing Red token.`);
      }
    }, 380);
  };

  // Bot turn automation
  useEffect(() => {
    if (turn !== 'blue' || rolling || rolled || result) return;
    const t1 = window.setTimeout(() => {
      setRolling(true);
      arcadeAudio.playDice();
      const val = 1 + Math.floor(Math.random() * 6);
      window.setTimeout(() => {
        setDice(val);
        setRolling(false);
        const movable = tokens.blue.map((p, i) => (canMove(p, val) ? i : -1)).filter((i) => i >= 0);
        if (movable.length === 0) {
          setStatus(`Bot rolled ${val} — skipped.`);
          window.setTimeout(() => {
            setTurn('red');
            setStatus('Your turn — roll the dice!');
          }, 550);
          return;
        }
        // Smart pick: prefer finish, then capture, then release on 6, then furthest ahead
        let pick = movable[0];
        let best = -999;
        for (const mi of movable) {
          const prev = tokens.blue[mi];
          const np = prev < 0 ? 0 : prev + val;
          let sc = np;
          if (np === FINISH_PROGRESS) sc += 200;
          if (prev < 0) sc += 30;
          if (np >= 0 && np < 39) {
            const g = (START_IDX.blue + np) % CW_LOOP.length;
            if (!SAFE_GLOBAL.has(g) && tokens.red.some((rp) => rp >= 0 && rp < 39 && (START_IDX.red + rp) % CW_LOOP.length === g)) {
              sc += 150;
            }
          }
          if (sc > best) {
            best = sc;
            pick = mi;
          }
        }
        setStatus(`Bot rolled ${val}.`);
        setRolled(true);
        window.setTimeout(() => executeMove('blue', pick, val, tokens), 420);
      }, 360);
    }, 520);
    return () => window.clearTimeout(t1);
  }, [executeMove, result, rolled, rolling, tokens, turn]);

  const redHome = tokens.red.filter((p) => p === FINISH_PROGRESS).length;
  const blueHome = tokens.blue.filter((p) => p === FINISH_PROGRESS).length;

  return (
    <GameShell
      title="Ludo"
      statText={`Red: ${redHome}/2  ·  Blue Bot: ${blueHome}/2`}
      soundEnabled={soundEnabled}
      onToggleSound={onToggleSound}
      onBack={onBack}
      onRestart={restart}
      result={result}
      footerHint="Roll 6 to unlock from yard · Race both Red tokens to the center crown"
    >
      <div className="w-full max-w-[336px] flex flex-col items-center gap-3">
        {/* 11×11 Classic 4-Color Neon Ludo Board */}
        <div className="relative w-full aspect-square rounded-[20px] overflow-hidden game-card-frame bg-[#18062E] p-1">
          <div className="relative w-full h-full grid grid-cols-11 grid-rows-11 bg-[#120324] rounded-[16px] overflow-hidden">
            {Array.from({ length: 121 }).map((_, idx) => {
              const r = Math.floor(idx / 11);
              const c = idx % 11;
              // 4 corner yards
              if (r < 4 && c < 4) return <div key={idx} className="bg-[#DC2626]/90" />;
              if (r < 4 && c > 6) return <div key={idx} className="bg-[#16A34A]/80" />;
              if (r > 6 && c < 4) return <div key={idx} className="bg-[#EAB308]/80" />;
              if (r > 6 && c > 6) return <div key={idx} className="bg-[#2563EB]/90" />;
              // Center crown finish
              if (r === 5 && c === 5) {
                return (
                  <div
                    key={idx}
                    className="flex items-center justify-center bg-gradient-to-br from-[#F000FF] to-[#FFD23F] text-[13px] font-black text-[#120324]"
                  >
                    ★
                  </div>
                );
              }
              // Home lanes
              if (r === 5 && c >= 1 && c <= 4) return <div key={idx} className="bg-[#EF4444]/65 border border-white/20" />;
              if (r === 5 && c >= 6 && c <= 9) return <div key={idx} className="bg-[#3B82F6]/65 border border-white/20" />;
              if (c === 5 && r >= 1 && r <= 4) return <div key={idx} className="bg-[#22C55E]/40 border border-white/15" />;
              if (c === 5 && r >= 6 && r <= 9) return <div key={idx} className="bg-[#FACC15]/40 border border-white/15" />;

              const loopIdx = CW_LOOP.findIndex(([lr, lc]) => lr === r && lc === c);
              const isRedStart = loopIdx === START_IDX.red;
              const isBlueStart = loopIdx === START_IDX.blue;
              const isSafe = loopIdx >= 0 && SAFE_GLOBAL.has(loopIdx);

              return (
                <div
                  key={idx}
                  className={`flex items-center justify-center border border-[#7E3AF2]/25 text-[9px] ${
                    isRedStart
                      ? 'bg-[#EF4444]'
                      : isBlueStart
                      ? 'bg-[#3B82F6]'
                      : 'bg-[#F3EAFF]/95 text-[#7C3AED]'
                  }`}
                >
                  {isSafe ? '★' : ''}
                </div>
              );
            })}

            {/* Inner decorative white boxes in yards */}
            <div className="pointer-events-none absolute left-[6%] top-[6%] w-[24%] h-[24%] rounded-xl bg-white/90 border-2 border-[#991B1B]" />
            <div className="pointer-events-none absolute right-[6%] top-[6%] w-[24%] h-[24%] rounded-xl bg-white/85 border-2 border-[#166534]" />
            <div className="pointer-events-none absolute left-[6%] bottom-[6%] w-[24%] h-[24%] rounded-xl bg-white/85 border-2 border-[#854D0E]" />
            <div className="pointer-events-none absolute right-[6%] bottom-[6%] w-[24%] h-[24%] rounded-xl bg-white/90 border-2 border-[#1E40AF]" />

            {/* Render Red & Blue tokens */}
            {(['red', 'blue'] as const).map((color) =>
              tokens[color].map((prog, ti) => {
                const [tr, tc] = tokenCoord(color, ti, prog);
                const selectable = color === 'red' && turn === 'red' && rolled && canMove(prog, dice);
                const offset = ti === 0 ? -0.1 : 0.1;
                const sameSpot = tokens[color][0] === tokens[color][1] && prog >= 0;
                return (
                  <motion.button
                    key={`${color}-${ti}`}
                    type="button"
                    disabled={!selectable}
                    onClick={() => selectable && executeMove('red', ti, dice, tokens)}
                    animate={{
                      left: `${((tc + 0.5 + (sameSpot ? offset : 0)) / 11) * 100}%`,
                      top: `${((tr + 0.5) / 11) * 100}%`,
                      scale: selectable ? [1, 1.24, 1] : 1,
                    }}
                    transition={
                      selectable
                        ? { scale: { repeat: Infinity, duration: 0.7 }, left: { duration: 0.22 }, top: { duration: 0.22 } }
                        : { duration: 0.22 }
                    }
                    aria-label={`${color} token ${ti + 1}`}
                    style={{ transform: 'translate(-50%, -50%)' }}
                    className={`absolute -ml-[11px] -mt-[11px] w-[22px] h-[22px] rounded-full border-2 shadow-lg flex items-center justify-center text-[9px] font-black text-white ${
                      color === 'red'
                        ? 'bg-gradient-to-br from-[#FF6B6B] to-[#B91C1C] border-white'
                        : 'bg-gradient-to-br from-[#60A5FA] to-[#1D4ED8] border-white'
                    } ${selectable ? 'z-20 ring-2 ring-[#FFD85A] cursor-pointer' : 'z-10'}`}
                  >
                    {ti + 1}
                  </motion.button>
                );
              })
            )}
          </div>
        </div>

        {/* Dice control tray */}
        <div className="w-full daily-card-frame rounded-[20px] px-4 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <DiceFace value={dice} rolling={rolling} />
            <div className="min-w-0">
              <div className="text-[12px] font-bold text-white flex items-center gap-1.5">
                <span className={`w-2.5 h-2.5 rounded-full ${turn === 'red' ? 'bg-[#EF4444]' : 'bg-[#3B82F6]'}`} />
                {turn === 'red' ? 'Your Turn (Red)' : 'Bot Turn (Blue)'}
              </div>
              <p className="text-[11px] text-[#DEC9FF] truncate">{status}</p>
            </div>
          </div>

          <motion.button
            type="button"
            whileTap={{ scale: 0.94 }}
            disabled={turn !== 'red' || rolled || rolling || Boolean(result)}
            onClick={handleRoll}
            className="shrink-0 px-4 h-10 rounded-full claim-btn-surface text-[13px] font-bold text-white disabled:opacity-45 whitespace-nowrap"
          >
            {rolling ? '...' : 'Roll Dice'}
          </motion.button>
        </div>
      </div>
    </GameShell>
  );
}
