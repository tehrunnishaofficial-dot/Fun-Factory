import { useState, useCallback, useEffect } from 'react';
import { Undo2 } from 'lucide-react';
import { GameShell, GameResult } from './GameShell';
import { arcadeAudio } from '../../utils/audio';

interface Props {
  soundEnabled: boolean;
  onToggleSound: () => void;
  onBack: () => void;
  onComplete: (won: boolean, score: number, coins: number) => void;
}

type Side = 'w' | 'b';
type PieceType = 'p' | 'n' | 'b' | 'r' | 'q' | 'k';
interface Piece {
  s: Side;
  t: PieceType;
}
type Board = (Piece | null)[];

interface Move {
  from: number;
  to: number;
  capture?: Piece | null;
  promo?: boolean;
}

const SYMBOLS: Record<Side, Record<PieceType, string>> = {
  w: { k: '♔', q: '♕', r: '♖', b: '♗', n: '♘', p: '♙' },
  b: { k: '♚', q: '♛', r: '♜', b: '♝', n: '♞', p: '♟' },
};

const VALUES: Record<PieceType, number> = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 20000 };

function initBoard(): Board {
  const b: Board = Array(64).fill(null);
  const back: PieceType[] = ['r', 'n', 'b', 'q', 'k', 'b', 'n', 'r'];
  for (let c = 0; c < 8; c++) {
    b[c] = { s: 'b', t: back[c] };
    b[8 + c] = { s: 'b', t: 'p' };
    b[48 + c] = { s: 'w', t: 'p' };
    b[56 + c] = { s: 'w', t: back[c] };
  }
  return b;
}

function pseudoMoves(board: Board, idx: number): Move[] {
  const p = board[idx];
  if (!p) return [];
  const r = Math.floor(idx / 8);
  const c = idx % 8;
  const out: Move[] = [];
  const opp: Side = p.s === 'w' ? 'b' : 'w';
  const add = (nr: number, nc: number, promo = false) => {
    const to = nr * 8 + nc;
    out.push({ from: idx, to, capture: board[to], promo });
  };

  if (p.t === 'p') {
    const dir = p.s === 'w' ? -1 : 1;
    const startR = p.s === 'w' ? 6 : 1;
    const promoR = p.s === 'w' ? 0 : 7;
    const nr = r + dir;
    if (nr >= 0 && nr < 8 && !board[nr * 8 + c]) {
      add(nr, c, nr === promoR);
      if (r === startR && !board[(r + dir * 2) * 8 + c]) add(r + dir * 2, c);
    }
    for (const dc of [-1, 1]) {
      const nc = c + dc;
      if (nr >= 0 && nr < 8 && nc >= 0 && nc < 8 && board[nr * 8 + nc]?.s === opp) {
        add(nr, nc, nr === promoR);
      }
    }
  } else if (p.t === 'n') {
    const jumps = [[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]];
    for (const [dr, dc] of jumps) {
      const nr = r + dr, nc = c + dc;
      if (nr >= 0 && nr < 8 && nc >= 0 && nc < 8 && board[nr * 8 + nc]?.s !== p.s) add(nr, nc);
    }
  } else if (p.t === 'k') {
    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        if (!dr && !dc) continue;
        const nr = r + dr, nc = c + dc;
        if (nr >= 0 && nr < 8 && nc >= 0 && nc < 8 && board[nr * 8 + nc]?.s !== p.s) add(nr, nc);
      }
    }
  } else {
    const dirs =
      p.t === 'b'
        ? [[-1,-1],[-1,1],[1,-1],[1,1]]
        : p.t === 'r'
        ? [[-1,0],[1,0],[0,-1],[0,1]]
        : [[-1,-1],[-1,1],[1,-1],[1,1],[-1,0],[1,0],[0,-1],[0,1]];
    for (const [dr, dc] of dirs) {
      let nr = r + dr, nc = c + dc;
      while (nr >= 0 && nr < 8 && nc >= 0 && nc < 8) {
        const target = board[nr * 8 + nc];
        if (!target) add(nr, nc);
        else {
          if (target.s === opp) add(nr, nc);
          break;
        }
        nr += dr;
        nc += dc;
      }
    }
  }
  return out;
}

function applyMove(board: Board, m: Move): Board {
  const next = [...board];
  const p = next[m.from]!;
  next[m.to] = m.promo ? { s: p.s, t: 'q' } : p;
  next[m.from] = null;
  return next;
}

function inCheck(board: Board, side: Side): boolean {
  const kingIdx = board.findIndex((p) => p?.s === side && p.t === 'k');
  if (kingIdx < 0) return true;
  const opp: Side = side === 'w' ? 'b' : 'w';
  for (let i = 0; i < 64; i++) {
    if (board[i]?.s === opp) {
      if (pseudoMoves(board, i).some((m) => m.to === kingIdx)) return true;
    }
  }
  return false;
}

function legalMovesFor(board: Board, side: Side): Move[] {
  const res: Move[] = [];
  for (let i = 0; i < 64; i++) {
    if (board[i]?.s === side) {
      for (const m of pseudoMoves(board, i)) {
        if (!inCheck(applyMove(board, m), side)) res.push(m);
      }
    }
  }
  return res;
}

function evaluate(board: Board): number {
  let score = 0;
  for (let i = 0; i < 64; i++) {
    const p = board[i];
    if (!p) continue;
    const r = Math.floor(i / 8);
    const c = i % 8;
    const centerBonus = (3.5 - Math.abs(r - 3.5) + (3.5 - Math.abs(c - 3.5))) * (p.t === 'k' ? -2 : 4);
    const v = VALUES[p.t] + centerBonus;
    score += p.s === 'b' ? v : -v;
  }
  return score;
}

function chooseBotMove(board: Board): Move | null {
  const moves = legalMovesFor(board, 'b');
  if (moves.length === 0) return null;
  // 2-ply alpha-beta search for snappy mobile responsiveness & smart tactics
  let bestScore = -Infinity;
  let bestMoves: Move[] = [];
  for (const m of moves) {
    const b1 = applyMove(board, m);
    const wMoves = legalMovesFor(b1, 'w');
    let score: number;
    if (wMoves.length === 0) {
      score = inCheck(b1, 'w') ? 99999 : 0;
    } else {
      let worst = Infinity;
      for (const wm of wMoves) {
        const sc = evaluate(applyMove(b1, wm));
        if (sc < worst) worst = sc;
        if (worst < bestScore) break;
      }
      score = worst;
    }
    if (score > bestScore) {
      bestScore = score;
      bestMoves = [m];
    } else if (score === bestScore) {
      bestMoves.push(m);
    }
  }
  return bestMoves[Math.floor(Math.random() * bestMoves.length)];
}

export function ChessGame({ soundEnabled, onToggleSound, onBack, onComplete }: Props) {
  const [board, setBoard] = useState<Board>(() => initBoard());
  const [history, setHistory] = useState<Board[]>([]);
  const [turn, setTurn] = useState<Side>('w');
  const [selected, setSelected] = useState<number | null>(null);
  const [lastMove, setLastMove] = useState<Move | null>(null);
  const [capturedByW, setCapturedByW] = useState<Piece[]>([]);
  const [capturedByB, setCapturedByB] = useState<Piece[]>([]);
  const [result, setResult] = useState<GameResult | null>(null);

  const restart = useCallback(() => {
    setBoard(initBoard());
    setHistory([]);
    setTurn('w');
    setSelected(null);
    setLastMove(null);
    setCapturedByW([]);
    setCapturedByB([]);
    setResult(null);
  }, []);

  const checkTerminal = useCallback(
    (b: Board, nextSide: Side, capW: number) => {
      const moves = legalMovesFor(b, nextSide);
      if (moves.length > 0) return false;
      const checked = inCheck(b, nextSide);
      if (checked && nextSide === 'b') {
        arcadeAudio.playWin();
        onComplete(true, 100 + capW * 10, 100);
        setResult({
          title: 'Checkmate!',
          subtitle: 'Brilliant victory against the Neon Bot.',
          scoreLabel: 'Captured',
          scoreValue: capW,
          coinsEarned: 100,
          won: true,
        });
      } else if (checked && nextSide === 'w') {
        arcadeAudio.playLose();
        onComplete(false, capW * 10, 15);
        setResult({
          title: 'Checkmate',
          subtitle: 'The Bot cornered your King.',
          scoreLabel: 'Captured',
          scoreValue: capW,
          coinsEarned: 15,
          won: false,
        });
      } else {
        arcadeAudio.playTap();
        onComplete(false, capW * 10, 30);
        setResult({
          title: 'Stalemate',
          subtitle: 'No legal moves left — draw match.',
          scoreLabel: 'Captured',
          scoreValue: capW,
          coinsEarned: 30,
          won: false,
        });
      }
      return true;
    },
    [onComplete]
  );

  useEffect(() => {
    if (turn !== 'b' || result) return;
    const t = window.setTimeout(() => {
      const bm = chooseBotMove(board);
      if (!bm) {
        checkTerminal(board, 'b', capturedByW.length);
        return;
      }
      const next = applyMove(board, bm);
      if (bm.capture) {
        setCapturedByB((c) => [...c, bm.capture!]);
        arcadeAudio.playPop(1);
      } else {
        arcadeAudio.playMove();
      }
      setBoard(next);
      setLastMove(bm);
      setTurn('w');
      checkTerminal(next, 'w', capturedByW.length);
    }, 460);
    return () => window.clearTimeout(t);
  }, [board, capturedByW.length, checkTerminal, result, turn]);

  const legalFromSelected =
    selected !== null && turn === 'w'
      ? legalMovesFor(board, 'w').filter((m) => m.from === selected)
      : [];

  const handleSquare = (idx: number) => {
    if (turn !== 'w' || result) return;
    const targetMove = legalFromSelected.find((m) => m.to === idx);
    if (targetMove) {
      const next = applyMove(board, targetMove);
      setHistory((h) => [...h, board]);
      const nextCapCount = targetMove.capture ? capturedByW.length + 1 : capturedByW.length;
      if (targetMove.capture) {
        setCapturedByW((c) => [...c, targetMove.capture!]);
        arcadeAudio.playPop(3);
      } else {
        arcadeAudio.playMove();
      }
      setBoard(next);
      setSelected(null);
      setLastMove(targetMove);
      if (!checkTerminal(next, 'b', nextCapCount)) {
        setTurn('b');
      }
      return;
    }

    if (board[idx]?.s === 'w') {
      arcadeAudio.playTap();
      setSelected(selected === idx ? null : idx);
    } else {
      setSelected(null);
    }
  };

  const handleUndo = () => {
    if (history.length === 0 || turn !== 'w' || result) return;
    arcadeAudio.playTap();
    const prev = history[history.length - 1];
    setBoard(prev);
    setHistory((h) => h.slice(0, -1));
    setSelected(null);
    setLastMove(null);
  };

  const wCheck = inCheck(board, 'w');

  return (
    <GameShell
      title="Chess"
      statText={
        turn === 'w'
          ? wCheck
            ? 'Check! Your Turn (White)'
            : 'Your Turn (White)'
          : 'Bot Thinking (Black)...'
      }
      soundEnabled={soundEnabled}
      onToggleSound={onToggleSound}
      onBack={onBack}
      onRestart={restart}
      result={result}
      footerHint="Tap a white piece to view legal squares · Pawns auto-promote to Queen"
    >
      <div className="w-full max-w-[342px] flex flex-col items-center gap-2.5">
        {/* Opponent captured strip */}
        <div className="w-full flex items-center justify-between px-2 text-[12px] text-[#DEC9FF]">
          <div className="flex items-center gap-1 min-h-[20px] truncate">
            <span className="text-[11px] font-semibold text-[#BFA8E2] mr-1">Bot:</span>
            {capturedByB.map((p, i) => (
              <span key={i} className="text-white/85 text-[14px] leading-none">
                {SYMBOLS[p.s][p.t]}
              </span>
            ))}
          </div>
          <button
            type="button"
            disabled={history.length === 0 || turn !== 'w'}
            onClick={handleUndo}
            className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#240845] border border-[#B845FF]/45 text-[11px] font-semibold text-white disabled:opacity-35 active:scale-95 transition-transform whitespace-nowrap"
          >
            <Undo2 className="w-3.5 h-3.5" /> Undo
          </button>
        </div>

        {/* 8×8 Neon Chessboard */}
        <div className="w-full aspect-square p-1.5 rounded-[20px] game-card-frame">
          <div className="w-full h-full grid grid-cols-8 grid-rows-8 rounded-[14px] overflow-hidden border border-[#B000FF]/40">
            {board.map((p, idx) => {
              const r = Math.floor(idx / 8);
              const c = idx % 8;
              const isLight = (r + c) % 2 === 0;
              const isSel = selected === idx;
              const moveOpt = legalFromSelected.find((m) => m.to === idx);
              const isLast = lastMove && (lastMove.from === idx || lastMove.to === idx);
              const isKingCheck = p?.s === 'w' && p.t === 'k' && wCheck;

              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleSquare(idx)}
                  aria-label={`Square ${String.fromCharCode(97 + c)}${8 - r}`}
                  className={`relative flex items-center justify-center transition-colors ${
                    isKingCheck
                      ? 'bg-[#EF4444]/85'
                      : isSel
                      ? 'bg-[#C026D3]'
                      : isLast
                      ? isLight
                        ? 'bg-[#D8A7FF]'
                        : 'bg-[#6B21A8]'
                      : isLight
                      ? 'bg-[#EDE3FF]'
                      : 'bg-[#3B1366]'
                  }`}
                >
                  {moveOpt && !p && (
                    <span className="w-2.5 h-2.5 rounded-full bg-[#F000FF] shadow-[0_0_8px_#F000FF]" />
                  )}
                  {moveOpt && p && (
                    <span className="absolute inset-0.5 rounded-full border-[2.5px] border-[#FF4FD8]" />
                  )}
                  {p && (
                    <span
                      className={`text-[24px] sm:text-[26px] leading-none select-none ${
                        p.s === 'w'
                          ? 'text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)]'
                          : 'text-[#120420] drop-shadow-[0_1px_1px_rgba(255,255,255,0.4)]'
                      }`}
                    >
                      {SYMBOLS[p.s][p.t]}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Player captured strip */}
        <div className="w-full flex items-center gap-1 px-2 min-h-[20px] truncate text-[12px] text-[#DEC9FF]">
          <span className="text-[11px] font-semibold text-[#BFA8E2] mr-1">You:</span>
          {capturedByW.map((p, i) => (
            <span key={i} className="text-[#F0ABFC] text-[14px] leading-none">
              {SYMBOLS[p.s][p.t]}
            </span>
          ))}
        </div>
      </div>
    </GameShell>
  );
}
