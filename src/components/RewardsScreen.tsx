import { useState } from 'react';
import { motion } from 'motion/react';
import { ChevronRight, Check } from 'lucide-react';
import {
  DAILY_REWARD_DAYS,
  DAILY_TASKS,
  DailyTaskId,
  PlayerProgress,
  REWARDS_STORE_ITEMS,
  StoreRewardItem,
  getTodayKey,
} from '../data/games';
import { arcadeAudio } from '../utils/audio';

interface RewardsScreenProps {
  progress: PlayerProgress;
  claimedToday: boolean;
  gearSpin: number;
  onOpenSettings: () => void;
  onClaimDaily: () => void;
  onOpenDailyCalendar: () => void;
  onTaskAction: (taskId: DailyTaskId) => void;
  onSelectStoreItem: (item: StoreRewardItem) => void;
  onJoinGames: () => void;
  onShowToast: (msg: string) => void;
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

function TaskCircleIcon({ id }: { id: DailyTaskId }) {
  return (
    <div className="anim-card-float w-[36px] h-[36px] rounded-full shrink-0 flex items-center justify-center bg-gradient-to-br from-[#F000FF] via-[#B800FF] to-[#7B00F0] border border-white/45 shadow-[0_0_14px_rgba(215,0,255,0.65)]">
      {id === 'play_3' && (
        <svg className="w-[15px] h-[15px] text-white ml-0.5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M6 4.6C4.9 4 3.5 4.8 3.5 6.1V17.9C3.5 19.2 4.9 20 6 19.4L18.5 13.5C19.6 12.9 19.6 11.1 18.5 10.5L6 4.6Z" />
        </svg>
      )}
      {id === 'watch_ad' && (
        <svg className="w-[17px] h-[17px] text-white" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <rect x="3" y="5" width="18" height="14" rx="3" fill="currentColor" />
          <path d="M10 9.2L15.2 12L10 14.8V9.2Z" fill="#9E00FF" />
        </svg>
      )}
      {id === 'share_app' && (
        <svg className="w-[16px] h-[16px] text-white" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <circle cx="17.5" cy="6" r="2.7" fill="currentColor" />
          <circle cx="6.5" cy="12" r="2.7" fill="currentColor" />
          <circle cx="17.5" cy="18" r="2.7" fill="currentColor" />
          <path d="M8.9 10.8L15.1 7.2M8.9 13.2L15.1 16.8" stroke="currentColor" strokeWidth="2.1" />
        </svg>
      )}
    </div>
  );
}

export function RewardsScreen({
  progress,
  claimedToday,
  gearSpin,
  onOpenSettings,
  onClaimDaily,
  onOpenDailyCalendar,
  onTaskAction,
  onSelectStoreItem,
  onJoinGames,
  onShowToast,
}: RewardsScreenProps) {
  const todayKey = getTodayKey();
  const completedToday =
    progress.completedTasksDate === todayKey ? progress.completedTasks : [];
  const gamesToday =
    progress.todayGamesDate === todayKey ? progress.todayGamesPlayed : 0;

  const activeDayIndex = claimedToday
    ? (progress.streakDay + 6) % 7
    : progress.streakDay % 7;

  const [focusedDay, setFocusedDay] = useState<number>(activeDayIndex);

  return (
    <motion.div
      key="rewards-screen"
      initial={{ opacity: 0, x: 14 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -14 }}
      transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
      className="relative z-10 flex-1 flex flex-col min-h-0 overflow-hidden"
    >
      {/* Header matching attached Rewards Tab reference */}
      <header className="relative z-20 flex items-center justify-between px-4 pt-1 pb-1 shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <motion.div
            whileTap={{ scale: 0.92 }}
            className="anim-logo-float relative w-[70px] h-[60px] -ml-1 shrink-0 flex items-center justify-center"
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
            <h1 className="font-display text-[30px] sm:text-[31.5px] font-extrabold leading-[1.02] tracking-[-0.025em] whitespace-nowrap select-none">
              <span className="text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.45)]">Rewa</span>
              <span className="hub-gradient-text">rds</span>
            </h1>
            <p className="mt-0.5 flex items-center gap-1 text-[11px] sm:text-[11.5px] font-medium text-[#EFE6FF] whitespace-nowrap select-none">
              <span>Play</span>
              <span className="text-[#D44AFF] text-[9px]" aria-hidden="true">•</span>
              <span>Earn</span>
              <span className="text-[#D44AFF] text-[9px]" aria-hidden="true">•</span>
              <span>Get Rewards</span>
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

      {/* Scrollable Body (fits cleanly on portrait Android screen matching reference proportions!) */}
      <div className="no-scrollbar relative z-10 flex-1 overflow-y-auto px-3 pt-1.5 pb-1 flex flex-col gap-[10px] min-h-0">
        {/* 1. DAILY REWARDS HERO BANNER */}
        <section className="relative pt-1 shrink-0" aria-label="Daily Rewards banner">
          {/* Floating golden crown peeking over top-right border */}
          <div
            className="anim-crown-float pointer-events-none absolute -top-[9px] right-[20%] z-30 w-[34px] h-[26px]"
            aria-hidden="true"
          >
            <svg className="w-full h-full overflow-visible" viewBox="0 0 36 28" fill="none">
              <defs>
                <linearGradient id="heroBannerCrown" x1="18" y1="2" x2="18" y2="24" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#FFF7BE" />
                  <stop offset="40%" stopColor="#FFD23F" />
                  <stop offset="85%" stopColor="#F59E0B" />
                  <stop offset="100%" stopColor="#B45309" />
                </linearGradient>
              </defs>
              <path
                d="M3.5 8.5L11 14.5L18 3.5L25 14.5L32.5 8.5L28.8 22.5C28.5 23.4 27.8 24 26.9 24H9.1C8.2 24 7.5 23.4 7.2 22.5L3.5 8.5Z"
                fill="url(#heroBannerCrown)"
                stroke="#FFF2A8"
                strokeWidth="0.9"
                strokeLinejoin="round"
              />
              <circle cx="18" cy="3.2" r="2" fill="#FFFDE6" />
              <circle cx="3.2" cy="8.1" r="1.6" fill="#FFE680" />
              <circle cx="32.8" cy="8.1" r="1.6" fill="#FFE680" />
            </svg>
          </div>

          <div className="neon-panel-card relative w-full h-[126px] rounded-[20px] overflow-visible flex items-center justify-end pr-3.5">
            {/* Inner clipped shimmer background */}
            <div className="pointer-events-none absolute inset-0 rounded-[19px] overflow-hidden" aria-hidden="true">
              <div
                className="absolute inset-0"
                style={{
                  background:
                    'radial-gradient(ellipse 62% 110% at 28% 54%, rgba(205, 0, 255, 0.36) 0%, rgba(44, 9, 82, 0.72) 55%, rgba(16, 3, 32, 0.96) 100%)',
                }}
              />
              <span className="absolute top-0 left-5 right-[25%] h-[1.4px] bg-gradient-to-r from-white/80 via-[#F59BFF]/45 to-transparent" />
            </div>

            {/* Floating 3D Treasure Chest + Coins + Purple Gift Box */}
            <div className="anim-hero-float pointer-events-none absolute -left-[2px] -top-[10px] bottom-[1px] w-[58%] z-10 flex items-center">
              <img
                src="./assets/gamehub/reward_hero_chest.png"
                alt="3D golden treasure chest filled with glowing coins and purple gift box"
                draggable={false}
                referrerPolicy="no-referrer"
                className="w-full h-full object-contain object-left drop-shadow-[0_0_18px_rgba(240,0,255,0.45)]"
                style={{
                  WebkitMaskImage: 'linear-gradient(90deg, #000 0%, #000 91%, transparent 100%)',
                  maskImage: 'linear-gradient(90deg, #000 0%, #000 91%, transparent 100%)',
                }}
              />
            </div>

            {/* Right Text + Claim Now Button */}
            <div className="relative z-20 flex flex-col items-end text-right w-[50%] pl-1">
              <h2 className="font-display text-[20px] sm:text-[21px] font-extrabold leading-tight tracking-[-0.02em] whitespace-nowrap">
                <span className="text-white">Daily </span>
                <span className="hub-gradient-text">Rewards</span>
              </h2>
              <p className="mt-0.5 text-[10.5px] font-medium text-[#F0E4FF] whitespace-nowrap">
                Claim Your <span className="text-[#EE78FF] font-semibold">Free</span> Rewards!
              </p>

              <motion.button
                type="button"
                whileTap={{ scale: 0.94 }}
                onClick={() => {
                  if (!claimedToday) onClaimDaily();
                  else {
                    arcadeAudio.playTap();
                    onOpenDailyCalendar();
                  }
                }}
                className={`relative overflow-hidden mt-2.5 h-[34px] px-4 rounded-full font-display text-[12px] font-bold text-white flex items-center justify-center gap-1.5 whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-white ${
                  claimedToday
                    ? 'bg-[#2C0B4E] border border-[#C665FF]/65 text-[#EAD9FF]'
                    : 'games-card-play-btn'
                }`}
              >
                {!claimedToday && (
                  <span
                    className="anim-shine pointer-events-none absolute inset-y-0 left-0 w-10 bg-gradient-to-r from-transparent via-white/45 to-transparent"
                    aria-hidden="true"
                  />
                )}
                {claimedToday ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-[#4ADE80]" strokeWidth={3} />
                    <span>Claimed</span>
                  </>
                ) : (
                  <>
                    <svg className="relative z-10 w-[14px] h-[14px] text-white shrink-0" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                      <rect x="3" y="8" width="18" height="4" rx="1" />
                      <path d="M5 13H11V20H6.5C5.7 20 5 19.3 5 18.5V13ZM13 13H19V18.5C19 19.3 18.3 20 17.5 20H13V13Z" />
                      <path d="M9 7.8C7.5 7.8 6.6 6.8 6.6 5.6C6.6 4.5 7.5 3.6 8.6 3.6C10 3.6 11 5.1 11.5 7.8H9ZM15 7.8H12.5C13 5.1 14 3.6 15.4 3.6C16.5 3.6 17.4 4.5 17.4 5.6C17.4 6.8 16.5 7.8 15 7.8Z" stroke="currentColor" strokeWidth="1.4" fill="none" />
                    </svg>
                    <span className="relative z-10">Claim Now</span>
                  </>
                )}
              </motion.button>
            </div>
          </div>
        </section>

        {/* 2. DAILY CHECK-IN (7 Days) */}
        <section className="neon-panel-card rounded-[18px] px-2.5 pt-2.5 pb-2.5 shrink-0" aria-label="Daily Check-In">
          <div className="flex items-center justify-between gap-2 mb-2 px-0.5">
            <div className="flex items-center gap-1.5 min-w-0">
              <svg className="w-[15px] h-[15px] text-[#EA80FF] shrink-0" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <rect x="3" y="4" width="18" height="17" rx="3" fillOpacity="0.9" />
                <rect x="6" y="10" width="12" height="8" rx="1.2" fill="#18052D" />
                <path d="M8.5 14L11 16.3L15.5 11.7" stroke="#F09BFF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <h2 className="font-display text-[14.5px] font-bold tracking-[-0.015em] whitespace-nowrap">
                <span className="text-white">Daily Check</span>
                <span className="hub-gradient-text">-In</span>
              </h2>
            </div>

            <button
              type="button"
              onClick={() => {
                arcadeAudio.playTap();
                onOpenDailyCalendar();
              }}
              className="flex items-center gap-0.5 text-[9.5px] font-medium text-[#DFCEFA] hover:text-white whitespace-nowrap shrink-0"
            >
              <span>Check-in for bigger rewards!</span>
              <ChevronRight className="w-3 h-3" />
            </button>
          </div>

          <div className="grid grid-cols-7 gap-[4.5px]">
            {DAILY_REWARD_DAYS.map((item, idx) => {
              const isClaimed = claimedToday ? idx <= activeDayIndex : idx < activeDayIndex;
              const isCurrent = idx === activeDayIndex;
              const isSelected = idx === focusedDay;

              return (
                <motion.button
                  key={item.day}
                  type="button"
                  whileTap={{ scale: 0.93 }}
                  onClick={() => {
                    setFocusedDay(idx);
                    if (isCurrent && !claimedToday) {
                      onClaimDaily();
                    } else {
                      arcadeAudio.playTap();
                      onShowToast(`Day ${item.day} sample reward: ${item.rewardText}`);
                    }
                  }}
                  aria-label={`Day ${item.day}: ${item.rewardText}${isClaimed ? ' (claimed)' : ''}`}
                  className={`relative h-[58px] rounded-[11px] flex flex-col items-center justify-between py-1.5 px-0.5 transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F000FF] ${
                    isCurrent || isSelected
                      ? 'bg-gradient-to-b from-[#490F84] to-[#230642] border-[1.6px] border-[#F8C6FF] shadow-[0_0_12px_rgba(240,0,255,0.7)]'
                      : 'bg-[#120323]/92 border border-[#8B00FF]/45 hover:border-[#D44AFF]/75'
                  }`}
                >
                  <span
                    className={`text-[8.5px] leading-none whitespace-nowrap ${
                      isCurrent ? 'font-bold text-white' : 'font-semibold text-[#E3D3FA]'
                    }`}
                  >
                    Day {item.day}
                  </span>

                  <div
                    className="anim-card-float w-[30px] h-[28px] flex items-center justify-center"
                    style={{ animationDelay: `${idx * 0.25}s` }}
                  >
                    <img
                      src={item.icon}
                      alt={item.label}
                      draggable={false}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-contain drop-shadow-[0_2px_6px_rgba(0,0,0,0.5)]"
                    />
                  </div>

                  {isClaimed && (
                    <span className="absolute -bottom-[4px] -right-[2px] w-[14px] h-[14px] rounded-full bg-gradient-to-br from-[#F000FF] to-[#8B00FF] border border-white flex items-center justify-center shadow-[0_0_8px_rgba(240,0,255,0.85)]">
                      <Check className="w-[8.5px] h-[8.5px] text-white" strokeWidth={3.5} />
                    </span>
                  )}
                </motion.button>
              );
            })}
          </div>
        </section>

        {/* 3. DAILY TASKS */}
        <section className="neon-panel-card rounded-[18px] px-2.5 pt-2.5 pb-2 shrink-0" aria-label="Daily Tasks">
          <div className="flex items-center justify-between gap-2 mb-2 px-0.5">
            <div className="flex items-center gap-1.5 min-w-0">
              <svg className="w-[15px] h-[15px] text-[#F1D8FF] shrink-0" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <rect x="4" y="4" width="16" height="17" rx="3" />
                <path d="M8.5 13L11 15.5L15.8 10.5" stroke="#220540" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <h2 className="font-display text-[14.5px] font-bold tracking-[-0.015em] whitespace-nowrap">
                <span className="text-white">Daily </span>
                <span className="hub-gradient-text">Tasks</span>
              </h2>
            </div>

            <button
              type="button"
              onClick={() => {
                arcadeAudio.playTap();
                onShowToast('Sample daily tasks reset every midnight');
              }}
              className="flex items-center gap-0.5 text-[9.5px] font-medium text-[#DFCEFA] hover:text-white whitespace-nowrap shrink-0"
            >
              <span>Complete tasks &amp; earn coins</span>
              <ChevronRight className="w-3 h-3" />
            </button>
          </div>

          <div className="rounded-[14px] border border-[#9E2BFF]/40 bg-[#110322]/75 divide-y divide-[#9E2BFF]/28 overflow-hidden">
            {DAILY_TASKS.map((task) => {
              const isDone = completedToday.includes(task.id);
              const playReady = task.id === 'play_3' && gamesToday >= 3 && !isDone;
              const btnLabel = isDone ? 'Done' : playReady ? 'Claim' : task.buttonLabel;

              return (
                <div
                  key={task.id}
                  className="flex items-center justify-between gap-2 px-2.5 py-[8px]"
                >
                  <div className="flex items-center gap-2.5 min-w-0 flex-1">
                    <TaskCircleIcon id={task.id} />
                    <div className="min-w-0">
                      <div className="font-display text-[12.2px] font-bold text-white leading-tight truncate">
                        {task.title}
                      </div>
                      <div className="text-[9.5px] text-[#D8C5F4] leading-tight mt-[1px] truncate tabular-nums">
                        {task.id === 'play_3' && !isDone && gamesToday > 0
                          ? `${Math.min(3, gamesToday)}/3 played · ${task.subtitle}`
                          : task.subtitle}
                      </div>
                    </div>
                  </div>

                  {/* Coin stack + reward amount */}
                  <div className="flex items-center gap-1 shrink-0 mr-1">
                    <img
                      src="./assets/gamehub/rw_coins_small.png"
                      alt="Coins"
                      draggable={false}
                      referrerPolicy="no-referrer"
                      className="w-[20px] h-[18px] object-contain drop-shadow-[0_0_6px_rgba(255,210,60,0.45)]"
                    />
                    <span className="font-display text-[12px] font-bold text-white tabular-nums w-[32px]">
                      +{task.coins}
                    </span>
                  </div>

                  {/* Action button */}
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.93 }}
                    onClick={() => onTaskAction(task.id)}
                    className={`relative overflow-hidden shrink-0 w-[64px] h-[28px] rounded-full font-display text-[11px] font-bold flex items-center justify-center gap-1 whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-white ${
                      isDone
                        ? 'bg-[#220B3E] border border-[#4ADE80]/60 text-[#86EFAC]'
                        : 'games-card-play-btn text-white'
                    }`}
                  >
                    {!isDone && (
                      <span
                        className="anim-shine pointer-events-none absolute inset-y-0 left-0 w-7 bg-gradient-to-r from-transparent via-white/35 to-transparent"
                        aria-hidden="true"
                      />
                    )}
                    {isDone && <Check className="w-3 h-3" strokeWidth={3} />}
                    <span className="relative z-10">{btnLabel}</span>
                  </motion.button>
                </div>
              );
            })}
          </div>
        </section>

        {/* 4. REWARDS STORE */}
        <section className="neon-panel-card rounded-[18px] px-2.5 pt-2.5 pb-2.5 shrink-0" aria-label="Rewards Store">
          <div className="flex items-center justify-between gap-2 mb-2 px-0.5">
            <div className="flex items-center gap-1.5 min-w-0">
              <svg className="w-[15px] h-[15px] text-[#F1D0FF] shrink-0" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M7 8V7C7 4.2 9.2 2 12 2C14.8 2 17 4.2 17 7V8H19.5C20.3 8 21 8.7 21 9.5L20 19.5C19.9 20.9 18.7 22 17.3 22H6.7C5.3 22 4.1 20.9 4 19.5L3 9.5C3 8.7 3.7 8 4.5 8H7ZM9 8H15V7C15 5.3 13.7 4 12 4C10.3 4 9 5.3 9 7V8Z" />
              </svg>
              <h2 className="font-display text-[14.5px] font-bold tracking-[-0.015em] whitespace-nowrap">
                <span className="text-white">Rewards </span>
                <span className="hub-gradient-text">Store</span>
              </h2>
            </div>

            <button
              type="button"
              onClick={() => {
                arcadeAudio.playTap();
                onShowToast(`Your sample balance: ${progress.coins.toLocaleString()} coins`);
              }}
              className="flex items-center gap-0.5 text-[9.5px] font-medium text-[#DFCEFA] hover:text-white whitespace-nowrap shrink-0"
            >
              <span>
                Redeem Your <span className="text-[#E156FF] font-semibold">Coins</span>
              </span>
              <ChevronRight className="w-3 h-3" />
            </button>
          </div>

          <div className="grid grid-cols-4 gap-[7px]">
            {REWARDS_STORE_ITEMS.map((item, idx) => (
              <motion.button
                key={item.id}
                type="button"
                whileTap={{ scale: 0.95 }}
                onClick={() => {
                  arcadeAudio.playTap();
                  onSelectStoreItem(item);
                }}
                aria-label={`Redeem ${item.name} for ${item.priceCoins} sample coins`}
                className="game-card-frame group relative rounded-[14px] pt-2 pb-1.5 px-1.5 flex flex-col items-center justify-between h-[90px] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F000FF]"
              >
                <div
                  className="anim-diamond-float w-[42px] h-[36px] flex items-center justify-center"
                  style={{ animationDelay: `${idx * 0.4}s` }}
                >
                  <img
                    src={item.image}
                    alt={item.name}
                    draggable={false}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-contain drop-shadow-[0_2px_10px_rgba(190,0,255,0.45)] group-hover:scale-105 transition-transform"
                  />
                </div>

                <span className="font-display text-[8.8px] sm:text-[9.2px] font-bold text-white leading-none whitespace-nowrap truncate max-w-full">
                  {item.name}
                </span>

                <span className="games-card-play-btn relative overflow-hidden w-full h-[20px] rounded-full flex items-center justify-center gap-1 px-1">
                  <span
                    className="anim-shine pointer-events-none absolute inset-y-0 left-0 w-6 bg-gradient-to-r from-transparent via-white/40 to-transparent"
                    style={{ animationDelay: `${idx * 0.6}s` }}
                    aria-hidden="true"
                  />
                  <span className="relative z-10 w-[12px] h-[12px] rounded-full bg-gradient-to-br from-[#FFF3A1] via-[#FFD000] to-[#D97706] border border-[#FFF8C4] flex items-center justify-center text-[7px] font-black text-[#7C2D12] shrink-0">
                    ★
                  </span>
                  <span className="relative z-10 font-display text-[9.5px] font-extrabold text-white tabular-nums leading-none">
                    {item.priceCoins}
                  </span>
                </span>
              </motion.button>
            ))}
          </div>
        </section>

        {/* 5. BOTTOM PROMOTIONAL TROPHY BANNER */}
        <section className="relative shrink-0 pb-0.5" aria-label="Win More Rewards">
          <div className="games-banner-frame relative w-full h-[56px] rounded-[16px] flex items-center justify-between pr-2.5 overflow-visible">
            {/* Soft warm golden glow behind trophy */}
            <div
              className="anim-gold-pulse pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 w-[72px] h-[48px] rounded-full blur-[16px]"
              style={{ background: 'radial-gradient(circle, rgba(255,210,50,0.48) 0%, transparent 72%)' }}
              aria-hidden="true"
            />

            {/* Floating golden trophy with laurels */}
            <div className="anim-hero-float pointer-events-none absolute left-[4px] -top-[6px] w-[82px] h-[60px] z-20 flex items-center justify-center">
              <img
                src="./assets/gamehub/reward_trophy_laurel.png"
                alt="Golden star trophy with laurel wreaths"
                draggable={false}
                referrerPolicy="no-referrer"
                className="w-full h-full object-contain drop-shadow-[0_3px_10px_rgba(255,190,40,0.55)]"
              />
            </div>

            <div className="relative z-10 pl-[88px] pr-1 min-w-0 flex-1">
              <div className="font-display text-[13.5px] font-extrabold leading-tight whitespace-nowrap truncate">
                <span className="text-white">Win More </span>
                <span className="text-[#FFD84D] drop-shadow-[0_0_8px_rgba(255,205,40,0.5)]">
                  Rewards!
                </span>
              </div>
              <p className="text-[9.2px] font-medium text-[#E8DBFD]/92 whitespace-nowrap truncate mt-[1px]">
                Play More Games &amp; Earn Big!
              </p>
            </div>

            <motion.button
              type="button"
              whileTap={{ scale: 0.94 }}
              onClick={() => {
                arcadeAudio.playLaunch();
                onJoinGames();
              }}
              className="games-card-play-btn relative z-10 overflow-hidden shrink-0 h-[33px] px-3.5 rounded-full font-display text-[11px] font-bold text-white flex items-center gap-0.5 whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <span
                className="anim-shine pointer-events-none absolute inset-y-0 left-0 w-9 bg-gradient-to-r from-transparent via-white/40 to-transparent"
                aria-hidden="true"
              />
              <span className="relative z-10">Join Now</span>
              <ChevronRight className="relative z-10 w-3.5 h-3.5" strokeWidth={2.8} />
            </motion.button>
          </div>
        </section>
      </div>
    </motion.div>
  );
}
