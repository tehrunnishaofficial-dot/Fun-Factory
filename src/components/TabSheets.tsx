import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  X,
  Check,
  Crown,
  Trophy,
  Sparkles,
  LogOut,
  ShieldCheck,
  HelpCircle,
  Info,
  Play,
  Lock,
} from 'lucide-react';
import {
  AVATAR_PRESETS,
  POPULAR_GAMES,
  PlayerProfile,
  PlayerProgress,
  SAMPLE_LEADERBOARD,
  StoreRewardItem,
  computePlayerLevel,
  formatPlayTime,
} from '../data/games';
import { ProfileMenuAction } from './ProfileScreen';
import { arcadeAudio } from '../utils/audio';

function SheetBackdrop({
  open,
  onClose,
  title,
  accent,
  subtitle,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  accent?: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          onClick={onClose}
          className="absolute inset-0 z-50 bg-[#05010B]/80 backdrop-blur-[6px] flex items-end justify-center p-2.5"
        >
          <motion.div
            initial={{ y: 40, opacity: 0, scale: 0.97 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 36, opacity: 0, scale: 0.97 }}
            transition={{ type: 'spring', stiffness: 380, damping: 30 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-h-[82%] rounded-[24px] border border-[#C84BFF]/70 bg-gradient-to-b from-[#230743] via-[#140328] to-[#0B0217] shadow-[0_0_32px_rgba(176,0,255,0.45),inset_0_1px_1.5px_rgba(255,224,255,0.35)] flex flex-col overflow-hidden"
          >
            <div className="flex items-start justify-between gap-2 px-4 pt-3.5 pb-2.5 border-b border-[#9E2BFF]/28 shrink-0">
              <div className="min-w-0">
                <h3 className="font-display text-[17.5px] font-extrabold leading-tight truncate">
                  <span className="text-white">{title}</span>
                  {accent && <span className="hub-gradient-text"> {accent}</span>}
                </h3>
                {subtitle && (
                  <p className="text-[10.5px] text-[#D8C5F4] mt-0.5 truncate">{subtitle}</p>
                )}
              </div>
              <button
                type="button"
                onClick={() => {
                  arcadeAudio.playTap();
                  onClose();
                }}
                aria-label="Close dialog"
                className="w-8 h-8 rounded-full bg-[#2B0A50] border border-[#B845FF]/55 flex items-center justify-center text-[#EFE4FF] hover:text-white active:scale-90 transition-transform shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="no-scrollbar overflow-y-auto px-4 py-3.5">{children}</div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* -------------------------------------------------------------------------- */
/* 1. STORE REDEEM PREVIEW SHEET                                              */
/* -------------------------------------------------------------------------- */
export function StoreRedeemSheet({
  item,
  coins,
  onClose,
  onConfirm,
}: {
  item: StoreRewardItem | null;
  coins: number;
  onClose: () => void;
  onConfirm: (item: StoreRewardItem) => void;
}) {
  const canAfford = item ? coins >= item.priceCoins : false;

  return (
    <SheetBackdrop
      open={Boolean(item)}
      onClose={onClose}
      title="Rewards"
      accent="Preview"
      subtitle="Sample local store · No real-money value"
    >
      {item && (
        <div className="flex flex-col items-center text-center">
          <div className="w-[88px] h-[88px] rounded-[20px] bg-gradient-to-b from-[#3A0C6B] to-[#1A0433] border border-[#DF68FF]/65 shadow-[0_0_22px_rgba(215,0,255,0.45)] flex items-center justify-center p-3 mb-3">
            <img
              src={item.image}
              alt={item.name}
              draggable={false}
              referrerPolicy="no-referrer"
              className="w-full h-full object-contain drop-shadow-[0_4px_12px_rgba(240,0,255,0.45)]"
            />
          </div>

          <h4 className="font-display text-[19px] font-extrabold text-white">{item.name}</h4>
          <p className="text-[11.5px] text-[#E4D3FA] mt-0.5">{item.sampleGrant}</p>

          <div className="w-full mt-3.5 rounded-[14px] bg-[#100320]/90 border border-[#9E2BFF]/40 px-3.5 py-2.5 flex items-center justify-between text-[12px]">
            <span className="text-[#D4BEF5]">Sample Cost</span>
            <span className="font-display font-extrabold text-[#FFD84D] tabular-nums">
              {item.priceCoins.toLocaleString()} Coins
            </span>
          </div>
          <div className="w-full mt-2 rounded-[14px] bg-[#100320]/90 border border-[#9E2BFF]/30 px-3.5 py-2 flex items-center justify-between text-[11.5px]">
            <span className="text-[#D4BEF5]">Your Sample Balance</span>
            <span
              className={`font-display font-bold tabular-nums ${
                canAfford ? 'text-[#86EFAC]' : 'text-[#FCA5A5]'
              }`}
            >
              {coins.toLocaleString()} Coins
            </span>
          </div>

          <p className="text-[10px] text-[#C5AFE6]/90 mt-3 leading-relaxed">
            This is a local preview store using sample arcade coins. Redemptions update only your
            on-device profile and are not real-money purchases.
          </p>

          <div className="w-full grid grid-cols-2 gap-2.5 mt-4">
            <button
              type="button"
              onClick={() => {
                arcadeAudio.playTap();
                onClose();
              }}
              className="h-[40px] rounded-full bg-[#240844] border border-[#9E2BFF]/55 font-display text-[12.5px] font-bold text-[#EAD9FF] active:scale-95 transition-transform"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={!canAfford}
              onClick={() => {
                onConfirm(item);
                onClose();
              }}
              className={`h-[40px] rounded-full font-display text-[12.5px] font-bold text-white active:scale-95 transition-transform ${
                canAfford
                  ? 'games-card-play-btn'
                  : 'bg-[#2B1740] border border-white/15 text-white/45 cursor-not-allowed'
              }`}
            >
              {canAfford ? 'Preview Redeem' : 'Need More Coins'}
            </button>
          </div>
        </div>
      )}
    </SheetBackdrop>
  );
}

/* -------------------------------------------------------------------------- */
/* 2. WATCH AD VIDEO DEMO PREVIEW SHEET                                       */
/* -------------------------------------------------------------------------- */
export function WatchAdPreviewSheet({
  open,
  onClose,
  onComplete,
}: {
  open: boolean;
  onClose: () => void;
  onComplete: () => void;
}) {
  const [secondsLeft, setSecondsLeft] = useState(3);

  useEffect(() => {
    if (!open) {
      setSecondsLeft(3);
      return;
    }
    setSecondsLeft(3);
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(id);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [open]);

  return (
    <SheetBackdrop
      open={open}
      onClose={onClose}
      title="Video"
      accent="Preview"
      subtitle="Demo placeholder · No external ad network"
    >
      <div className="flex flex-col items-center text-center">
        <div className="relative w-full h-[138px] rounded-[18px] overflow-hidden border border-[#C84BFF]/60 bg-gradient-to-br from-[#340A62] via-[#1B0436] to-[#0E021C] flex flex-col items-center justify-center p-4">
          <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#F000FF] to-[#8B00FF] flex items-center justify-center shadow-[0_0_20px_rgba(240,0,255,0.65)] mb-2">
            {secondsLeft > 0 ? (
              <Play className="w-5 h-5 text-white ml-0.5" fill="currentColor" />
            ) : (
              <Check className="w-6 h-6 text-white" strokeWidth={3} />
            )}
          </div>
          <div className="font-display text-[14px] font-bold text-white">
            {secondsLeft > 0 ? 'Simulated Rewarded Spot' : 'Preview Complete!'}
          </div>
          <div className="text-[11px] text-[#E2D0FA] mt-0.5 tabular-nums">
            {secondsLeft > 0
              ? `Ready to claim +50 sample coins in ${secondsLeft}s…`
              : 'Tap below to claim +50 sample coins'}
          </div>

          <div className="w-full h-1.5 rounded-full bg-white/10 mt-3 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#F000FF] to-[#FFD84D] transition-all duration-700"
              style={{ width: `${((3 - secondsLeft) / 3) * 100}%` }}
            />
          </div>
        </div>

        <button
          type="button"
          disabled={secondsLeft > 0}
          onClick={() => {
            onComplete();
            onClose();
          }}
          className={`mt-4 w-full h-[42px] rounded-full font-display text-[13px] font-bold text-white transition-transform active:scale-95 ${
            secondsLeft === 0
              ? 'games-card-play-btn'
              : 'bg-[#2B1740] border border-white/15 text-white/50 cursor-not-allowed'
          }`}
        >
          {secondsLeft > 0 ? `Please wait (${secondsLeft}s)` : 'Claim +50 Sample Coins'}
        </button>
      </div>
    </SheetBackdrop>
  );
}

/* -------------------------------------------------------------------------- */
/* 3. PROFILE MENU & EDIT SHEETS                                              */
/* -------------------------------------------------------------------------- */
export function ProfileActionSheet({
  action,
  progress,
  onClose,
  onUpdateProfile,
  onLogout,
  onGoToRewards,
}: {
  action: ProfileMenuAction | null;
  progress: PlayerProgress;
  onClose: () => void;
  onUpdateProfile: (patch: Partial<PlayerProfile>) => void;
  onLogout: () => void;
  onGoToRewards: () => void;
}) {
  const [nameInput, setNameInput] = useState(progress.profile.username);
  const [bioInput, setBioInput] = useState(progress.profile.bio);
  const [avatarInput, setAvatarInput] = useState(progress.profile.avatarId);

  useEffect(() => {
    if (action === 'edit') {
      setNameInput(progress.profile.username);
      setBioInput(progress.profile.bio);
      setAvatarInput(progress.profile.avatarId);
    }
  }, [action, progress.profile]);

  const level = computePlayerLevel(progress);
  const currentStreak = Math.max(progress.streakDay, progress.lastClaimDate ? 1 : 0);

  const meta: Record<ProfileMenuAction, { title: string; accent?: string; subtitle?: string }> = {
    edit: { title: 'Edit', accent: 'Profile', subtitle: 'Saved locally on this device' },
    stats: { title: 'Your', accent: 'Stats', subtitle: 'Live on-device match breakdown' },
    achievements: {
      title: 'My',
      accent: 'Achievements',
      subtitle: 'Unlock badges by playing arcade games',
    },
    leaderboard: {
      title: 'Top',
      accent: 'Leaderboard',
      subtitle: 'Sample preview rankings',
    },
    wallet: {
      title: 'My',
      accent: 'Wallet',
      subtitle: 'Sample in-app balance · No real-money value',
    },
    support: { title: 'Help &', accent: 'Support', subtitle: 'Quick answers & tips' },
    about: { title: 'About', accent: 'App', subtitle: 'NEXA ARCADE — GameHub' },
    logout: { title: 'Log', accent: 'Out', subtitle: 'Reset current guest session' },
    pro: {
      title: 'Upgrade to',
      accent: 'Pro',
      subtitle: 'VIP preview · Coming soon',
    },
  };

  const currentMeta = action ? meta[action] : { title: '' };

  const achievements = [
    {
      id: 'first_game',
      title: 'First Match',
      desc: 'Play 1 arcade game',
      done: progress.gamesPlayed >= 1,
      progressText: `${Math.min(1, progress.gamesPlayed)}/1`,
    },
    {
      id: 'arcade_fan',
      title: 'Arcade Regular',
      desc: 'Play 5 total games',
      done: progress.gamesPlayed >= 5,
      progressText: `${Math.min(5, progress.gamesPlayed)}/5`,
    },
    {
      id: 'first_win',
      title: 'Victory Spark',
      desc: 'Win 1 match in any game',
      done: progress.totalWins >= 1,
      progressText: `${Math.min(1, progress.totalWins)}/1`,
    },
    {
      id: 'streak_starter',
      title: 'Daily Collector',
      desc: 'Claim a Daily Check-In reward',
      done: currentStreak >= 1,
      progressText: `${Math.min(1, currentStreak)}/1`,
    },
    {
      id: 'coin_vault',
      title: 'Coin Collector',
      desc: 'Hold 1,000 sample coins',
      done: progress.coins >= 1000,
      progressText: `${Math.min(1000, progress.coins)}/1000`,
    },
  ];

  const mergedLeaderboard = [
    ...SAMPLE_LEADERBOARD.map((r) => ({ ...r, isYou: false })),
    {
      rank: 0,
      name: progress.profile.username,
      level,
      wins: progress.totalWins,
      coins: progress.coins,
      isYou: true,
    },
  ]
    .sort((a, b) => b.coins - a.coins)
    .map((entry, idx) => ({ ...entry, rank: idx + 1 }));

  return (
    <SheetBackdrop
      open={Boolean(action)}
      onClose={onClose}
      title={currentMeta.title}
      accent={currentMeta.accent}
      subtitle={currentMeta.subtitle}
    >
      {action === 'edit' && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const cleanName = nameInput.trim().slice(0, 20) || 'Guest Player';
            const cleanBio = bioInput.trim().slice(0, 36) || 'Game On!';
            arcadeAudio.playClaim();
            onUpdateProfile({
              username: cleanName,
              bio: cleanBio,
              avatarId: avatarInput,
            });
            onClose();
          }}
          className="flex flex-col gap-3.5"
        >
          <div>
            <label className="block text-[11px] font-semibold text-[#E2D0FA] mb-2">
              Choose Avatar
            </label>
            <div className="grid grid-cols-4 gap-2">
              {AVATAR_PRESETS.map((preset) => {
                const selected = preset.id === avatarInput;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => {
                      arcadeAudio.playTap();
                      setAvatarInput(preset.id);
                    }}
                    className={`rounded-[14px] p-1.5 flex flex-col items-center gap-1 border transition-all ${
                      selected
                        ? 'bg-[#3A0C6B] border-[#F8A8FF] shadow-[0_0_14px_rgba(240,0,255,0.65)]'
                        : 'bg-[#120324] border-[#8B00FF]/40 hover:border-[#C84BFF]'
                    }`}
                  >
                    <div
                      className={`w-11 h-11 rounded-full overflow-hidden bg-gradient-to-br ${preset.gradient} border border-white/35`}
                    >
                      <img
                        src={preset.image}
                        alt={preset.label}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <span className="text-[8.8px] font-semibold text-[#EFE4FF] truncate max-w-full">
                      {preset.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label
              htmlFor="profile-username-input"
              className="block text-[11px] font-semibold text-[#E2D0FA] mb-1"
            >
              Display Name
            </label>
            <input
              id="profile-username-input"
              type="text"
              maxLength={20}
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              placeholder="Enter player name"
              className="w-full h-[40px] rounded-[12px] px-3 bg-[#100320] border border-[#A838FF]/60 text-[13px] text-white placeholder:text-white/35 focus:outline-none focus:border-[#F048FF]"
            />
          </div>

          <div>
            <label
              htmlFor="profile-bio-input"
              className="block text-[11px] font-semibold text-[#E2D0FA] mb-1"
            >
              Bio Tagline
            </label>
            <input
              id="profile-bio-input"
              type="text"
              maxLength={36}
              value={bioInput}
              onChange={(e) => setBioInput(e.target.value)}
              placeholder="Game On!"
              className="w-full h-[40px] rounded-[12px] px-3 bg-[#100320] border border-[#A838FF]/60 text-[13px] text-white placeholder:text-white/35 focus:outline-none focus:border-[#F048FF]"
            />
          </div>

          <button
            type="submit"
            className="games-card-play-btn mt-1 h-[42px] rounded-full font-display text-[13px] font-bold text-white active:scale-95 transition-transform"
          >
            Save Profile
          </button>
        </form>
      )}

      {action === 'stats' && (
        <div className="flex flex-col gap-3">
          <div className="grid grid-cols-2 gap-2">
            <div className="rounded-[14px] bg-[#120324] border border-[#9E2BFF]/40 p-2.5">
              <div className="text-[10px] text-[#D4BEF5]">Level</div>
              <div className="font-display text-[18px] font-extrabold text-white tabular-nums">
                Lv. {level}
              </div>
            </div>
            <div className="rounded-[14px] bg-[#120324] border border-[#9E2BFF]/40 p-2.5">
              <div className="text-[10px] text-[#D4BEF5]">Total Wins</div>
              <div className="font-display text-[18px] font-extrabold text-[#FFD84D] tabular-nums">
                {progress.totalWins}
              </div>
            </div>
            <div className="rounded-[14px] bg-[#120324] border border-[#9E2BFF]/40 p-2.5">
              <div className="text-[10px] text-[#D4BEF5]">Games Played</div>
              <div className="font-display text-[18px] font-extrabold text-white tabular-nums">
                {progress.gamesPlayed}
              </div>
            </div>
            <div className="rounded-[14px] bg-[#120324] border border-[#9E2BFF]/40 p-2.5">
              <div className="text-[10px] text-[#D4BEF5]">Play Time</div>
              <div className="font-display text-[18px] font-extrabold text-[#E88CFF] tabular-nums">
                {formatPlayTime(progress.playTimeMinutes)}
              </div>
            </div>
          </div>

          <div className="text-[11px] font-bold text-[#EFE4FF] mt-1">Best Scores by Game</div>
          <div className="rounded-[14px] border border-[#9E2BFF]/35 bg-[#100320]/85 divide-y divide-[#9E2BFF]/20">
            {POPULAR_GAMES.map((g) => (
              <div key={g.id} className="flex items-center justify-between px-3 py-2 text-[12px]">
                <div className="flex items-center gap-2 min-w-0">
                  <img
                    src={g.image}
                    alt={g.name}
                    referrerPolicy="no-referrer"
                    className="w-6 h-6 rounded-md object-cover border border-white/20 shrink-0"
                  />
                  <span className="font-semibold text-white truncate">{g.name}</span>
                </div>
                <span className="font-display font-bold text-[#E59BFF] tabular-nums">
                  {progress.bestScores[g.id] ?? 0}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {action === 'achievements' && (
        <div className="flex flex-col gap-2">
          {achievements.map((a) => (
            <div
              key={a.id}
              className={`rounded-[14px] px-3 py-2.5 border flex items-center justify-between gap-2.5 ${
                a.done
                  ? 'bg-[#2C0B4E]/90 border-[#F048FF]/70 shadow-[0_0_12px_rgba(240,0,255,0.22)]'
                  : 'bg-[#110322]/90 border-[#8B00FF]/35'
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                    a.done
                      ? 'bg-gradient-to-br from-[#FFD84D] to-[#D97706] text-[#2A0E00]'
                      : 'bg-[#21073C] text-[#B89CE0]'
                  }`}
                >
                  {a.done ? <Check className="w-4 h-4" strokeWidth={3} /> : <Lock className="w-3.5 h-3.5" />}
                </div>
                <div className="min-w-0">
                  <div className="font-display text-[12.5px] font-bold text-white truncate">
                    {a.title}
                  </div>
                  <div className="text-[10px] text-[#D8C5F4] truncate">{a.desc}</div>
                </div>
              </div>
              <span
                className={`text-[10px] font-bold tabular-nums shrink-0 ${
                  a.done ? 'text-[#86EFAC]' : 'text-[#D8C5F4]'
                }`}
              >
                {a.done ? 'Unlocked' : a.progressText}
              </span>
            </div>
          ))}
        </div>
      )}

      {action === 'leaderboard' && (
        <div className="flex flex-col gap-2">
          {mergedLeaderboard.map((row) => (
            <div
              key={`${row.name}-${row.isYou ? 'you' : row.rank}`}
              className={`rounded-[14px] px-3 py-2 border flex items-center justify-between gap-2 ${
                row.isYou
                  ? 'bg-[#360C64] border-[#F680FF] shadow-[0_0_14px_rgba(240,0,255,0.35)]'
                  : 'bg-[#120324]/90 border-[#8B00FF]/35'
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span
                  className={`w-6 text-center font-display text-[12.5px] font-extrabold tabular-nums ${
                    row.rank === 1
                      ? 'text-[#FFD84D]'
                      : row.rank === 2
                      ? 'text-[#E2E8F0]'
                      : row.rank === 3
                      ? 'text-[#FDBA74]'
                      : 'text-[#C8B2EB]'
                  }`}
                >
                  #{row.rank}
                </span>
                <div className="min-w-0">
                  <div className="font-display text-[12.5px] font-bold text-white truncate">
                    {row.name} {row.isYou && <span className="text-[#F59BFF]">(You)</span>}
                  </div>
                  <div className="text-[9.5px] text-[#D4BEF5] tabular-nums">
                    Lv. {row.level} · {row.wins} Wins
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <Trophy className="w-3.5 h-3.5 text-[#FFD84D]" />
                <span className="font-display text-[12px] font-bold text-white tabular-nums">
                  {row.coins.toLocaleString()}
                </span>
              </div>
            </div>
          ))}
          <p className="text-[10px] text-center text-[#C4AEE5] mt-1">
            Sample players shown for preview. Live online rankings are not connected yet.
          </p>
        </div>
      )}

      {action === 'wallet' && (
        <div className="flex flex-col gap-3">
          <div className="grid grid-cols-2 gap-2.5">
            <div className="rounded-[16px] bg-gradient-to-b from-[#330A5E] to-[#17032E] border border-[#D45CFF]/55 p-3 flex items-center gap-2.5">
              <img
                src="/assets/gamehub/rw_store_coins.png"
                alt="Coins"
                referrerPolicy="no-referrer"
                className="w-9 h-9 object-contain shrink-0"
              />
              <div>
                <div className="font-display text-[17px] font-extrabold text-white tabular-nums">
                  {progress.coins.toLocaleString()}
                </div>
                <div className="text-[10px] text-[#D8C5F4]">Sample Coins</div>
              </div>
            </div>
            <div className="rounded-[16px] bg-gradient-to-b from-[#2B0A5A] to-[#14032C] border border-[#8B5CFF]/55 p-3 flex items-center gap-2.5">
              <img
                src="/assets/gamehub/rw_store_diamond.png"
                alt="Diamonds"
                referrerPolicy="no-referrer"
                className="w-9 h-9 object-contain shrink-0"
              />
              <div>
                <div className="font-display text-[17px] font-extrabold text-white tabular-nums">
                  {progress.diamonds.toLocaleString()}
                </div>
                <div className="text-[10px] text-[#D8C5F4]">Sample Diamonds</div>
              </div>
            </div>
          </div>

          <div className="rounded-[14px] bg-[#100320] border border-[#9E2BFF]/35 p-3 text-[11px] text-[#DECFF6] leading-relaxed flex items-start gap-2">
            <ShieldCheck className="w-4 h-4 text-[#E66BFF] shrink-0 mt-0.5" />
            <span>
              Balances are stored locally on your device for gameplay progress and store previews.
              Coins and diamonds carry no real-money value and cannot be withdrawn.
            </span>
          </div>

          <button
            type="button"
            onClick={() => {
              arcadeAudio.playTap();
              onClose();
              onGoToRewards();
            }}
            className="games-card-play-btn h-[40px] rounded-full font-display text-[12.5px] font-bold text-white active:scale-95 transition-transform"
          >
            Open Rewards Tab
          </button>
        </div>
      )}

      {action === 'support' && (
        <div className="flex flex-col gap-2.5 text-[11.5px] text-[#E4D5FA]">
          <div className="rounded-[14px] bg-[#120324] border border-[#9E2BFF]/35 p-3">
            <div className="font-display font-bold text-white flex items-center gap-1.5 mb-1">
              <HelpCircle className="w-3.5 h-3.5 text-[#E879FF]" />
              How do I earn coins?
            </div>
            Play any of the 8 built-in games, claim your Daily Check-In streak, or complete Daily
            Tasks on the Rewards tab.
          </div>
          <div className="rounded-[14px] bg-[#120324] border border-[#9E2BFF]/35 p-3">
            <div className="font-display font-bold text-white flex items-center gap-1.5 mb-1">
              <HelpCircle className="w-3.5 h-3.5 text-[#E879FF]" />
              Where is my profile saved?
            </div>
            Your display name, avatar, bio, scores, and sample balances are saved in your browser on
            this device.
          </div>
          <div className="rounded-[14px] bg-[#120324] border border-[#9E2BFF]/35 p-3">
            <div className="font-display font-bold text-white flex items-center gap-1.5 mb-1">
              <HelpCircle className="w-3.5 h-3.5 text-[#E879FF]" />
              Audio or motion preferences
            </div>
            Tap the top-right Settings gear to toggle sound effects, haptic feedback, and ambient
            animations anytime.
          </div>
        </div>
      )}

      {action === 'about' && (
        <div className="flex flex-col items-center text-center gap-2.5">
          <img
            src="/assets/gamehub/logo_controller.png"
            alt="NEXA ARCADE logo"
            referrerPolicy="no-referrer"
            className="w-20 h-16 object-contain drop-shadow-[0_0_16px_rgba(215,0,255,0.65)]"
          />
          <div>
            <div className="font-display text-[18px] font-extrabold text-white">
              NEXA <span className="hub-gradient-text">ARCADE</span>
            </div>
            <div className="text-[11px] text-[#D8C5F4]">GameHub · Version 1.0.0</div>
          </div>
          <div className="w-full rounded-[14px] bg-[#120324] border border-[#9E2BFF]/35 p-3 text-[11px] text-[#E0CFF8] leading-relaxed flex items-start gap-2 text-left">
            <Info className="w-4 h-4 text-[#E66BFF] shrink-0 mt-0.5" />
            <span>
              All-in-one portrait mobile arcade featuring 8 playable classics: Ludo, Carrom, 8 Ball
              Pool, Fruit Cutting, Candy Crush, Tic Tac Toe, Bubble Shooter, and Chess.
            </span>
          </div>
        </div>
      )}

      {action === 'logout' && (
        <div className="flex flex-col items-center text-center gap-3">
          <div className="w-12 h-12 rounded-full bg-[#3B0A1E] border border-[#FF4D6D]/60 flex items-center justify-center text-[#FF4D6D]">
            <LogOut className="w-5 h-5" />
          </div>
          <p className="text-[12px] text-[#E8D8FC] leading-relaxed">
            Signing out resets your local guest profile and creates a new Player ID. Local best
            scores and sample balances will return to defaults.
          </p>
          <div className="w-full grid grid-cols-2 gap-2.5 mt-1">
            <button
              type="button"
              onClick={() => {
                arcadeAudio.playTap();
                onClose();
              }}
              className="h-[40px] rounded-full bg-[#240844] border border-[#9E2BFF]/55 font-display text-[12.5px] font-bold text-[#EAD9FF] active:scale-95 transition-transform"
            >
              Stay Signed In
            </button>
            <button
              type="button"
              onClick={() => {
                arcadeAudio.playTap();
                onLogout();
                onClose();
              }}
              className="h-[40px] rounded-full bg-gradient-to-r from-[#E11D48] to-[#9F1239] border border-[#FDA4AF]/45 font-display text-[12.5px] font-bold text-white active:scale-95 transition-transform"
            >
              Sign Out
            </button>
          </div>
        </div>
      )}

      {action === 'pro' && (
        <div className="flex flex-col items-center text-center gap-3">
          <img
            src="/assets/gamehub/profile_vip_crown.png"
            alt="VIP Crown"
            referrerPolicy="no-referrer"
            className="w-20 h-16 object-contain drop-shadow-[0_0_16px_rgba(255,210,50,0.6)]"
          />
          <div>
            <div className="font-display text-[18px] font-extrabold text-white">
              NEXA <span className="text-[#FFD84D]">Pro VIP</span>
            </div>
            <div className="text-[11px] text-[#E0CFF8] mt-0.5">
              Coming Soon — In-app billing is not connected yet.
            </div>
          </div>

          <div className="w-full rounded-[14px] bg-[#120324] border border-[#FFD84D]/35 p-3 text-left flex flex-col gap-2 text-[11.5px] text-[#EFE4FF]">
            <div className="flex items-center gap-2">
              <Crown className="w-3.5 h-3.5 text-[#FFD84D] shrink-0" />
              <span>Exclusive VIP avatar frames &amp; themes</span>
            </div>
            <div className="flex items-center gap-2">
              <Sparkles className="w-3.5 h-3.5 text-[#F080FF] shrink-0" />
              <span>Bonus daily check-in multipliers</span>
            </div>
            <div className="flex items-center gap-2">
              <Trophy className="w-3.5 h-3.5 text-[#FFD84D] shrink-0" />
              <span>Early access to upcoming arcade tournaments</span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              arcadeAudio.playTap();
              onClose();
            }}
            className="w-full h-[40px] rounded-full bg-[#2B0C4E] border border-[#D45CFF]/60 font-display text-[12.5px] font-bold text-white active:scale-95 transition-transform"
          >
            Got It
          </button>
        </div>
      )}
    </SheetBackdrop>
  );
}
