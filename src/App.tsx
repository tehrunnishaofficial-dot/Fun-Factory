import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronRight, ChevronsRight, Check } from 'lucide-react';
import {
  AppSettings,
  DAILY_REWARD_DAYS,
  DAILY_TASKS,
  DailyTaskId,
  GameId,
  NavTab,
  POPULAR_GAMES,
  PlayerProfile,
  PlayerProgress,
  StoreRewardItem,
  createDefaultProgress,
  getTodayKey,
  loadProgress,
  loadSettings,
  saveProgress,
  saveSettings,
} from './data/games';
import { arcadeAudio } from './utils/audio';
import { AmbientBackground } from './components/AmbientBackground';
import { HeroShowcase } from './components/HeroShowcase';
import { GamesScreen } from './components/GamesScreen';
import { RewardsScreen } from './components/RewardsScreen';
import { ProfileMenuAction, ProfileScreen } from './components/ProfileScreen';
import { BottomNav } from './components/BottomNav';
import { DailyRewardsSheet, SettingsSheet } from './components/GameModals';
import {
  ProfileActionSheet,
  StoreRedeemSheet,
  WatchAdPreviewSheet,
} from './components/TabSheets';
import { TicTacToeGame } from './components/games/TicTacToeGame';
import { FruitCuttingGame } from './components/games/FruitCuttingGame';
import { CandyCrushGame } from './components/games/CandyCrushGame';
import { BubbleShooterGame } from './components/games/BubbleShooterGame';
import { CarromGame } from './components/games/CarromGame';
import { PoolGame } from './components/games/PoolGame';
import { LudoGame } from './components/games/LudoGame';
import { ChessGame } from './components/games/ChessGame';

export default function App() {
  const [settings, setSettings] = useState<AppSettings>(() => loadSettings());
  const [progress, setProgress] = useState<PlayerProgress>(() => loadProgress());
  const [activeTab, setActiveTab] = useState<NavTab>('home');
  const [activeGame, setActiveGame] = useState<GameId | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [rewardsOpen, setRewardsOpen] = useState(false);
  const [selectedStoreItem, setSelectedStoreItem] = useState<StoreRewardItem | null>(null);
  const [adPreviewOpen, setAdPreviewOpen] = useState(false);
  const [profileAction, setProfileAction] = useState<ProfileMenuAction | null>(null);
  const [gearSpin, setGearSpin] = useState(0);
  const [toast, setToast] = useState<string | null>(null);

  const todayKey = getTodayKey();
  const claimedToday = progress.lastClaimDate === todayKey;

  useEffect(() => {
    arcadeAudio.soundEnabled = settings.soundEnabled;
    arcadeAudio.hapticsEnabled = settings.hapticsEnabled;
    saveSettings(settings);
  }, [settings]);

  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 2400);
    return () => window.clearTimeout(t);
  }, [toast]);

  const updateSettings = useCallback((patch: Partial<AppSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  }, []);

  const toggleSound = useCallback(() => {
    setSettings((prev) => {
      const next = !prev.soundEnabled;
      arcadeAudio.soundEnabled = next;
      if (next) arcadeAudio.playTap();
      return { ...prev, soundEnabled: next };
    });
  }, []);

  const launchGame = useCallback((id: GameId) => {
    arcadeAudio.playLaunch();
    setProgress((prev) => ({ ...prev, lastPlayedGame: id }));
    setActiveGame(id);
  }, []);

  const handlePlayNow = useCallback(() => {
    launchGame(progress.lastPlayedGame || 'fruit');
  }, [launchGame, progress.lastPlayedGame]);

  const handleClaimReward = useCallback((): number => {
    const today = getTodayKey();
    if (progress.lastClaimDate === today) return 0;
    const reward = DAILY_REWARD_DAYS[progress.streakDay % 7];
    const bonusDiamonds = 'diamonds' in reward && typeof reward.diamonds === 'number' ? reward.diamonds : 0;
    arcadeAudio.playClaim();
    setProgress((prev) => ({
      ...prev,
      coins: prev.coins + reward.coins,
      diamonds: prev.diamonds + bonusDiamonds,
      streakDay: (prev.streakDay + 1) % 7,
      lastClaimDate: today,
    }));
    showToast(
      bonusDiamonds > 0
        ? `+${reward.coins} Coins & +${bonusDiamonds} Diamonds Claimed!`
        : `+${reward.coins} Daily Coins Claimed!`
    );
    return reward.coins;
  }, [progress.lastClaimDate, progress.streakDay, showToast]);

  const handleGameComplete = useCallback(
    (id: GameId, won: boolean, score: number, coins: number) => {
      const today = getTodayKey();
      setProgress((prev) => {
        const prevBest = prev.bestScores[id] ?? 0;
        const todayCount = prev.todayGamesDate === today ? prev.todayGamesPlayed + 1 : 1;
        return {
          ...prev,
          coins: prev.coins + coins,
          gamesPlayed: prev.gamesPlayed + 1,
          totalWins: prev.totalWins + (won ? 1 : 0),
          playTimeMinutes: prev.playTimeMinutes + 2,
          todayGamesDate: today,
          todayGamesPlayed: todayCount,
          bestScores: {
            ...prev.bestScores,
            [id]: Math.max(prevBest, score),
          },
        };
      });
    },
    []
  );

  const completeDailyTask = useCallback(
    (taskId: DailyTaskId, message?: string) => {
      const task = DAILY_TASKS.find((t) => t.id === taskId);
      if (!task) return;
      const today = getTodayKey();
      arcadeAudio.playClaim();
      setProgress((prev) => {
        const list = prev.completedTasksDate === today ? prev.completedTasks : [];
        if (list.includes(taskId)) return prev;
        return {
          ...prev,
          coins: prev.coins + task.coins,
          completedTasksDate: today,
          completedTasks: [...list, taskId],
        };
      });
      showToast(message ?? `+${task.coins} Sample Coins Earned!`);
    },
    [showToast]
  );

  const handleTaskAction = useCallback(
    (taskId: DailyTaskId) => {
      const today = getTodayKey();
      const doneList = progress.completedTasksDate === today ? progress.completedTasks : [];
      if (doneList.includes(taskId)) {
        arcadeAudio.playTap();
        showToast('Already completed today');
        return;
      }
      if (taskId === 'play_3') {
        const playedToday = progress.todayGamesDate === today ? progress.todayGamesPlayed : 0;
        if (playedToday >= 3) {
          completeDailyTask('play_3', '+100 Sample Coins claimed for 3 games!');
        } else {
          arcadeAudio.playTab();
          setActiveTab('games');
          showToast(`Play ${3 - playedToday} more game${3 - playedToday === 1 ? '' : 's'} today for +100 coins`);
        }
        return;
      }
      if (taskId === 'watch_ad') {
        arcadeAudio.playTap();
        setAdPreviewOpen(true);
        return;
      }
      if (taskId === 'share_app') {
        const shareText = `Join me on Fun Factory! Player ID: ${progress.profile.playerId}`;
        if (typeof navigator !== 'undefined' && navigator.share) {
          navigator
            .share({ title: 'Fun Factory', text: shareText })
            .then(() => completeDailyTask('share_app', 'Shared! +200 Sample Coins earned'))
            .catch(() => {
              // User cancelled native share sheet; do not show an error
            });
        } else if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
          navigator.clipboard
            .writeText(shareText)
            .catch(() => undefined)
            .finally(() =>
              completeDailyTask('share_app', 'Invite copied! +200 Sample Coins earned')
            );
        } else {
          completeDailyTask('share_app', 'Invite ready! +200 Sample Coins earned');
        }
      }
    },
    [
      completeDailyTask,
      progress.completedTasks,
      progress.completedTasksDate,
      progress.profile.playerId,
      progress.todayGamesDate,
      progress.todayGamesPlayed,
      showToast,
    ]
  );

  const handleRedeemStoreItem = useCallback(
    (item: StoreRewardItem) => {
      if (progress.coins < item.priceCoins) {
        showToast('Not enough sample coins yet');
        return;
      }
      arcadeAudio.playClaim();
      setProgress((prev) => {
        if (prev.coins < item.priceCoins) return prev;
        const nextCoins = prev.coins - item.priceCoins + (item.id === 'coins_pack' ? 500 : 0);
        const nextDiamonds = prev.diamonds + (item.id === 'diamonds_pack' ? 100 : 0);
        const nextCrown = item.id === 'premium_crown' ? true : prev.profile.hasCrownBadge;
        return {
          ...prev,
          coins: nextCoins,
          diamonds: nextDiamonds,
          profile: {
            ...prev.profile,
            hasCrownBadge: nextCrown,
          },
        };
      });
      showToast(`${item.name} preview redeemed (demo only)`);
    },
    [progress.coins, showToast]
  );

  const handleUpdateProfile = useCallback(
    (patch: Partial<PlayerProfile>) => {
      setProgress((prev) => ({
        ...prev,
        profile: { ...prev.profile, ...patch },
      }));
      showToast('Profile updated');
    },
    [showToast]
  );

  const handleCopyId = useCallback(
    (playerId: string) => {
      if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
        navigator.clipboard.writeText(playerId).catch(() => undefined);
      }
      showToast(`Player ID ${playerId} copied`);
    },
    [showToast]
  );

  const handleResetProgress = useCallback(() => {
    setProgress(createDefaultProgress());
    showToast('Progress reset to default');
  }, [showToast]);

  const handleLogout = useCallback(() => {
    setProgress(createDefaultProgress());
    showToast('Signed out · New guest session started');
  }, [showToast]);

  const handleTabSelect = useCallback((tab: NavTab) => {
    arcadeAudio.playTab();
    setActiveTab(tab);
  }, []);

  return (
    <div
      className={`h-[100dvh] w-full overflow-hidden flex items-stretch justify-center bg-[#08020F] ${
        settings.animationsEnabled ? '' : 'reduce-animations'
      }`}
    >
      {/* Full-Screen Android Portrait App Container */}
      <div className="relative w-full h-full md:max-w-[460px] bg-[#08020F] flex flex-col justify-between overflow-hidden pt-[max(env(safe-area-inset-top),8px)]">
        {/* Live Animated Neon Purple Background */}
        <AmbientBackground />

        {/* Subtle toast banner (only appears on reward claim / reset) */}
        <AnimatePresence>
          {toast && (
            <motion.div
              initial={{ opacity: 0, y: -16, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -14, scale: 0.94 }}
              className="pointer-events-none absolute top-[max(env(safe-area-inset-top),12px)] left-1/2 -translate-x-1/2 z-[60] px-4 py-2 rounded-full bg-[#240644]/95 border border-[#F048FF]/80 shadow-[0_0_20px_rgba(240,0,255,0.6)] text-[12px] font-bold text-white whitespace-nowrap"
            >
              {toast}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Main Screen Switcher */}
        <AnimatePresence mode="wait">
          {activeTab === 'home' ? (
            <motion.div
              key="home-screen"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              className="no-scrollbar relative z-10 flex-1 flex flex-col justify-between min-h-0 overflow-y-auto"
            >
              {/* TOP SECTION: Header + Hero + Play Now */}
              <div className="flex flex-col shrink-0">
                {/* App Header */}
                <header className="relative z-20 flex items-center justify-between px-4 pt-1 pb-0.5">
                  <div className="flex items-center gap-2.5 min-w-0">
                    {/* Glowing crowned gaming controller logo */}
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.92 }}
                      onClick={() => {
                        arcadeAudio.playTap();
                        setRewardsOpen(true);
                      }}
                      aria-label="Fun Factory logo"
                      className="anim-logo-float relative w-[70px] h-[62px] -ml-1 shrink-0 flex items-center justify-center focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F000FF] rounded-2xl"
                    >
                      <img
                        src="./assets/gamehub/logo_controller.png"
                        alt="Glowing purple gaming controller logo with gold crown"
                        draggable={false}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-contain drop-shadow-[0_0_14px_rgba(210,0,255,0.68)]"
                      />
                    </motion.button>

                    {/* App Title "Fun Factory" & Subtitle "• Play • Enjoy • Win" */}
                    <div className="flex flex-col justify-center min-w-0 -mt-0.5">
                      <h1 className="font-display text-[25px] min-[375px]:text-[28px] sm:text-[30px] font-extrabold leading-[1.04] tracking-[-0.025em] whitespace-nowrap select-none">
                        <span className="text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.45)]">
                          Fun{' '}
                        </span>
                        <span className="hub-gradient-text">Factory</span>
                      </h1>
                      <p className="mt-0.5 flex items-center gap-1.5 text-[12.5px] font-medium tracking-[0.01em] text-[#EFE6FF] whitespace-nowrap select-none">
                        <span className="text-[#C837FF] text-[10px]" aria-hidden="true">•</span>
                        <span>Play</span>
                        <span className="text-[#C837FF] text-[10px]" aria-hidden="true">•</span>
                        <span>Enjoy</span>
                        <span className="text-[#C837FF] text-[10px]" aria-hidden="true">•</span>
                        <span>Win</span>
                      </p>
                    </div>
                  </div>

                  {/* Top-Right Glowing Circular Settings Button */}
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.9 }}
                    onClick={() => {
                      arcadeAudio.playTap();
                      setGearSpin((s) => s + 90);
                      setSettingsOpen(true);
                    }}
                    aria-label="Open settings"
                    className="relative w-[42px] h-[42px] rounded-full flex items-center justify-center shrink-0 border border-[#A438FF]/75 bg-[#1B0635]/85 shadow-[0_0_16px_rgba(148,0,255,0.45),inset_0_1px_2px_rgba(255,215,255,0.28)] hover:border-[#F048FF] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F000FF]"
                  >
                    <motion.svg
                      animate={{ rotate: gearSpin }}
                      transition={{ type: 'spring', stiffness: 260, damping: 20 }}
                      className="w-[21px] h-[21px] text-white"
                      viewBox="0 0 24 24"
                      fill="currentColor"
                      aria-hidden="true"
                    >
                      <path d="M19.43 12.98c.04-.32.07-.64.07-.98s-.03-.66-.07-.98l2.11-1.65c.19-.15.24-.42.12-.64l-2-3.46a.5.5 0 0 0-.61-.22l-2.49 1c-.52-.4-1.08-.73-1.69-.98l-.38-2.65A.49.49 0 0 0 14 2h-4a.49.49 0 0 0-.49.42l-.38 2.65c-.61.25-1.17.59-1.69.98l-2.49-1a.49.49 0 0 0-.61.22l-2 3.46c-.13.22-.07.49.12.64l2.11 1.65c-.04.32-.07.65-.07.98s.03.66.07.98l-2.11 1.65c-.19.15-.24.42-.12.64l2 3.46c.12.22.39.3.61.22l2.49-1c.52.4 1.08.73 1.69.98l.38 2.65c.05.24.25.42.49.42h4c.24 0 .44-.18.49-.42l.38-2.65c.61-.25 1.17-.59 1.69-.98l2.49 1c.23.09.49 0 .61-.22l2-3.46c.12-.22.07-.49-.12-.64l-2.11-1.65zM12 15.5A3.5 3.5 0 1 1 12 8.5a3.5 3.5 0 0 1 0 7z" />
                    </motion.svg>
                  </motion.button>
                </header>

                {/* Central 3D Hero Showcase + "ALL GAMES IN ONE APP!" */}
                <HeroShowcase onHeroTap={handlePlayNow} />

                {/* Large Glowing "Play Now" Button */}
                <div className="relative z-20 flex justify-center px-6 -mt-1 mb-3">
                  {/* Soft horizontal ambient light flare behind button */}
                  <div
                    className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[88%] h-[68px] rounded-full blur-[22px] opacity-60"
                    style={{
                      background:
                        'linear-gradient(90deg, rgba(240,0,255,0.45) 0%, rgba(176,0,255,0.7) 50%, rgba(120,0,255,0.45) 100%)',
                    }}
                    aria-hidden="true"
                  />

                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.95 }}
                    whileHover={{ scale: 1.02 }}
                    transition={{ type: 'spring', stiffness: 450, damping: 24 }}
                    onClick={handlePlayNow}
                    className="play-now-surface anim-play-pulse relative overflow-hidden w-[258px] max-w-[78%] h-[54px] rounded-full flex items-center justify-between px-6 focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
                  >
                    {/* Top glossy liquid highlight */}
                    <span
                      className="pointer-events-none absolute top-[2px] left-5 right-5 h-[42%] rounded-full bg-gradient-to-b from-white/30 to-transparent"
                      aria-hidden="true"
                    />
                    {/* Sweeping moving gradient shine */}
                    <span
                      className="anim-shine pointer-events-none absolute inset-y-0 left-0 w-[68px] bg-gradient-to-r from-transparent via-white/40 to-transparent"
                      aria-hidden="true"
                    />

                    {/* Solid rounded play triangle icon */}
                    <svg
                      className="relative z-10 w-[23px] h-[23px] text-white shrink-0 drop-shadow-[0_2px_4px_rgba(0,0,0,0.25)]"
                      viewBox="0 0 24 24"
                      fill="currentColor"
                      aria-hidden="true"
                    >
                      <path d="M6.6 4.7C5.4 4 4 4.8 4 6.2V17.8C4 19.2 5.4 20 6.6 19.3L18.1 13.5C19.3 12.8 19.3 11.2 18.1 10.5L6.6 4.7Z" />
                    </svg>

                    <span className="relative z-10 font-display text-[20.5px] font-bold tracking-[0.005em] text-white drop-shadow-[0_2px_6px_rgba(0,0,0,0.3)] whitespace-nowrap">
                      Play Now
                    </span>

                    <ChevronsRight
                      className="anim-chevron relative z-10 w-[22px] h-[22px] text-white/90 shrink-0"
                      strokeWidth={2.5}
                      aria-hidden="true"
                    />
                  </motion.button>
                </div>
              </div>

              {/* LOWER SHEET: Curved Top Horizon + Popular Games Grid + Daily Rewards */}
              <div className="relative z-10 flex-1 flex flex-col justify-between pt-3.5 pb-1">
                {/* Curved dark-violet sheet top arch matching the reference */}
                <div
                  className="pointer-events-none absolute inset-x-0 top-0 bottom-0 rounded-t-[28px]"
                  style={{
                    background:
                      'linear-gradient(180deg, rgba(20, 4, 38, 0.9) 0%, rgba(10, 2, 20, 0.96) 22%, rgba(8, 2, 15, 0.98) 100%)',
                    borderTop: '1px solid rgba(196, 86, 255, 0.36)',
                    boxShadow: 'inset 0 12px 24px -14px rgba(186, 40, 255, 0.4)',
                  }}
                  aria-hidden="true"
                />

                {/* Popular Games Section */}
                <section className="relative z-10 px-4" aria-labelledby="popular-games-heading">
                  <div className="flex items-center justify-between mb-2.5">
                    <div className="flex items-center gap-1.5">
                      {/* Glowing purple flame icon */}
                      <svg
                        className="w-[18px] h-[18px] shrink-0 drop-shadow-[0_0_8px_rgba(220,0,255,0.75)]"
                        viewBox="0 0 24 24"
                        fill="none"
                        aria-hidden="true"
                      >
                        <defs>
                          <linearGradient id="flameGrad" x1="12" y1="2" x2="12" y2="22" gradientUnits="userSpaceOnUse">
                            <stop offset="0%" stopColor="#F59BFF" />
                            <stop offset="45%" stopColor="#D61FFF" />
                            <stop offset="100%" stopColor="#7C00E6" />
                          </linearGradient>
                        </defs>
                        <path
                          d="M12.8 2.2C12.8 2.2 17.8 6.4 17.8 11.4C17.8 11.9 17.7 12.5 17.5 13C18.6 12.2 19.2 10.9 19.2 9.8C20.5 11.3 21 13.1 21 14.8C21 19 17 22 12 22C7 22 3 18.8 3 14.2C3 10.5 5.4 7.7 7.6 5.9C7.4 7.2 7.8 8.7 8.8 9.5C8.5 6.8 10.2 3.8 12.8 2.2Z"
                          fill="url(#flameGrad)"
                        />
                        <path
                          d="M12.1 13.3C12.1 13.3 14.5 15.1 14.5 17.4C14.5 18.9 13.4 20 12 20C10.6 20 9.5 18.9 9.5 17.4C9.5 15.9 10.6 14.5 12.1 13.3Z"
                          fill="#120324"
                          opacity="0.55"
                        />
                      </svg>
                      <h2
                        id="popular-games-heading"
                        className="font-display text-[17.5px] font-bold tracking-[-0.01em] whitespace-nowrap select-none"
                      >
                        <span className="text-white">Popular </span>
                        <span className="hub-gradient-text">Games</span>
                      </h2>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        handleTabSelect('games');
                      }}
                      className="flex items-center gap-0.5 py-1 pl-2 text-[12.5px] font-medium text-[#EEE3FF] hover:text-white active:scale-95 transition-all whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F000FF] rounded-lg"
                    >
                      <span>See All</span>
                      <ChevronRight className="w-3.5 h-3.5 text-white/90" strokeWidth={2.4} />
                    </button>
                  </div>

                  {/* 4-Column × 2-Row Game Cards Grid */}
                  <div className="grid grid-cols-4 gap-x-[10px] gap-y-[11px]">
                    {POPULAR_GAMES.map((game) => (
                      <div
                        key={game.id}
                        className="anim-card-float"
                        style={{ animationDelay: game.floatDelay }}
                      >
                        <motion.button
                          type="button"
                          whileTap={{ scale: 0.96 }}
                          transition={{ duration: 0.14 }}
                          onClick={() => launchGame(game.id)}
                          aria-label={`Play ${game.name}`}
                          className="game-card-frame group relative w-full aspect-[140/152] rounded-[16px] overflow-hidden flex flex-col justify-end transition-shadow duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F000FF]"
                        >
                          {/* Full-bleed glossy 3D artwork from reference */}
                          <img
                            src={game.image}
                            alt={game.name}
                            draggable={false}
                            referrerPolicy="no-referrer"
                            className="absolute inset-x-0 top-0 w-full h-[80%] object-cover object-center transition-transform duration-200 group-hover:scale-[1.05]"
                          />

                          {/* Bottom dark fade scrim for ultra-crisp white label legibility */}
                          <div
                            className="pointer-events-none absolute inset-x-0 bottom-0 h-[40%]"
                            style={{
                              background:
                                'linear-gradient(180deg, rgba(10,2,21,0) 0%, rgba(10,2,21,0.88) 48%, #090214 100%)',
                            }}
                            aria-hidden="true"
                          />

                          {/* Subtle top rim highlight */}
                          <div
                            className="pointer-events-none absolute inset-x-2 top-[1px] h-[1px] rounded-full bg-gradient-to-r from-transparent via-white/45 to-transparent"
                            aria-hidden="true"
                          />

                          <span className="relative z-10 w-full px-1 pb-[5px] text-center font-display text-[10.5px] sm:text-[11px] font-bold leading-none tracking-[-0.02em] text-white whitespace-nowrap truncate drop-shadow-[0_1px_3px_rgba(0,0,0,0.9)]">
                            {game.name}
                          </span>
                        </motion.button>
                      </div>
                    ))}
                  </div>
                </section>

                {/* Daily Rewards Card */}
                <section className="relative z-10 px-4 mt-3.5" aria-label="Daily Rewards">
                  <div
                    role="button"
                    tabIndex={0}
                    onClick={() => {
                      arcadeAudio.playTap();
                      setRewardsOpen(true);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        arcadeAudio.playTap();
                        setRewardsOpen(true);
                      }
                    }}
                    className="daily-card-frame relative w-full h-[74px] rounded-[20px] px-3 flex items-center justify-between gap-2 overflow-hidden cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F000FF]"
                  >
                    {/* Soft top-left white-violet specular corner glint matching reference */}
                    <div
                      className="pointer-events-none absolute -top-5 -left-4 w-24 h-16 rounded-full blur-[16px] bg-[#EFA8FF]/30"
                      aria-hidden="true"
                    />
                    <div
                      className="pointer-events-none absolute top-0 left-4 right-[45%] h-[1.5px] bg-gradient-to-r from-white/75 via-[#F09BFF]/45 to-transparent"
                      aria-hidden="true"
                    />

                    {/* Bouncing 3D Gift Box */}
                    <div className="anim-gift-bounce relative z-10 w-[56px] h-[56px] shrink-0 flex items-center justify-center">
                      <img
                        src="./assets/gamehub/daily_gift.png"
                        alt="3D golden gift box with purple ribbon"
                        draggable={false}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-contain drop-shadow-[0_4px_12px_rgba(180,0,255,0.45)]"
                      />
                    </div>

                    {/* Title & Subtitle */}
                    <div className="relative z-10 flex-1 min-w-0 pr-0.5">
                      <div className="flex items-center gap-1.5">
                        <h3 className="font-display text-[17px] font-bold leading-tight tracking-[-0.01em] whitespace-nowrap">
                          <span className="text-white">Daily </span>
                          <span className="hub-gradient-text">Rewards</span>
                        </h3>
                      </div>
                      <p className="mt-0.5 text-[10.4px] font-medium text-[#E5D7FA]/92 whitespace-nowrap truncate">
                        Play Daily &amp; Get Amazing Rewards!
                      </p>
                    </div>

                    {/* Subtle 4-point purple sparkle beside Claim button (exact reference spot) */}
                    <svg
                      className="anim-sparkle pointer-events-none relative z-10 w-[16px] h-[16px] -mr-0.5 shrink-0 hidden min-[355px]:block"
                      viewBox="0 0 24 24"
                      fill="none"
                      aria-hidden="true"
                    >
                      <path
                        d="M12 1L14.4 9.6L23 12L14.4 14.4L12 23L9.6 14.4L1 12L9.6 9.6L12 1Z"
                        fill="#DF78FF"
                        fillOpacity="0.88"
                      />
                    </svg>

                    {/* Glowing Claim Pill Button */}
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.94 }}
                      onClick={(e) => {
                        e.stopPropagation();
                        if (!claimedToday) {
                          handleClaimReward();
                        }
                        arcadeAudio.playTap();
                        setRewardsOpen(true);
                      }}
                      className={`relative z-10 overflow-hidden shrink-0 h-[40px] px-4 rounded-full font-display text-[13.5px] font-bold text-white flex items-center justify-center gap-0.5 whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-white ${
                        claimedToday
                          ? 'bg-[#2C0B4E] border border-[#C665FF]/60 text-[#EAD9FF]'
                          : 'claim-btn-surface'
                      }`}
                    >
                      {!claimedToday && (
                        <span
                          className="anim-shine pointer-events-none absolute inset-y-0 left-0 w-10 bg-gradient-to-r from-transparent via-white/45 to-transparent"
                          style={{ animationDelay: '1.4s' }}
                          aria-hidden="true"
                        />
                      )}
                      {claimedToday ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-[#4ADE80]" strokeWidth={2.8} />
                          <span className="text-[12px]">Claimed</span>
                        </>
                      ) : (
                        <>
                          <span className="relative z-10">Claim</span>
                          <ChevronRight className="relative z-10 w-3.5 h-3.5" strokeWidth={2.8} />
                        </>
                      )}
                    </motion.button>
                  </div>
                </section>
              </div>
            </motion.div>
          ) : activeTab === 'games' ? (
            <GamesScreen
              key="games-screen"
              gearSpin={gearSpin}
              onOpenSettings={() => {
                setGearSpin((s) => s + 90);
                setSettingsOpen(true);
              }}
              onOpenRewards={() => setRewardsOpen(true)}
              onPlayGame={launchGame}
              onBannerTap={() => showToast('New arcade games coming soon — stay tuned!')}
            />
          ) : activeTab === 'rewards' ? (
            <RewardsScreen
              key="rewards-screen"
              progress={progress}
              claimedToday={claimedToday}
              gearSpin={gearSpin}
              onOpenSettings={() => {
                setGearSpin((s) => s + 90);
                setSettingsOpen(true);
              }}
              onClaimDaily={() => {
                handleClaimReward();
              }}
              onOpenDailyCalendar={() => setRewardsOpen(true)}
              onTaskAction={handleTaskAction}
              onSelectStoreItem={(item) => setSelectedStoreItem(item)}
              onJoinGames={() => handleTabSelect('games')}
              onShowToast={showToast}
            />
          ) : (
            <ProfileScreen
              key="profile-screen"
              progress={progress}
              gearSpin={gearSpin}
              onOpenSettings={() => {
                setGearSpin((s) => s + 90);
                setSettingsOpen(true);
              }}
              onAction={(action) => setProfileAction(action)}
              onCopyId={handleCopyId}
            />
          )}
        </AnimatePresence>

        {/* Floating Rounded Bottom Navigation Bar */}
        <BottomNav activeTab={activeTab} onSelectTab={handleTabSelect} />

        {/* Interactive Bottom Sheets */}
        <SettingsSheet
          open={settingsOpen}
          settings={settings}
          progress={progress}
          onClose={() => setSettingsOpen(false)}
          onUpdate={updateSettings}
          onResetProgress={handleResetProgress}
        />

        <DailyRewardsSheet
          open={rewardsOpen}
          progress={progress}
          claimedToday={claimedToday}
          onClose={() => setRewardsOpen(false)}
          onClaim={handleClaimReward}
        />

        <StoreRedeemSheet
          item={selectedStoreItem}
          coins={progress.coins}
          onClose={() => setSelectedStoreItem(null)}
          onConfirm={handleRedeemStoreItem}
        />

        <WatchAdPreviewSheet
          open={adPreviewOpen}
          onClose={() => setAdPreviewOpen(false)}
          onComplete={() => completeDailyTask('watch_ad', '+50 Sample Coins earned!')}
        />

        <ProfileActionSheet
          action={profileAction}
          progress={progress}
          onClose={() => setProfileAction(null)}
          onUpdateProfile={handleUpdateProfile}
          onLogout={handleLogout}
          onGoToRewards={() => handleTabSelect('rewards')}
        />

        {/* Full-Screen Playable Game Overlays */}
        <AnimatePresence>
          {activeGame === 'tictactoe' && (
            <TicTacToeGame
              soundEnabled={settings.soundEnabled}
              onToggleSound={toggleSound}
              onBack={() => setActiveGame(null)}
              onComplete={(w, s, c) => handleGameComplete('tictactoe', w, s, c)}
            />
          )}
          {activeGame === 'fruit' && (
            <FruitCuttingGame
              soundEnabled={settings.soundEnabled}
              onToggleSound={toggleSound}
              onBack={() => setActiveGame(null)}
              onComplete={(w, s, c) => handleGameComplete('fruit', w, s, c)}
            />
          )}
          {activeGame === 'candy' && (
            <CandyCrushGame
              soundEnabled={settings.soundEnabled}
              onToggleSound={toggleSound}
              onBack={() => setActiveGame(null)}
              onComplete={(w, s, c) => handleGameComplete('candy', w, s, c)}
            />
          )}
          {activeGame === 'bubble' && (
            <BubbleShooterGame
              soundEnabled={settings.soundEnabled}
              onToggleSound={toggleSound}
              onBack={() => setActiveGame(null)}
              onComplete={(w, s, c) => handleGameComplete('bubble', w, s, c)}
            />
          )}
          {activeGame === 'carrom' && (
            <CarromGame
              soundEnabled={settings.soundEnabled}
              onToggleSound={toggleSound}
              onBack={() => setActiveGame(null)}
              onComplete={(w, s, c) => handleGameComplete('carrom', w, s, c)}
            />
          )}
          {activeGame === 'pool' && (
            <PoolGame
              soundEnabled={settings.soundEnabled}
              onToggleSound={toggleSound}
              onBack={() => setActiveGame(null)}
              onComplete={(w, s, c) => handleGameComplete('pool', w, s, c)}
            />
          )}
          {activeGame === 'ludo' && (
            <LudoGame
              soundEnabled={settings.soundEnabled}
              onToggleSound={toggleSound}
              onBack={() => setActiveGame(null)}
              onComplete={(w, s, c) => handleGameComplete('ludo', w, s, c)}
            />
          )}
          {activeGame === 'chess' && (
            <ChessGame
              soundEnabled={settings.soundEnabled}
              onToggleSound={toggleSound}
              onBack={() => setActiveGame(null)}
              onComplete={(w, s, c) => handleGameComplete('chess', w, s, c)}
            />
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
