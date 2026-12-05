import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  X,
  Volume2,
  VolumeX,
  Vibrate,
  Sparkles,
  RotateCcw,
  Check,
  Coins,
  Gamepad2,
  Trophy,
  User,
  Play,
  ChevronRight,
} from 'lucide-react';
import {
  AppSettings,
  DAILY_REWARD_DAYS,
  GameCategory,
  GameId,
  NavTab,
  POPULAR_GAMES,
  PlayerProgress,
} from '../data/games';
import { arcadeAudio } from '../utils/audio';

function ToggleSwitch({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={onChange}
      className={`relative w-12 h-7 rounded-full transition-colors duration-200 p-0.5 shrink-0 ${
        checked
          ? 'bg-gradient-to-r from-[#F000FF] to-[#8B00FF] shadow-[0_0_14px_rgba(240,0,255,0.55)]'
          : 'bg-[#2B104A] border border-[#B000FF]/35'
      }`}
    >
      <motion.span
        layout
        transition={{ type: 'spring', stiffness: 500, damping: 32 }}
        className={`block w-6 h-6 rounded-full bg-white shadow-md ${checked ? 'ml-auto' : 'ml-0'}`}
      />
    </button>
  );
}

/* ---------------- SETTINGS SHEET ---------------- */
interface SettingsSheetProps {
  open: boolean;
  settings: AppSettings;
  progress: PlayerProgress;
  onClose: () => void;
  onUpdate: (patch: Partial<AppSettings>) => void;
  onResetProgress: () => void;
}

export function SettingsSheet({
  open,
  settings,
  progress,
  onClose,
  onUpdate,
  onResetProgress,
}: SettingsSheetProps) {
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    if (!open) setConfirmReset(false);
  }, [open]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 z-50 flex items-end justify-center bg-black/70 backdrop-blur-[3px]"
        >
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', stiffness: 360, damping: 34 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full rounded-t-[30px] bg-gradient-to-b from-[#21073E] to-[#0D0219] border-t border-x border-[#C44DFF]/60 shadow-[0_-12px_40px_rgba(160,0,255,0.35)] px-5 pt-3 pb-7"
          >
            <div className="w-10 h-1 rounded-full bg-white/30 mx-auto mb-4" aria-hidden="true" />

            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="font-display text-[20px] font-bold text-white">
                  App <span className="hub-gradient-text">Settings</span>
                </h3>
                <p className="text-[11.5px] text-[#CEB8EF]">
                  NEXA ARCADE · GameHub Preferences
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  arcadeAudio.playTap();
                  onClose();
                }}
                aria-label="Close settings"
                className="w-9 h-9 rounded-full bg-[#2E0B54] border border-[#C44DFF]/45 flex items-center justify-center text-white active:scale-95 transition-transform"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Balance & quick stats strip */}
            <div className="mb-4 grid grid-cols-2 gap-2.5 p-3 rounded-2xl bg-[#150428] border border-[#B000FF]/30">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#FFD85A] to-[#FF8800] flex items-center justify-center text-[#1B052C]">
                  <Coins className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-[10px] text-[#C8B2EB]">Coin Balance</div>
                  <div className="font-display text-[17px] font-extrabold tabular-nums text-white">
                    {progress.coins.toLocaleString()}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2.5 border-l border-[#B000FF]/20 pl-3">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#E22BFF] to-[#7A00FF] flex items-center justify-center text-white">
                  <Gamepad2 className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-[10px] text-[#C8B2EB]">Matches Played</div>
                  <div className="font-display text-[17px] font-extrabold tabular-nums text-white">
                    {progress.gamesPlayed}
                  </div>
                </div>
              </div>
            </div>

            {/* Toggles */}
            <div className="divide-y divide-[#B000FF]/20">
              <div className="flex items-center justify-between py-3 gap-3">
                <div className="flex items-center gap-3">
                  {settings.soundEnabled ? (
                    <Volume2 className="w-5 h-5 text-[#E56BFF]" />
                  ) : (
                    <VolumeX className="w-5 h-5 text-[#9C84C2]" />
                  )}
                  <div>
                    <div className="text-[14px] font-semibold text-white">Sound Effects</div>
                    <div className="text-[11px] text-[#BFA8E2]">Arcade taps, dice, slices & rewards</div>
                  </div>
                </div>
                <ToggleSwitch
                  checked={settings.soundEnabled}
                  label="Toggle sound effects"
                  onChange={() => {
                    const next = !settings.soundEnabled;
                    arcadeAudio.soundEnabled = next;
                    if (next) arcadeAudio.playTap();
                    onUpdate({ soundEnabled: next });
                  }}
                />
              </div>

              <div className="flex items-center justify-between py-3 gap-3">
                <div className="flex items-center gap-3">
                  <Vibrate className="w-5 h-5 text-[#E56BFF]" />
                  <div>
                    <div className="text-[14px] font-semibold text-white">Haptic Feedback</div>
                    <div className="text-[11px] text-[#BFA8E2]">Subtle touch vibrations on Android</div>
                  </div>
                </div>
                <ToggleSwitch
                  checked={settings.hapticsEnabled}
                  label="Toggle haptic feedback"
                  onChange={() => {
                    const next = !settings.hapticsEnabled;
                    arcadeAudio.hapticsEnabled = next;
                    arcadeAudio.playTap();
                    onUpdate({ hapticsEnabled: next });
                  }}
                />
              </div>

              <div className="flex items-center justify-between py-3 gap-3">
                <div className="flex items-center gap-3">
                  <Sparkles className="w-5 h-5 text-[#E56BFF]" />
                  <div>
                    <div className="text-[14px] font-semibold text-white">Ambient Animations</div>
                    <div className="text-[11px] text-[#BFA8E2]">Floating glow waves, rings & sparkles</div>
                  </div>
                </div>
                <ToggleSwitch
                  checked={settings.animationsEnabled}
                  label="Toggle ambient animations"
                  onChange={() => {
                    arcadeAudio.playTap();
                    onUpdate({ animationsEnabled: !settings.animationsEnabled });
                  }}
                />
              </div>

            </div>

            {/* Reset Progress */}
            <div className="mt-4 pt-3 border-t border-[#B000FF]/20">
              {!confirmReset ? (
                <button
                  type="button"
                  onClick={() => {
                    arcadeAudio.playTap();
                    setConfirmReset(true);
                  }}
                  className="w-full h-11 rounded-full bg-[#240845] border border-[#B000FF]/40 text-[13px] font-semibold text-[#EAD8FF] flex items-center justify-center gap-2 active:scale-[0.98] transition-transform"
                >
                  <RotateCcw className="w-4 h-4" />
                  Reset Coins & Daily Streak
                </button>
              ) : (
                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className="flex-1 h-11 rounded-full bg-[#240845] border border-[#B000FF]/40 text-[13px] font-semibold text-white"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      arcadeAudio.playLose();
                      onResetProgress();
                      setConfirmReset(false);
                    }}
                    className="flex-1 h-11 rounded-full bg-[#DC2626] text-[13px] font-bold text-white"
                  >
                    Confirm Reset
                  </button>
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* ---------------- DAILY REWARDS SHEET ---------------- */
interface DailyRewardsSheetProps {
  open: boolean;
  progress: PlayerProgress;
  claimedToday: boolean;
  onClose: () => void;
  onClaim: () => number;
}

export function DailyRewardsSheet({
  open,
  progress,
  claimedToday,
  onClose,
  onClaim,
}: DailyRewardsSheetProps) {
  const [justClaimed, setJustClaimed] = useState<number | null>(null);
  const [countdown, setCountdown] = useState('');

  useEffect(() => {
    if (!open) {
      setJustClaimed(null);
      return;
    }
    const updateTimer = () => {
      const now = new Date();
      const next = new Date(now);
      next.setHours(24, 0, 0, 0);
      const diff = Math.max(0, Math.floor((next.getTime() - now.getTime()) / 1000));
      const h = String(Math.floor(diff / 3600)).padStart(2, '0');
      const m = String(Math.floor((diff % 3600) / 60)).padStart(2, '0');
      const s = String(diff % 60).padStart(2, '0');
      setCountdown(`${h}:${m}:${s}`);
    };
    updateTimer();
    const id = window.setInterval(updateTimer, 1000);
    return () => window.clearInterval(id);
  }, [open]);

  const currentIdx = claimedToday
    ? (progress.streakDay + 6) % 7
    : progress.streakDay % 7;

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 z-50 flex items-end justify-center bg-black/72 backdrop-blur-[3px]"
        >
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', stiffness: 360, damping: 34 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full rounded-t-[30px] bg-gradient-to-b from-[#250746] to-[#0C0218] border-t border-x border-[#D45BFF]/65 shadow-[0_-14px_45px_rgba(190,0,255,0.4)] px-5 pt-3 pb-7"
          >
            <div className="w-10 h-1 rounded-full bg-white/30 mx-auto mb-3.5" aria-hidden="true" />

            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-3">
                <img
                  src="/assets/gamehub/daily_gift.png"
                  alt="Daily reward gift box"
                  referrerPolicy="no-referrer"
                  className="anim-gift-bounce w-12 h-12 object-contain drop-shadow-[0_0_12px_rgba(255,190,40,0.45)]"
                />
                <div>
                  <h3 className="font-display text-[20px] font-bold text-white">
                    Daily <span className="hub-gradient-text">Rewards</span>
                  </h3>
                  <p className="text-[11.5px] text-[#DEC9FF] tabular-nums">
                    Balance: <strong className="text-[#FFD85A]">{progress.coins.toLocaleString()}</strong> coins
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  arcadeAudio.playTap();
                  onClose();
                }}
                aria-label="Close daily rewards"
                className="w-9 h-9 rounded-full bg-[#2E0B54] border border-[#C44DFF]/45 flex items-center justify-center text-white active:scale-95 transition-transform"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {justClaimed !== null && (
              <motion.div
                initial={{ scale: 0.85, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="mb-3 py-2.5 px-3.5 rounded-2xl bg-gradient-to-r from-[#F000FF]/25 via-[#FFD85A]/20 to-[#8B00FF]/25 border border-[#FFD85A]/60 text-center text-[13px] font-bold text-[#FFE58F]"
              >
                +{justClaimed} Coins added to your arcade vault!
              </motion.div>
            )}

            {/* 7-day calendar */}
            <div className="grid grid-cols-4 gap-2 mb-4">
              {DAILY_REWARD_DAYS.map((item, idx) => {
                const isPast = claimedToday ? idx <= currentIdx : idx < currentIdx;
                const isToday = !claimedToday && idx === currentIdx;
                const isGrand = item.day === 7;
                return (
                  <div
                    key={item.day}
                    className={`relative rounded-2xl p-2.5 flex flex-col items-center justify-center text-center border transition-all ${
                      isGrand ? 'col-span-2 flex-row gap-3 px-4' : ''
                    } ${
                      isToday
                        ? 'bg-gradient-to-b from-[#4B0E86] to-[#240642] border-[#F048FF] shadow-[0_0_16px_rgba(240,0,255,0.5)]'
                        : isPast
                        ? 'bg-[#17052B]/80 border-[#8B00FF]/35 opacity-80'
                        : 'bg-[#130324] border-[#8B00FF]/25'
                    }`}
                  >
                    {isPast && (
                      <span className="absolute top-1.5 right-1.5 w-4 h-4 rounded-full bg-[#22C55E] flex items-center justify-center">
                        <Check className="w-2.5 h-2.5 text-[#09120A]" strokeWidth={3} />
                      </span>
                    )}
                    <div className={isGrand ? 'text-left' : ''}>
                      <div className="text-[10px] font-semibold text-[#D6C0FA]">
                        Day {item.day}
                      </div>
                      {isGrand && (
                        <div className="text-[10px] text-[#FFD85A] font-medium">
                          {item.label}
                        </div>
                      )}
                    </div>
                    <div className={`font-display font-extrabold tabular-nums text-[#FFD85A] ${isGrand ? 'text-[18px] ml-auto' : 'text-[14px] mt-1'}`}>
                      +{item.coins}
                    </div>
                  </div>
                );
              })}
            </div>

            {!claimedToday ? (
              <motion.button
                type="button"
                whileTap={{ scale: 0.96 }}
                onClick={() => {
                  const amount = onClaim();
                  if (amount > 0) setJustClaimed(amount);
                }}
                className="relative overflow-hidden w-full h-12 rounded-full claim-btn-surface font-display text-[16px] font-bold text-white flex items-center justify-center gap-1.5"
              >
                <span className="anim-shine pointer-events-none absolute inset-y-0 left-0 w-16 bg-gradient-to-r from-transparent via-white/40 to-transparent" />
                Claim Day {DAILY_REWARD_DAYS[currentIdx].day} (+{DAILY_REWARD_DAYS[currentIdx].coins} Coins)
              </motion.button>
            ) : (
              <div className="w-full h-12 rounded-full bg-[#1C0636] border border-[#B000FF]/45 flex items-center justify-center gap-2 text-[13px] font-semibold text-[#E2CEFF] tabular-nums">
                <Check className="w-4 h-4 text-[#4ADE80]" />
                Claimed Today · Next in {countdown}
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* ---------------- SEE ALL GAMES SHEET ---------------- */
interface SeeAllSheetProps {
  open: boolean;
  progress: PlayerProgress;
  onClose: () => void;
  onPlayGame: (id: GameId) => void;
}

export function SeeAllSheet({ open, progress, onClose, onPlayGame }: SeeAllSheetProps) {
  const [filter, setFilter] = useState<'All' | GameCategory>('All');
  const filtered =
    filter === 'All'
      ? POPULAR_GAMES
      : POPULAR_GAMES.filter((g) => g.category === filter);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 z-50 flex items-end justify-center bg-black/72 backdrop-blur-[3px]"
        >
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', stiffness: 360, damping: 34 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-h-[84%] flex flex-col rounded-t-[30px] bg-gradient-to-b from-[#220740] to-[#0A0214] border-t border-x border-[#C44DFF]/65 shadow-[0_-14px_45px_rgba(160,0,255,0.38)] px-4 pt-3 pb-5"
          >
            <div className="w-10 h-1 rounded-full bg-white/30 mx-auto mb-3 shrink-0" aria-hidden="true" />

            <div className="flex items-center justify-between mb-3 px-1 shrink-0">
              <h3 className="font-display text-[19px] font-bold text-white">
                All Popular <span className="hub-gradient-text">Games</span>
              </h3>
              <button
                type="button"
                onClick={() => {
                  arcadeAudio.playTap();
                  onClose();
                }}
                aria-label="Close all games"
                className="w-9 h-9 rounded-full bg-[#2E0B54] border border-[#C44DFF]/45 flex items-center justify-center text-white active:scale-95 transition-transform"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Category segmented buttons */}
            <div className="flex items-center gap-1.5 mb-3 px-1 shrink-0">
              {(['All', 'Board', 'Arcade', 'Puzzle'] as const).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    arcadeAudio.playTap();
                    setFilter(cat);
                  }}
                  className={`flex-1 py-1.5 rounded-full text-[12px] font-semibold transition-all whitespace-nowrap ${
                    filter === cat
                      ? 'bg-gradient-to-r from-[#E000FF] to-[#8B00FF] text-white shadow-[0_0_12px_rgba(224,0,255,0.45)]'
                      : 'bg-[#17052C] text-[#D1BCF2] border border-[#B000FF]/25'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {/* Scrollable game list */}
            <div className="custom-scroll flex-1 overflow-y-auto space-y-2.5 pr-0.5">
              {filtered.map((game) => {
                const best = progress.bestScores[game.id];
                return (
                  <motion.button
                    key={game.id}
                    type="button"
                    whileTap={{ scale: 0.97 }}
                    onClick={() => {
                      onClose();
                      onPlayGame(game.id);
                    }}
                    className="w-full flex items-center gap-3 p-2.5 rounded-[18px] bg-[#15042A]/95 border border-[#B000FF]/45 hover:border-[#F048FF] text-left transition-colors"
                  >
                    <div className="w-14 h-14 rounded-xl overflow-hidden bg-[#1D0738] border border-[#C44DFF]/45 shrink-0">
                      <img
                        src={game.image}
                        alt={game.name}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-display text-[15px] font-bold text-white truncate">
                        {game.name}
                      </div>
                      <div className="text-[11px] text-[#CEB8EF] truncate">{game.tagline}</div>
                      <div className="mt-0.5 text-[10.5px] text-[#E8C5FF]/85 tabular-nums">
                        {game.category} · +{game.rewardCoins} coins
                        {best !== undefined ? ` · Best ${best}` : ''}
                      </div>
                    </div>
                    <span className="shrink-0 flex items-center gap-1 px-3.5 h-9 rounded-full claim-btn-surface text-[12px] font-bold text-white whitespace-nowrap">
                      <Play className="w-3 h-3 fill-white" /> Play
                    </span>
                  </motion.button>
                );
              })}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* ---------------- COMING SOON NAV TABS ---------------- */
interface ComingSoonTabProps {
  tab: Exclude<NavTab, 'home'>;
  onGoHome: () => void;
}

const TAB_META: Record<
  Exclude<NavTab, 'home'>,
  { title: string; accent: string; desc: string; icon: typeof Gamepad2 }
> = {
  games: {
    title: 'Games',
    accent: 'Library',
    desc: 'Expanded arcade catalog, tournaments & multiplayer lobbies are launching in the next update.',
    icon: Gamepad2,
  },
  rewards: {
    title: 'Rewards',
    accent: 'Vault',
    desc: 'Spin wheels, mission milestones & redeem perks are coming soon right here.',
    icon: Trophy,
  },
  me: {
    title: 'Player',
    accent: 'Profile',
    desc: 'Custom avatars, badges, friend lists & rank history are coming soon.',
    icon: User,
  },
};

export function ComingSoonScreen({ tab, onGoHome }: ComingSoonTabProps) {
  const meta = TAB_META[tab];
  const Icon = meta.icon;

  return (
    <motion.div
      key={tab}
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
      className="relative z-10 flex-1 flex flex-col items-center justify-center px-7 text-center"
    >
      {/* Glowing floating emblem */}
      <div className="relative mb-6">
        <div
          className="anim-aura-pulse absolute -inset-6 rounded-full blur-[28px]"
          style={{
            background: 'radial-gradient(circle, rgba(240,0,255,0.48) 0%, rgba(139,0,255,0.18) 60%, transparent 80%)',
          }}
          aria-hidden="true"
        />
        <div className="anim-hero-float relative w-24 h-24 rounded-[28px] daily-card-frame flex items-center justify-center">
          <Icon className="w-11 h-11 text-white drop-shadow-[0_0_12px_rgba(240,0,255,0.85)]" />
        </div>
      </div>

      <p className="text-[12px] font-bold tracking-[0.18em] uppercase text-[#E86BFF] mb-1.5">
        Coming Soon
      </p>
      <h2 className="font-display text-[28px] font-extrabold text-white leading-tight">
        {meta.title} <span className="hub-gradient-text">{meta.accent}</span>
      </h2>
      <p className="mt-2.5 text-[13.5px] leading-relaxed text-[#D8C4F5] max-w-[270px]">
        {meta.desc}
      </p>

      <motion.button
        type="button"
        whileTap={{ scale: 0.96 }}
        onClick={onGoHome}
        className="relative overflow-hidden mt-7 px-7 h-12 rounded-full claim-btn-surface font-display text-[15px] font-bold text-white flex items-center gap-1.5"
      >
        <span className="anim-shine pointer-events-none absolute inset-y-0 left-0 w-14 bg-gradient-to-r from-transparent via-white/40 to-transparent" />
        <span>Back to Home</span>
        <ChevronRight className="w-4 h-4" />
      </motion.button>
    </motion.div>
  );
}
