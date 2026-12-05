import { useEffect, useState, useCallback } from 'react';
import { motion } from 'motion/react';
import { GameShell, GameResult } from './GameShell';
import { arcadeAudio } from '../../utils/audio';

interface Props {
  soundEnabled: boolean;
  onToggleSound: () => void;
  onBack: () => void;
  onComplete: (won: boolean, score: number, coins: number) => void;
}

type Cell = 'X' | 'O' | null;
type Mode = 'ai' | 'pvp';
type Diff = 'casual' | 'pro';

const WIN_LINES = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

function checkWinner(board: Cell[]): { winner: 'X' | 'O' | 'draw' | null; line: number[] | null } {
  for (const line of WIN_LINES) {
    const [a, b, c] = line;
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return { winner: board[a], line };
    }
  }
  if (board.every((c) => c !== null)) return { winner: 'draw', line: null };
  return { winner: null, line: null };
}

function bestMove(board: Cell[], diff: Diff): number {
  const empty = board.map((v, i) => (v === null ? i : -1)).filter((i) => i >= 0);
  if (empty.length === 0) return -1;

  if (diff === 'casual' && Math.random() < 0.42) {
    return empty[Math.floor(Math.random() * empty.length)];
  }

  function minimax(b: Cell[], isMax: boolean, depth: number): number {
    const res = checkWinner(b);
    if (res.winner === 'O') return 10 - depth;
    if (res.winner === 'X') return depth - 10;
    if (res.winner === 'draw') return 0;

    if (isMax) {
      let best = -99;
      for (let i = 0; i < 9; i++) {
        if (!b[i]) {
          b[i] = 'O';
          best = Math.max(best, minimax(b, false, depth + 1));
          b[i] = null;
        }
      }
      return best;
    } else {
      let best = 99;
      for (let i = 0; i < 9; i++) {
        if (!b[i]) {
          b[i] = 'X';
          best = Math.min(best, minimax(b, true, depth + 1));
          b[i] = null;
        }
      }
      return best;
    }
  }

  let bestScore = -99;
  let move = empty[0];
  for (const i of empty) {
    board[i] = 'O';
    const sc = minimax(board, false, 0);
    board[i] = null;
    if (sc > bestScore) {
      bestScore = sc;
      move = i;
    }
  }
  return move;
}

export function TicTacToeGame({ soundEnabled, onToggleSound, onBack, onComplete }: Props) {
  const [board, setBoard] = useState<Cell[]>(Array(9).fill(null));
  const [turn, setTurn] = useState<'X' | 'O'>('X');
  const [mode, setMode] = useState<Mode>('ai');
  const [diff, setDiff] = useState<Diff>('casual');
  const [scores, setScores] = useState({ X: 0, O: 0, D: 0 });
  const [winLine, setWinLine] = useState<number[] | null>(null);
  const [result, setResult] = useState<GameResult | null>(null);

  const resetRound = useCallback(() => {
    setBoard(Array(9).fill(null));
    setTurn('X');
    setWinLine(null);
    setResult(null);
  }, []);

  const finalize = useCallback(
    (winner: 'X' | 'O' | 'draw', line: number[] | null) => {
      setWinLine(line);
      const nextScores = {
        X: scores.X + (winner === 'X' ? 1 : 0),
        O: scores.O + (winner === 'O' ? 1 : 0),
        D: scores.D + (winner === 'draw' ? 1 : 0),
      };
      setScores(nextScores);

      window.setTimeout(() => {
        if (winner === 'X') {
          const coins = mode === 'ai' ? (diff === 'pro' ? 60 : 40) : 25;
          arcadeAudio.playWin();
          onComplete(true, nextScores.X, coins);
          setResult({
            title: mode === 'ai' ? 'Victory!' : 'Player X Wins!',
            subtitle: mode === 'ai' ? 'You outplayed the neon bot.' : 'Clean three-in-a-row!',
            scoreLabel: 'Your Wins',
            scoreValue: nextScores.X,
            coinsEarned: coins,
            won: true,
          });
        } else if (winner === 'O') {
          arcadeAudio.playLose();
          const coins = mode === 'pvp' ? 25 : 5;
          onComplete(mode === 'pvp', nextScores.X, coins);
          setResult({
            title: mode === 'ai' ? 'Bot Wins' : 'Player O Wins!',
            subtitle: mode === 'ai' ? 'Try another strategy!' : 'Sharp pink neon line!',
            scoreLabel: 'Bot Wins',
            scoreValue: nextScores.O,
            coinsEarned: coins,
            won: mode === 'pvp',
          });
        } else {
          arcadeAudio.playTap();
          onComplete(false, nextScores.X, 12);
          setResult({
            title: 'Draw Match',
            subtitle: 'Evenly matched grid battle.',
            scoreLabel: 'Draws',
            scoreValue: nextScores.D,
            coinsEarned: 12,
            won: false,
          });
        }
      }, 360);
    },
    [diff, mode, onComplete, scores]
  );

  useEffect(() => {
    if (mode !== 'ai' || turn !== 'O' || winLine || result) return;
    if (checkWinner(board).winner) return;

    const timer = window.setTimeout(() => {
      const next = [...board];
      const idx = bestMove(next, diff);
      if (idx < 0) return;
      next[idx] = 'O';
      arcadeAudio.playMove();
      setBoard(next);
      const check = checkWinner(next);
      if (check.winner) {
        finalize(check.winner, check.line);
      } else {
        setTurn('X');
      }
    }, 420);

    return () => window.clearTimeout(timer);
  }, [board, diff, finalize, mode, result, turn, winLine]);

  const handleTap = (idx: number) => {
    if (board[idx] || winLine || result) return;
    if (mode === 'ai' && turn === 'O') return;
    const next = [...board];
    next[idx] = turn;
    arcadeAudio.playPop(turn === 'X' ? 2 : 0);
    setBoard(next);
    const check = checkWinner(next);
    if (check.winner) {
      finalize(check.winner, check.line);
    } else {
      setTurn(turn === 'X' ? 'O' : 'X');
    }
  };

  return (
    <GameShell
      title="Tic Tac Toe"
      statText={
        mode === 'ai'
          ? turn === 'X'
            ? 'Your Turn (X)'
            : 'Bot Thinking (O)...'
          : `Player ${turn}'s Turn`
      }
      soundEnabled={soundEnabled}
      onToggleSound={onToggleSound}
      onBack={onBack}
      onRestart={resetRound}
      result={result}
      footerHint="Tap any glowing tile to align 3 in a row"
    >
      <div className="w-full max-w-[330px] flex flex-col items-center gap-4">
        {/* Mode & Difficulty selector */}
        <div className="flex items-center gap-2 w-full justify-between">
          <div className="flex p-1 rounded-full bg-[#190530] border border-[#B000FF]/35">
            {(['ai', 'pvp'] as Mode[]).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => {
                  arcadeAudio.playTap();
                  setMode(m);
                  resetRound();
                }}
                className={`px-3.5 py-1.5 rounded-full text-[12px] font-semibold transition-all whitespace-nowrap ${
                  mode === m
                    ? 'bg-gradient-to-r from-[#E000FF] to-[#8B00FF] text-white shadow-[0_0_12px_rgba(224,0,255,0.5)]'
                    : 'text-[#CBB5EC]'
                }`}
              >
                {m === 'ai' ? 'vs Bot' : '2 Players'}
              </button>
            ))}
          </div>

          {mode === 'ai' && (
            <div className="flex p-1 rounded-full bg-[#190530] border border-[#B000FF]/35">
              {(['casual', 'pro'] as Diff[]).map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => {
                    arcadeAudio.playTap();
                    setDiff(d);
                    resetRound();
                  }}
                  className={`px-3 py-1.5 rounded-full text-[12px] font-semibold capitalize transition-all whitespace-nowrap ${
                    diff === d
                      ? 'bg-[#360E63] text-white border border-[#D44AFF]/60'
                      : 'text-[#BFA8E2]'
                  }`}
                >
                  {d}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Clean tabular scoreboard */}
        <div className="w-full grid grid-cols-3 text-center py-2.5 rounded-2xl bg-[#15042A]/90 border border-[#B000FF]/30">
          <div>
            <div className="text-[11px] font-semibold text-[#4FC3FF]">
              {mode === 'ai' ? 'YOU (X)' : 'P1 (X)'}
            </div>
            <div className="font-display text-[22px] font-extrabold tabular-nums text-white">
              {scores.X}
            </div>
          </div>
          <div className="border-x border-[#B000FF]/20">
            <div className="text-[11px] font-semibold text-[#CBB5EC]">DRAW</div>
            <div className="font-display text-[22px] font-extrabold tabular-nums text-white">
              {scores.D}
            </div>
          </div>
          <div>
            <div className="text-[11px] font-semibold text-[#FF4FD8]">
              {mode === 'ai' ? 'BOT (O)' : 'P2 (O)'}
            </div>
            <div className="font-display text-[22px] font-extrabold tabular-nums text-white">
              {scores.O}
            </div>
          </div>
        </div>

        {/* Glowing 3×3 neon board matching the card icon aesthetic */}
        <div className="w-full aspect-square p-3.5 rounded-[26px] game-card-frame grid grid-cols-3 gap-3">
          {board.map((cell, idx) => {
            const isWin = winLine?.includes(idx);
            return (
              <motion.button
                key={idx}
                type="button"
                whileTap={{ scale: cell ? 1 : 0.93 }}
                onClick={() => handleTap(idx)}
                aria-label={`Tile ${idx + 1}${cell ? ` ${cell}` : ''}`}
                className={`relative flex items-center justify-center rounded-2xl border transition-all duration-150 ${
                  isWin
                    ? 'bg-[#3A0C6B] border-[#FF70FF] shadow-[0_0_20px_rgba(240,0,255,0.65)]'
                    : 'bg-[#120324] border-[#8B00FF]/40 hover:border-[#D04BFF]/70'
                }`}
              >
                {cell === 'X' && (
                  <motion.svg
                    initial={{ scale: 0.4, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ type: 'spring', stiffness: 460, damping: 24 }}
                    className="w-12 h-12"
                    viewBox="0 0 48 48"
                    fill="none"
                  >
                    <path
                      d="M11 11L37 37M37 11L11 37"
                      stroke="#38D0FF"
                      strokeWidth="6.5"
                      strokeLinecap="round"
                      style={{ filter: 'drop-shadow(0 0 10px rgba(56,208,255,0.9))' }}
                    />
                  </motion.svg>
                )}
                {cell === 'O' && (
                  <motion.svg
                    initial={{ scale: 0.4, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ type: 'spring', stiffness: 460, damping: 24 }}
                    className="w-12 h-12"
                    viewBox="0 0 48 48"
                    fill="none"
                  >
                    <circle
                      cx="24"
                      cy="24"
                      r="13.5"
                      stroke="#FF3EB5"
                      strokeWidth="6.5"
                      style={{ filter: 'drop-shadow(0 0 10px rgba(255,62,181,0.9))' }}
                    />
                  </motion.svg>
                )}
              </motion.button>
            );
          })}
        </div>
      </div>
    </GameShell>
  );
}
