import { ReactNode } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowLeft, RotateCcw, Volume2, VolumeX, Trophy, Sparkles } from 'lucide-react';
import { arcadeAudio } from '../../utils/audio';

export interface GameResult {
  title: string;
  subtitle: string;
  scoreLabel?: string;
  scoreValue?: string | number;
  coinsEarned: number;
  won: boolean;
}

interface GameShellProps {
  title: string;
  statText?: string;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onBack: () => void;
  onRestart: () => void;
  result: GameResult | null;
  children: ReactNode;
  footerHint?: string;
}

export function GameShell({
  title,
  statText,
  soundEnabled,
  onToggleSound,
  onBack,
  onRestart,
  result,
  children,
  footerHint,
}: GameShellProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 26, scale: 0.985 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 24, scale: 0.985 }}
      transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
      className="absolute inset-0 z-50 flex flex-col bg-[#08020F] text-white overflow-hidden"
    >
      {/* Subtle top-down radial ambient neon backdrop */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 95% 42% at 50% 8%, rgba(160, 0, 255, 0.24) 0%, #0D031A 52%, #08020F 100%)',
        }}
        aria-hidden="true"
      />

      {/* Compact single-row game header */}
      <header className="relative z-20 flex items-center justify-between gap-2 px-3.5 pt-[max(env(safe-area-inset-top),12px)] pb-2.5 border-b border-[#B000FF]/25 bg-[#120324]/80">
        <button
          type="button"
          onClick={() => {
            arcadeAudio.playTap();
            onBack();
          }}
          aria-label="Back to Home"
          className="flex items-center justify-center w-10 h-10 rounded-full bg-[#220742] border border-[#B845FF]/55 text-white active:scale-95 transition-transform"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>

        <div className="flex flex-col items-center min-w-0 flex-1">
          <h2 className="font-display text-[17px] font-bold tracking-tight text-white truncate">
            {title}
          </h2>
          {statText && (
            <span className="text-[11px] font-medium text-[#DEC9FF] tabular-nums truncate">
              {statText}
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              onToggleSound();
            }}
            aria-label={soundEnabled ? 'Mute sound' : 'Unmute sound'}
            className="flex items-center justify-center w-9 h-9 rounded-full bg-[#220742] border border-[#B845FF]/40 text-[#EAD9FF] active:scale-95 transition-transform"
          >
            {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4 opacity-70" />}
          </button>
          <button
            type="button"
            onClick={() => {
              arcadeAudio.playTap();
              onRestart();
            }}
            aria-label="Restart game"
            className="flex items-center justify-center w-9 h-9 rounded-full bg-[#220742] border border-[#B845FF]/40 text-[#EAD9FF] active:scale-95 transition-transform"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Main uncluttered playfield */}
      <main className="relative z-10 flex-1 flex flex-col items-center justify-center px-3 py-2.5 overflow-hidden">
        {children}
      </main>

      {/* Quiet single-line control hint */}
      {footerHint && (
        <div className="relative z-20 px-4 pb-3 pt-1 text-center text-[11px] text-[#C8B2EB]/85 select-none">
          {footerHint}
        </div>
      )}

      {/* Victory / Game Over Modal */}
      <AnimatePresence>
        {result && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-40 flex items-center justify-center bg-black/75 px-6"
          >
            <motion.div
              initial={{ scale: 0.88, y: 18, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.92, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 360, damping: 28 }}
              className="daily-card-frame w-full max-w-[310px] rounded-[26px] p-6 text-center"
            >
              <div
                className={`mx-auto mb-3 flex items-center justify-center w-14 h-14 rounded-2xl ${
                  result.won
                    ? 'bg-gradient-to-br from-[#FFD23F] to-[#FF7B00] shadow-[0_0_24px_rgba(255,190,40,0.6)]'
                    : 'bg-gradient-to-br from-[#B000FF] to-[#5800B8] shadow-[0_0_22px_rgba(176,0,255,0.55)]'
                }`}
              >
                {result.won ? (
                  <Trophy className="w-7 h-7 text-[#1B062B]" />
                ) : (
                  <Sparkles className="w-7 h-7 text-white" />
                )}
              </div>

              <h3 className="font-display text-[22px] font-extrabold text-white">
                {result.title}
              </h3>
              <p className="mt-1 text-[13px] text-[#DFCEF7]">{result.subtitle}</p>

              <div className="mt-4 flex items-center justify-center gap-4 text-[13px] border-y border-[#B000FF]/25 py-3">
                {result.scoreLabel && (
                  <div className="flex flex-col">
                    <span className="text-[10.5px] text-[#BFA8E2]">{result.scoreLabel}</span>
                    <span className="font-display text-[18px] font-bold tabular-nums text-white">
                      {result.scoreValue}
                    </span>
                  </div>
                )}
                {result.coinsEarned > 0 && (
                  <div className="flex flex-col">
                    <span className="text-[10.5px] text-[#BFA8E2]">Reward</span>
                    <span className="font-display text-[18px] font-bold tabular-nums text-[#FFD85A]">
                      +{result.coinsEarned} Coins
                    </span>
                  </div>
                )}
              </div>

              <div className="mt-5 flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    arcadeAudio.playTap();
                    onBack();
                  }}
                  className="flex-1 h-11 rounded-full bg-[#240845] border border-[#B000FF]/45 text-[13.5px] font-semibold text-[#EAD9FF] active:scale-95 transition-transform whitespace-nowrap"
                >
                  Home
                </button>
                <button
                  type="button"
                  onClick={() => {
                    arcadeAudio.playLaunch();
                    onRestart();
                  }}
                  className="flex-1 h-11 rounded-full claim-btn-surface text-[13.5px] font-bold text-white active:scale-95 transition-transform whitespace-nowrap"
                >
                  Play Again
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
