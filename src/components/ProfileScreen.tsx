import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { ChevronRight, Copy, Check, Pencil } from 'lucide-react';
import {
  AVATAR_PRESETS,
  PlayerProgress,
  computePlayerLevel,
  formatPlayTime,
} from '../data/games';
import { arcadeAudio } from '../utils/audio';

export type ProfileMenuAction =
  | 'edit'
  | 'stats'
  | 'achievements'
  | 'leaderboard'
  | 'wallet'
  | 'support'
  | 'about'
  | 'logout'
  | 'pro';

interface ProfileScreenProps {
  progress: PlayerProgress;
  gearSpin: number;
  onOpenSettings: () => void;
  onAction: (action: ProfileMenuAction) => void;
  onCopyId: (playerId: string) => void;
}

function useAnimatedNumber(target: number, duration = 520): number {
  const [val, setVal] = useState(0);
  useEffect(() => {
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setVal(Math.round(target * eased));
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, duration]);
  return val;
}

function PurpleHeart({ className = 'w-3 h-3' }: { className?: string }) {
  return (
    <svg
      className={`${className} inline-block shrink-0 drop-shadow-[0_0_6px_rgba(220,0,255,0.85)]`}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M12 20.6C12 20.6 3.5 15.2 3.5 9.1C3.5 6.2 5.7 4 8.4 4C10.1 4 11.4 4.9 12 6.2C12.6 4.9 13.9 4 15.6 4C18.3 4 20.5 6.2 20.5 9.1C20.5 15.2 12 20.6 12 20.6Z"
        fill="#E038FF"
      />
    </svg>
  );
}

export function ProfileScreen({
  progress,
  gearSpin,
  onOpenSettings,
  onAction,
  onCopyId,
}: ProfileScreenProps) {
  const [copied, setCopied] = useState(false);

  const level = computePlayerLevel(progress);
  const avatarPreset =
    AVATAR_PRESETS.find((a) => a.id === progress.profile.avatarId) ?? AVATAR_PRESETS[0];

  const animCoins = useAnimatedNumber(progress.coins, 560);
  const animDiamonds = useAnimatedNumber(progress.diamonds, 520);
  const animWins = useAnimatedNumber(progress.totalWins, 480);
  const animGames = useAnimatedNumber(progress.gamesPlayed, 500);
  const animStreak = useAnimatedNumber(
    Math.max(progress.streakDay, progress.lastClaimDate ? 1 : 0),
    420
  );

  const handleCopy = () => {
    arcadeAudio.playTap();
    onCopyId(progress.profile.playerId);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <motion.div
      key="profile-screen"
      initial={{ opacity: 0, x: 14 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -14 }}
      transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
      className="relative z-10 flex-1 flex flex-col min-h-0 overflow-hidden"
    >
      {/* Header matching attached Me / My Profile reference */}
      <header className="relative z-20 flex items-center justify-between px-4 pt-1 pb-1 shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <motion.div
            whileTap={{ scale: 0.92 }}
            className="anim-logo-float relative w-[68px] h-[58px] -ml-1 shrink-0 flex items-center justify-center"
          >
            <img
              src="./assets/gamehub/logo_controller.png"
              alt="Glowing purple gaming controller logo with gold crown"
              draggable={false}
              referrerPolicy="no-referrer"
              className="w-full h-full object-contain drop-shadow-[0_0_14px_rgba(210,0,255,0.68)]"
            />
          </motion.div>

          <div className="flex flex-col justify-center min-w-0 -mt-0.5">
            <h1 className="font-display text-[29px] sm:text-[30.5px] font-extrabold leading-[1.02] tracking-[-0.025em] whitespace-nowrap select-none">
              <span className="text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.45)]">My </span>
              <span className="hub-gradient-text">Profile</span>
            </h1>
            <p className="mt-0.5 flex items-center gap-1 text-[11px] sm:text-[11.5px] font-medium text-[#EFE6FF] whitespace-nowrap select-none">
              <span>Play</span>
              <span className="text-[#D44AFF] text-[9px]" aria-hidden="true">•</span>
              <span>Grow</span>
              <span className="text-[#D44AFF] text-[9px]" aria-hidden="true">•</span>
              <span>Enjoy</span>
              <PurpleHeart className="w-[11px] h-[11px] ml-0.5" />
            </p>
          </div>
        </div>

        <motion.button
          type="button"
          whileTap={{ scale: 0.9 }}
          onClick={() => {
            arcadeAudio.playTap();
            onOpenSettings();
          }}
          aria-label="Open settings"
          className="relative w-[40px] h-[40px] rounded-full flex items-center justify-center shrink-0 border border-[#A438FF]/75 bg-[#1B0635]/85 shadow-[0_0_16px_rgba(148,0,255,0.45),inset_0_1px_2px_rgba(255,215,255,0.28)] hover:border-[#F048FF] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F000FF]"
        >
          <motion.svg
            animate={{ rotate: gearSpin }}
            transition={{ type: 'spring', stiffness: 260, damping: 20 }}
            className="w-[20px] h-[20px] text-white"
            viewBox="0 0 24 24"
            fill="currentColor"
            aria-hidden="true"
          >
            <path d="M19.43 12.98c.04-.32.07-.64.07-.98s-.03-.66-.07-.98l2.11-1.65c.19-.15.24-.42.12-.64l-2-3.46a.5.5 0 0 0-.61-.22l-2.49 1c-.52-.4-1.08-.73-1.69-.98l-.38-2.65A.49.49 0 0 0 14 2h-4a.49.49 0 0 0-.49.42l-.38 2.65c-.61.25-1.17.59-1.69.98l-2.49-1a.49.49 0 0 0-.61.22l-2 3.46c-.13.22-.07.49.12.64l2.11 1.65c-.04.32-.07.65-.07.98s.03.66.07.98l-2.11 1.65c-.19.15-.24.42-.12.64l2 3.46c.12.22.39.3.61.22l2.49-1c.52.4 1.08.73 1.69.98l.38 2.65c.05.24.25.42.49.42h4c.24 0 .44-.18.49-.42l.38-2.65c.61-.25 1.17-.59 1.69-.98l2.49 1c.23.09.49 0 .61-.22l2-3.46c.12-.22.07-.49-.12-.64l-2.11-1.65zM12 15.5A3.5 3.5 0 1 1 12 8.5a3.5 3.5 0 0 1 0 7z" />
          </motion.svg>
        </motion.button>
      </header>

      {/* Scrollable Body (fits cleanly on portrait Android screen!) */}
      <div className="no-scrollbar relative z-10 flex-1 overflow-y-auto px-3 pt-1.5 pb-1 flex flex-col gap-[8px] min-h-0">
        {/* 1. PLAYER PROFILE CARD */}
        <section
          className="neon-panel-card relative rounded-[22px] px-3 pt-2.5 pb-2.5 shrink-0"
          aria-label="Player Profile Card"
        >
          {/* Top-left bright neon specular rim */}
          <span
            className="pointer-events-none absolute top-0 left-6 right-[42%] h-[1.4px] bg-gradient-to-r from-white/80 via-[#F09BFF]/45 to-transparent"
            aria-hidden="true"
          />

          <div className="flex items-center gap-3">
            {/* Circular Glowing Floating Avatar + Edit button */}
            <div className="relative shrink-0 -mt-3">
              <div className="anim-avatar-pulse anim-card-float w-[82px] h-[82px] rounded-full p-[3px] bg-gradient-to-br from-[#FF8CFF] via-[#D400FF] to-[#7A00FF]">
                <div className={`w-full h-full rounded-full overflow-hidden bg-gradient-to-br ${avatarPreset.gradient} flex items-center justify-center`}>
                  <img
                    src={avatarPreset.image}
                    alt={`${progress.profile.username} avatar`}
                    draggable={false}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>

              {/* Tiny decorative 4-point sparkles beside avatar */}
              <svg className="anim-sparkle pointer-events-none absolute -right-1 top-1 w-2.5 h-2.5" viewBox="0 0 24 24" fill="#F5B8FF" aria-hidden="true">
                <path d="M12 1L14.5 9.5L23 12L14.5 14.5L12 23L9.5 14.5L1 12L9.5 9.5L12 1Z" />
              </svg>

              <motion.button
                type="button"
                whileTap={{ scale: 0.88 }}
                onClick={() => {
                  arcadeAudio.playTap();
                  onAction('edit');
                }}
                aria-label="Edit profile"
                className="absolute -bottom-[2px] -right-[2px] w-[26px] h-[26px] rounded-full bg-[#1C0636] border-[1.6px] border-[#E048FF] shadow-[0_0_10px_rgba(240,0,255,0.75)] flex items-center justify-center text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                <Pencil className="w-[11px] h-[11px]" strokeWidth={2.6} />
              </motion.button>
            </div>

            {/* Right User Info */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-1.5 min-w-0">
                <h2 className="font-display text-[17.5px] font-extrabold text-white tracking-[-0.02em] truncate">
                  {progress.profile.username}
                </h2>
                {progress.profile.hasCrownBadge && (
                  <svg
                    className="w-[16px] h-[14px] shrink-0 drop-shadow-[0_0_6px_rgba(240,0,255,0.8)]"
                    viewBox="0 0 24 20"
                    fill="none"
                    aria-hidden="true"
                  >
                    <path
                      d="M2 6L7.5 11L12 3L16.5 11L22 6L19.5 17H4.5L2 6Z"
                      fill="url(#pinkCrownGrad)"
                      stroke="#FFD6FF"
                      strokeWidth="0.9"
                    />
                    <defs>
                      <linearGradient id="pinkCrownGrad" x1="12" y1="3" x2="12" y2="17" gradientUnits="userSpaceOnUse">
                        <stop offset="0%" stopColor="#FFE0FF" />
                        <stop offset="50%" stopColor="#E945FF" />
                        <stop offset="100%" stopColor="#9400FF" />
                      </linearGradient>
                    </defs>
                  </svg>
                )}
                <span className="shrink-0 px-2 py-[2px] rounded-full bg-gradient-to-r from-[#D526FF] to-[#8600FF] border border-white/40 shadow-[0_0_10px_rgba(213,38,255,0.6)] font-display text-[9.5px] font-bold text-white tabular-nums whitespace-nowrap">
                  Lv. {level}
                </span>
              </div>

              {/* Player ID + Copy */}
              <div className="mt-0.5 flex items-center gap-1.5 text-[11px] text-[#E6D7FA] tabular-nums">
                <span className="truncate">Player ID: {progress.profile.playerId}</span>
                <button
                  type="button"
                  onClick={handleCopy}
                  aria-label="Copy Player ID"
                  className="p-0.5 rounded text-[#E580FF] hover:text-white active:scale-90 transition-all shrink-0"
                >
                  {copied ? (
                    <Check className="w-3.5 h-3.5 text-[#4ADE80]" strokeWidth={2.8} />
                  ) : (
                    <Copy className="w-3 h-3" />
                  )}
                </button>
              </div>

              {/* Bio box (opens Edit Profile on tap) */}
              <button
                type="button"
                onClick={() => {
                  arcadeAudio.playTap();
                  onAction('edit');
                }}
                className="mt-1.5 w-full h-[25px] rounded-full px-3 bg-[#260A46]/85 border border-[#B000FF]/35 hover:border-[#E048FF]/70 flex items-center gap-1.5 text-[10.8px] font-medium text-[#F2E8FF] text-left transition-colors truncate"
              >
                <span className="truncate">{progress.profile.bio || 'Tap to add bio'}</span>
                <svg className="w-3.5 h-3.5 text-[#C9A0FF] shrink-0" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M6.8 7.5C4.8 7.5 3.2 9.1 2.9 11.2L2.3 15C2.1 16.6 3.3 17.8 4.8 17.8C5.9 17.8 6.8 17.2 7.3 16.2L8.2 14.7H15.8L16.7 16.2C17.2 17.2 18.1 17.8 19.2 17.8C20.7 17.8 21.9 16.6 21.7 15L21.1 11.2C20.8 9.1 19.2 7.5 17.2 7.5H6.8Z" />
                </svg>
              </button>
            </div>
          </div>

          {/* Horizontal glowing hairline */}
          <div
            className="my-2.5 h-[1px] w-full bg-gradient-to-r from-transparent via-[#C64DFF]/45 to-transparent"
            aria-hidden="true"
          />

          {/* 3-Column Balances Strip */}
          <div className="grid grid-cols-3 items-center divide-x divide-[#B845FF]/30">
            <button
              type="button"
              onClick={() => {
                arcadeAudio.playTap();
                onAction('wallet');
              }}
              className="flex items-center justify-center gap-2 px-1 active:scale-95 transition-transform"
            >
              <img
                src="./assets/gamehub/rw_store_coins.png"
                alt="Coins"
                draggable={false}
                referrerPolicy="no-referrer"
                className="w-[26px] h-[24px] object-contain shrink-0 drop-shadow-[0_0_8px_rgba(255,210,60,0.45)]"
              />
              <div className="text-left leading-tight">
                <div className="font-display text-[13.5px] font-extrabold text-white tabular-nums">
                  {animCoins.toLocaleString()}
                </div>
                <div className="text-[9px] text-[#D7C3F5]">Coins</div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => {
                arcadeAudio.playTap();
                onAction('wallet');
              }}
              className="flex items-center justify-center gap-2 px-1 active:scale-95 transition-transform"
            >
              <img
                src="./assets/gamehub/rw_store_diamond.png"
                alt="Diamonds"
                draggable={false}
                referrerPolicy="no-referrer"
                className="anim-diamond-float w-[25px] h-[23px] object-contain shrink-0 drop-shadow-[0_0_8px_rgba(56,189,248,0.5)]"
              />
              <div className="text-left leading-tight">
                <div className="font-display text-[13.5px] font-extrabold text-white tabular-nums">
                  {animDiamonds.toLocaleString()}
                </div>
                <div className="text-[9px] text-[#D7C3F5]">Diamonds</div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => {
                arcadeAudio.playTap();
                onAction('stats');
              }}
              className="flex items-center justify-center gap-1.5 px-1 active:scale-95 transition-transform"
            >
              <img
                src="./assets/gamehub/profile_trophy.png"
                alt="Total Wins"
                draggable={false}
                referrerPolicy="no-referrer"
                className="w-[24px] h-[24px] object-contain shrink-0 drop-shadow-[0_0_8px_rgba(255,200,40,0.5)]"
              />
              <div className="text-left leading-tight">
                <div className="font-display text-[13.5px] font-extrabold text-white tabular-nums">
                  {animWins}
                </div>
                <div className="text-[9px] text-[#D7C3F5] whitespace-nowrap">Total Wins</div>
              </div>
            </button>
          </div>
        </section>

        {/* 2. YOUR STATS CARD */}
        <section
          className="neon-panel-card rounded-[18px] px-3 pt-2 pb-2.5 shrink-0"
          aria-label="Your Stats"
        >
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-1.5">
              <svg className="w-[15px] h-[15px] text-[#E66BFF]" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <rect x="3" y="13" width="4" height="8" rx="1.2" opacity="0.7" />
                <rect x="10" y="8" width="4" height="13" rx="1.2" opacity="0.88" />
                <rect x="17" y="4" width="4" height="17" rx="1.2" />
              </svg>
              <h2 className="font-display text-[14px] font-bold text-white">Your Stats</h2>
            </div>

            <button
              type="button"
              onClick={() => {
                arcadeAudio.playTap();
                onAction('stats');
              }}
              className="flex items-center gap-0.5 text-[10px] font-medium text-[#E5D6FC] hover:text-white whitespace-nowrap"
            >
              <span>View Details</span>
              <ChevronRight className="w-3 h-3" />
            </button>
          </div>

          <div className="grid grid-cols-4 divide-x divide-[#B845FF]/25 text-center">
            <div className="flex flex-col items-center px-1">
              <svg className="anim-card-float w-[18px] h-[18px] text-[#E69BFF] mb-0.5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M6.6 7.5C4.5 7.5 2.8 9.2 2.4 11.4L1.8 15.2C1.6 16.9 2.9 18.2 4.5 18.2C5.7 18.2 6.7 17.5 7.2 16.4L8.1 14.9H15.9L16.8 16.4C17.3 17.5 18.3 18.2 19.5 18.2C21.1 18.2 22.4 16.9 22.2 15.2L21.6 11.4C21.2 9.2 19.5 7.5 17.4 7.5H6.6Z" />
              </svg>
              <span className="font-display text-[13.5px] font-extrabold text-white tabular-nums leading-tight">
                {animGames}
              </span>
              <span className="text-[8.2px] text-[#D7C3F5] whitespace-nowrap mt-[1px]">Games Played</span>
            </div>

            <div className="flex flex-col items-center px-1">
              <svg className="anim-card-float w-[17px] h-[17px] text-[#D68BFF] mb-0.5" style={{ animationDelay: '0.3s' }} viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <circle cx="12" cy="12" r="8.5" stroke="currentColor" strokeWidth="2.1" />
                <path d="M12 7.5V12.2L15 14" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" />
              </svg>
              <span className="font-display text-[13.5px] font-extrabold text-white tabular-nums leading-tight whitespace-nowrap">
                {formatPlayTime(progress.playTimeMinutes)}
              </span>
              <span className="text-[8.2px] text-[#D7C3F5] whitespace-nowrap mt-[1px]">Play Time</span>
            </div>

            <div className="flex flex-col items-center px-1">
              <svg className="anim-card-float w-[17px] h-[17px] mb-0.5" style={{ animationDelay: '0.6s' }} viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M12.6 2.5C12.6 2.5 18 6.8 18 12.2C18 16.8 15.2 20.5 12 20.5C8.5 20.5 6 17.2 6 13.4C6 10 8 7.5 9.6 6C9.5 7.4 10 8.8 10.8 9.6C10.4 7.1 11.2 4.3 12.6 2.5Z" fill="#FF8C24" />
                <path d="M12 12.5C12 12.5 14.5 14.4 14.5 16.8C14.5 18.4 13.4 19.5 12 19.5C10.6 19.5 9.5 18.4 9.5 16.8C9.5 15.2 10.6 13.7 12 12.5Z" fill="#FFE066" />
              </svg>
              <span className="font-display text-[13.5px] font-extrabold text-white tabular-nums leading-tight">
                {animStreak}
              </span>
              <span className="text-[8.2px] text-[#D7C3F5] whitespace-nowrap mt-[1px]">Day Streak</span>
            </div>

            <div className="flex flex-col items-center px-1">
              <svg className="anim-card-float w-[17px] h-[17px] mb-0.5" style={{ animationDelay: '0.9s' }} viewBox="0 0 24 24" fill="#FFD23F" aria-hidden="true">
                <path d="M12 2.4L14.9 8.4L21.5 9.3L16.7 13.9L17.9 20.5L12 17.3L6.1 20.5L7.3 13.9L2.5 9.3L9.1 8.4L12 2.4Z" />
              </svg>
              <span className="font-display text-[13.5px] font-extrabold text-white tabular-nums leading-tight">
                {progress.rating.toFixed(1)}
              </span>
              <span className="text-[8.2px] text-[#D7C3F5] whitespace-nowrap mt-[1px]">Rating</span>
            </div>
          </div>
        </section>

        {/* 3. PROFILE MENU CARDS (6 items matching exact reference order!) */}
        <section className="flex flex-col gap-[6.5px] shrink-0" aria-label="Profile menu">
          {/* 1. My Achievements */}
          <motion.button
            type="button"
            whileTap={{ scale: 0.975 }}
            onClick={() => {
              arcadeAudio.playTap();
              onAction('achievements');
            }}
            className="profile-menu-row h-[46px] px-3 rounded-[14px] flex items-center justify-between gap-2.5 text-left"
          >
            <img
              src="./assets/gamehub/daily_gift.png"
              alt=""
              referrerPolicy="no-referrer"
              className="anim-card-float w-[31px] h-[31px] object-contain shrink-0"
            />
            <div className="flex-1 min-w-0">
              <div className="font-display text-[12.5px] font-bold text-white leading-tight truncate">
                My Achievements
              </div>
              <div className="text-[9.2px] text-[#D8C5F4] truncate">
                Unlock achievements &amp; earn rewards
              </div>
            </div>
            <img
              src="./assets/gamehub/profile_medal.png"
              alt=""
              referrerPolicy="no-referrer"
              className="w-[30px] h-[30px] object-contain shrink-0"
            />
            <ChevronRight className="w-3.5 h-3.5 text-white/80 shrink-0" />
          </motion.button>

          {/* 2. Leaderboard */}
          <motion.button
            type="button"
            whileTap={{ scale: 0.975 }}
            onClick={() => {
              arcadeAudio.playTap();
              onAction('leaderboard');
            }}
            className="profile-menu-row h-[46px] px-3 rounded-[14px] flex items-center justify-between gap-2.5 text-left"
          >
            <img
              src="./assets/gamehub/profile_trophy.png"
              alt=""
              referrerPolicy="no-referrer"
              className="anim-card-float w-[30px] h-[30px] object-contain shrink-0"
              style={{ animationDelay: '0.25s' }}
            />
            <div className="flex-1 min-w-0">
              <div className="font-display text-[12.5px] font-bold text-white leading-tight truncate">
                Leaderboard
              </div>
              <div className="text-[9.2px] text-[#D8C5F4] truncate">See top players</div>
            </div>
            <img
              src="./assets/gamehub/rw_store_crown.png"
              alt=""
              referrerPolicy="no-referrer"
              className="w-[30px] h-[25px] object-contain shrink-0"
            />
            <ChevronRight className="w-3.5 h-3.5 text-white/80 shrink-0" />
          </motion.button>

          {/* 3. Wallet */}
          <motion.button
            type="button"
            whileTap={{ scale: 0.975 }}
            onClick={() => {
              arcadeAudio.playTap();
              onAction('wallet');
            }}
            className="profile-menu-row h-[46px] px-3 rounded-[14px] flex items-center justify-between gap-2.5 text-left"
          >
            <img
              src="./assets/gamehub/profile_wallet.png"
              alt=""
              referrerPolicy="no-referrer"
              className="anim-card-float w-[29px] h-[29px] object-contain shrink-0"
              style={{ animationDelay: '0.5s' }}
            />
            <div className="flex-1 min-w-0">
              <div className="font-display text-[12.5px] font-bold text-white leading-tight truncate">
                Wallet
              </div>
              <div className="text-[9.2px] text-[#D8C5F4] truncate">
                Manage your coins &amp; diamonds
              </div>
            </div>
            <img
              src="./assets/gamehub/profile_wallet.png"
              alt=""
              referrerPolicy="no-referrer"
              className="w-[27px] h-[27px] object-contain shrink-0 opacity-95"
            />
            <ChevronRight className="w-3.5 h-3.5 text-white/80 shrink-0" />
          </motion.button>

          {/* 4. Help & Support */}
          <motion.button
            type="button"
            whileTap={{ scale: 0.975 }}
            onClick={() => {
              arcadeAudio.playTap();
              onAction('support');
            }}
            className="profile-menu-row h-[44px] px-3 rounded-[14px] flex items-center justify-between gap-2.5 text-left"
          >
            <div className="w-[29px] h-[29px] flex items-center justify-center shrink-0">
              <svg className="w-[25px] h-[25px] drop-shadow-[0_0_8px_rgba(220,0,255,0.65)]" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M4 13V11C4 6.6 7.6 3 12 3C16.4 3 20 6.6 20 11V13" stroke="#EFA8FF" strokeWidth="2.3" strokeLinecap="round" />
                <rect x="2.8" y="11.5" width="3.8" height="6.8" rx="1.9" fill="#D54BFF" />
                <rect x="17.4" y="11.5" width="3.8" height="6.8" rx="1.9" fill="#D54BFF" />
                <path d="M19 18.2C19 20 17.5 21 15 21H13" stroke="#EFA8FF" strokeWidth="1.9" strokeLinecap="round" />
              </svg>
            </div>
            <div className="flex-1 min-w-0">
              <div className="font-display text-[12.5px] font-bold text-white leading-tight truncate">
                Help &amp; Support
              </div>
              <div className="text-[9.2px] text-[#D8C5F4] truncate">Get help anytime</div>
            </div>
            <div className="w-[27px] h-[27px] rounded-full bg-gradient-to-br from-[#F472FF] to-[#8B00FF] flex items-center justify-center shadow-[0_0_10px_rgba(210,0,255,0.65)] shrink-0">
              <span className="font-display text-[14px] font-black text-[#1A0430] leading-none">?</span>
            </div>
            <ChevronRight className="w-3.5 h-3.5 text-white/80 shrink-0" />
          </motion.button>

          {/* 5. About App */}
          <motion.button
            type="button"
            whileTap={{ scale: 0.975 }}
            onClick={() => {
              arcadeAudio.playTap();
              onAction('about');
            }}
            className="profile-menu-row h-[42px] px-3 rounded-[14px] flex items-center justify-between gap-2.5 text-left"
          >
            <div className="w-[29px] h-[29px] flex items-center justify-center shrink-0">
              <div className="w-[24px] h-[24px] rounded-full bg-gradient-to-br from-[#F3A8FF] via-[#C845FF] to-[#7D00FF] flex items-center justify-center shadow-[0_0_8px_rgba(200,69,255,0.65)]">
                <span className="font-display text-[13px] font-black text-[#19042E] leading-none">i</span>
              </div>
            </div>
            <div className="flex-1 min-w-0">
              <div className="font-display text-[12.5px] font-bold text-white leading-tight truncate">
                About App
              </div>
              <div className="text-[9.2px] text-[#D8C5F4] truncate">Version 1.0.0</div>
            </div>
            <svg className="w-[22px] h-[22px] text-[#D56BFF] shrink-0" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M6 2.5H14.5L19.5 7.5V20C19.5 20.8 18.8 21.5 18 21.5H6C5.2 21.5 4.5 20.8 4.5 20V4C4.5 3.2 5.2 2.5 6 2.5Z" />
              <path d="M8 11.5H16M8 15H16M8 18H13" stroke="#18042D" strokeWidth="1.6" strokeLinecap="round" />
            </svg>
            <ChevronRight className="w-3.5 h-3.5 text-white/80 shrink-0" />
          </motion.button>

          {/* 6. Log Out */}
          <motion.button
            type="button"
            whileTap={{ scale: 0.975 }}
            onClick={() => {
              arcadeAudio.playTap();
              onAction('logout');
            }}
            className="profile-menu-row h-[40px] px-3 rounded-[14px] flex items-center justify-between gap-2.5 text-left"
          >
            <div className="w-[29px] h-[29px] flex items-center justify-center shrink-0">
              <svg className="w-[22px] h-[22px] text-[#FF3B5C] drop-shadow-[0_0_8px_rgba(255,59,92,0.55)]" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M13 4H6C4.9 4 4 4.9 4 6V18C4 19.1 4.9 20 6 20H13" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" />
                <path d="M10 12H20M20 12L16.5 8.5M20 12L16.5 15.5" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
            <div className="flex-1 min-w-0">
              <div className="font-display text-[12.5px] font-bold text-[#FF4D6D] leading-tight truncate">
                Log Out
              </div>
              <div className="text-[9px] text-[#FF6B84]/85 truncate">
                Sign out from your account
              </div>
            </div>
            <ChevronRight className="w-3.5 h-3.5 text-white/75 shrink-0" />
          </motion.button>
        </section>

        {/* 4. UPGRADE TO PRO BANNER */}
        <section className="relative shrink-0 pt-0.5 pb-0.5" aria-label="Upgrade to Pro">
          <div className="games-banner-frame relative w-full h-[54px] rounded-[16px] flex items-center justify-between pr-2.5 overflow-hidden">
            {/* Diagonal golden VIP ribbon top-left */}
            <div
              className="pointer-events-none absolute -left-[20px] top-[6px] w-[66px] -rotate-45 bg-gradient-to-r from-[#F59E0B] via-[#FFE066] to-[#D97706] text-center text-[7.5px] font-black tracking-wider text-[#2A0E00] py-[1px] shadow-md z-20"
              aria-hidden="true"
            >
              VIP
            </div>

            {/* Subtle purple lightning aura behind crown */}
            <div
              className="anim-aura-pulse pointer-events-none absolute left-6 top-1/2 -translate-y-1/2 w-[70px] h-[44px] rounded-full blur-[14px]"
              style={{ background: 'radial-gradient(circle, rgba(240,0,255,0.6) 0%, transparent 72%)' }}
              aria-hidden="true"
            />

            {/* Floating golden crown illustration */}
            <div className="anim-crown-float pointer-events-none absolute left-[24px] top-1/2 -translate-y-1/2 w-[56px] h-[44px] z-10 flex items-center justify-center">
              <img
                src="./assets/gamehub/profile_vip_crown.png"
                alt="Golden VIP Pro crown"
                draggable={false}
                referrerPolicy="no-referrer"
                className="w-full h-full object-contain drop-shadow-[0_0_12px_rgba(255,205,40,0.65)]"
              />
            </div>

            <div className="relative z-10 pl-[92px] pr-1 min-w-0 flex-1">
              <div className="flex items-center gap-1 font-display text-[13.5px] font-extrabold leading-tight whitespace-nowrap">
                <span className="text-white">Upgrade to </span>
                <span className="text-[#FFD84D] drop-shadow-[0_0_8px_rgba(255,205,40,0.5)]">
                  Pro
                </span>
                <svg className="w-[13px] h-[11px] shrink-0" viewBox="0 0 24 20" fill="#FFD23F" aria-hidden="true">
                  <path d="M2 6L7.5 11L12 3L16.5 11L22 6L19.5 17H4.5L2 6Z" />
                </svg>
              </div>
              <p className="text-[9.2px] font-medium text-[#E8DBFD]/92 whitespace-nowrap truncate mt-[1px]">
                Get Exclusive Benefits!
              </p>
            </div>

            <motion.button
              type="button"
              whileTap={{ scale: 0.94 }}
              onClick={() => {
                arcadeAudio.playTap();
                onAction('pro');
              }}
              className="games-card-play-btn relative z-10 overflow-hidden shrink-0 h-[33px] px-3.5 rounded-full font-display text-[11.5px] font-bold text-white flex items-center gap-0.5 whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <span
                className="anim-shine pointer-events-none absolute inset-y-0 left-0 w-9 bg-gradient-to-r from-transparent via-white/45 to-transparent"
                aria-hidden="true"
              />
              <span className="relative z-10">Go Pro</span>
              <ChevronRight className="relative z-10 w-3.5 h-3.5" strokeWidth={2.8} />
            </motion.button>
          </div>
        </section>
      </div>
    </motion.div>
  );
}
