import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { GameId, GamesTabCategory, POPULAR_GAMES } from '../data/games';
import { arcadeAudio } from '../utils/audio';

interface GamesScreenProps {
  gearSpin: number;
  onOpenSettings: () => void;
  onOpenRewards: () => void;
  onPlayGame: (id: GameId) => void;
  onBannerTap: () => void;
}

const CATEGORIES: GamesTabCategory[] = ['All Games', 'Action', 'Puzzle', 'Board'];

function CategoryIcon({ category, active }: { category: GamesTabCategory; active: boolean }) {
  const fill = active ? '#FFFFFF' : '#F0D9FF';
  const cls = 'w-[14px] h-[14px] shrink-0';

  switch (category) {
    case 'All Games':
      return (
        <svg className={cls} viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M12 2.4L14.9 8.4L21.5 9.3L16.7 13.9L17.9 20.5L12 17.3L6.1 20.5L7.3 13.9L2.5 9.3L9.1 8.4L12 2.4Z"
            fill={fill}
            stroke={fill}
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'Action':
      return (
        <svg className={cls} viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M13.5 2L4.8 13.6H11.5L10.3 22L19.2 10.2H12.6L13.5 2Z"
            fill={active ? '#FFFFFF' : '#E7A8FF'}
          />
        </svg>
      );
    case 'Puzzle':
      return (
        <svg className={cls} viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M10.2 3.2C11.4 3.2 12.4 4.1 12.4 5.3C12.4 5.6 12.3 5.9 12.2 6.2H16.2C17.1 6.2 17.8 6.9 17.8 7.8V11.2C18.1 11.1 18.4 11 18.7 11C19.9 11 20.8 12 20.8 13.2C20.8 14.4 19.9 15.4 18.7 15.4C18.4 15.4 18.1 15.3 17.8 15.2V18.6C17.8 19.5 17.1 20.2 16.2 20.2H12.4C12.6 19.9 12.7 19.5 12.7 19.1C12.7 17.9 11.7 17 10.5 17C9.3 17 8.3 17.9 8.3 19.1C8.3 19.5 8.4 19.9 8.6 20.2H5.8C4.9 20.2 4.2 19.5 4.2 18.6V14.8C4.5 15 4.9 15.1 5.3 15.1C6.5 15.1 7.4 14.1 7.4 12.9C7.4 11.7 6.5 10.7 5.3 10.7C4.9 10.7 4.5 10.8 4.2 11V7.8C4.2 6.9 4.9 6.2 5.8 6.2H8.2C8.1 5.9 8 5.6 8 5.3C8 4.1 9 3.2 10.2 3.2Z"
            fill={fill}
          />
        </svg>
      );
    case 'Board':
      return (
        <svg className={cls} viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="M12 2.5L20 7.1V16.9L12 21.5L4 16.9V7.1L12 2.5Z" fill={fill} />
          <path d="M12 12L20 7.1M12 12L4 7.1M12 12V21.5" stroke="#240844" strokeWidth="1.2" opacity="0.55" />
          <circle cx="12" cy="7.2" r="1.05" fill="#240844" />
          <circle cx="7.4" cy="11.6" r="0.95" fill="#240844" />
          <circle cx="9.2" cy="15.2" r="0.95" fill="#240844" />
          <circle cx="15.4" cy="11.6" r="0.95" fill="#240844" />
          <circle cx="17.2" cy="14.6" r="0.95" fill="#240844" />
          <circle cx="14.6" cy="16.4" r="0.95" fill="#240844" />
        </svg>
      );
  }
}

function PurpleHeart({ className = 'w-3.5 h-3.5' }: { className?: string }) {
  return (
    <svg
      className={`${className} inline-block shrink-0 drop-shadow-[0_0_6px_rgba(220,0,255,0.8)]`}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M12 20.6C12 20.6 3.5 15.2 3.5 9.1C3.5 6.2 5.7 4 8.4 4C10.1 4 11.4 4.9 12 6.2C12.6 4.9 13.9 4 15.6 4C18.3 4 20.5 6.2 20.5 9.1C20.5 15.2 12 20.6 12 20.6Z"
        fill="url(#heartNeonGrad)"
      />
      <defs>
        <linearGradient id="heartNeonGrad" x1="12" y1="4" x2="12" y2="21" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#F554FF" />
          <stop offset="100%" stopColor="#A600FF" />
        </linearGradient>
      </defs>
    </svg>
  );
}

function CrownBadge({ delay }: { delay: string }) {
  return (
    <div
      className="anim-crown-float pointer-events-none absolute -top-[5px] -right-[2px] z-30 w-[26px] h-[22px] flex items-center justify-center"
      style={{ animationDelay: delay }}
      aria-hidden="true"
    >
      <svg className="w-full h-full overflow-visible" viewBox="0 0 32 26" fill="none">
        <defs>
          <linearGradient id="goldCrownFill" x1="16" y1="2" x2="16" y2="22" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFF5B3" />
            <stop offset="35%" stopColor="#FFD23F" />
            <stop offset="78%" stopColor="#F59E0B" />
            <stop offset="100%" stopColor="#C2410C" />
          </linearGradient>
        </defs>
        <path
          d="M3.5 8.5L10.2 13.8L16 4.2L21.8 13.8L28.5 8.5L25.4 20.8C25.2 21.5 24.6 22 23.8 22H8.2C7.4 22 6.8 21.5 6.6 20.8L3.5 8.5Z"
          fill="url(#goldCrownFill)"
          stroke="#FFF2A8"
          strokeWidth="0.9"
          strokeLinejoin="round"
        />
        <rect x="7.4" y="18.6" width="17.2" height="2.4" rx="1.2" fill="#B45309" opacity="0.5" />
        <circle cx="16" cy="3.8" r="1.7" fill="#FFFBE0" />
        <circle cx="3.2" cy="8.1" r="1.4" fill="#FFE680" />
        <circle cx="28.8" cy="8.1" r="1.4" fill="#FFE680" />
      </svg>
    </div>
  );
}

function PlayersIcon() {
  return (
    <svg
      className="w-[10.5px] h-[10.5px] shrink-0 text-[#D946FF]"
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <circle cx="9" cy="8.2" r="3.6" />
      <path d="M2.5 19.2C2.5 15.8 5.4 13.5 9 13.5C12.6 13.5 15.5 15.8 15.5 19.2V20H2.5V19.2Z" />
      <circle cx="16.8" cy="9.4" r="2.7" opacity="0.82" />
      <path d="M15.4 14.1C18.6 14.3 21.2 16.3 21.2 19.2V20H16.5V19.1C16.5 17.2 16.1 15.4 15.4 14.1Z" opacity="0.82" />
    </svg>
  );
}

export function GamesScreen({
  gearSpin,
  onOpenSettings,
  onOpenRewards,
  onPlayGame,
  onBannerTap,
}: GamesScreenProps) {
  const [selectedCategory, setSelectedCategory] = useState<GamesTabCategory>('All Games');

  const visibleGames =
    selectedCategory === 'All Games'
      ? POPULAR_GAMES
      : POPULAR_GAMES.filter((g) => g.tabCategory === selectedCategory);

  return (
    <motion.div
      key="games-screen"
      initial={{ opacity: 0, x: 14 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -14 }}
      transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
      className="relative z-10 flex-1 flex flex-col min-h-0 overflow-hidden"
    >
      {/* Header matching the attached Games Tab reference */}
      <header className="relative z-20 flex items-center justify-between px-4 pt-1 pb-1 shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          {/* Glowing crowned gaming controller logo */}
          <motion.button
            type="button"
            whileTap={{ scale: 0.92 }}
            onClick={() => {
              arcadeAudio.playTap();
              onOpenRewards();
            }}
            aria-label="Fun Factory logo"
            className="anim-logo-float relative w-[74px] h-[64px] -ml-1 shrink-0 flex items-center justify-center focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F000FF] rounded-2xl"
          >
            <img
              src="./assets/gamehub/logo_controller.png"
              alt="Glowing purple gaming controller logo with gold crown"
              draggable={false}
              referrerPolicy="no-referrer"
              className="w-full h-full object-contain drop-shadow-[0_0_14px_rgba(210,0,255,0.68)]"
            />
          </motion.button>

          {/* Title "Games" (Ga white + mes neon purple gradient) & Subtitle */}
          <div className="flex flex-col justify-center min-w-0 -mt-0.5">
            <h1 className="font-display text-[32px] sm:text-[33.5px] font-extrabold leading-[1.02] tracking-[-0.025em] whitespace-nowrap select-none">
              <span className="text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.45)]">Ga</span>
              <span className="hub-gradient-text">mes</span>
            </h1>
            <p className="mt-0.5 flex items-center gap-1.5 text-[11.5px] sm:text-[12px] font-medium tracking-[0.005em] text-[#EFE6FF] whitespace-nowrap select-none">
              <span>Play Your Favourite Games</span>
              <PurpleHeart className="w-[12.5px] h-[12.5px]" />
            </p>
          </div>
        </div>

        {/* Top-Right Glowing Circular Settings Icon */}
        <motion.button
          type="button"
          whileTap={{ scale: 0.9 }}
          onClick={() => {
            arcadeAudio.playTap();
            onOpenSettings();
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

      {/* Horizontal Category Selector */}
      <div
        className="relative z-20 px-2.5 pt-1.5 pb-2.5 shrink-0"
        role="tablist"
        aria-label="Game categories"
      >
        <div className="flex items-center justify-between gap-[7px] overflow-x-auto no-scrollbar py-0.5 px-0.5">
          {CATEGORIES.map((cat) => {
            const isActive = selectedCategory === cat;
            return (
              <motion.button
                key={cat}
                type="button"
                role="tab"
                aria-selected={isActive}
                whileTap={{ scale: 0.95 }}
                onClick={() => {
                  if (selectedCategory !== cat) {
                    arcadeAudio.playTab();
                    setSelectedCategory(cat);
                  }
                }}
                className={`relative h-[34px] rounded-full px-2.5 sm:px-3 flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 text-[11.2px] sm:text-[11.6px] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F000FF] ${
                  isActive ? 'text-white font-bold' : 'games-cat-inactive text-[#F1E6FF] font-semibold hover:border-[#D95BFF]'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="gamesCategoryPill"
                    transition={{ type: 'spring', stiffness: 430, damping: 32 }}
                    className="games-cat-active absolute inset-0 rounded-full"
                    aria-hidden="true"
                  />
                )}
                <span className="relative z-10 flex items-center gap-1.5">
                  <CategoryIcon category={cat} active={isActive} />
                  <span>{cat}</span>
                </span>
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* Scrollable Main Area (fits all 8 cards + banner cleanly inside 1 portrait screen on standard Android ratio!) */}
      <div className="no-scrollbar relative z-10 flex-1 overflow-y-auto px-2.5 pb-1 flex flex-col justify-between min-h-0">
        {/* 2-Column Game Cards Grid */}
        <motion.div
          layout
          className="grid grid-cols-2 gap-x-[10px] gap-y-[12px] pt-1"
        >
          <AnimatePresence mode="popLayout">
            {visibleGames.map((game, idx) => {
              const isBubble = game.id === 'bubble';
              const isCompactTitle =
                game.id === 'fruit' || game.id === 'candy' || game.id === 'tictactoe' || game.id === 'pool';

              return (
                <motion.div
                  key={game.id}
                  layout
                  initial={{ opacity: 0, scale: 0.92, y: 8 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.9, y: 6 }}
                  transition={{ duration: 0.2, delay: idx * 0.025 }}
                  className="anim-card-float relative"
                  style={{ animationDelay: game.floatDelay }}
                >
                  {/* Floating Golden Premium Crown Badge (top-right corner) */}
                  <CrownBadge delay={`${idx * 0.35}s`} />

                  {/* Diagonal gold ribbon glow tucked right behind crown */}
                  <motion.div
                    role="button"
                    tabIndex={0}
                    whileTap={{ scale: 0.965 }}
                    transition={{ duration: 0.14 }}
                    onClick={() => onPlayGame(game.id)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        onPlayGame(game.id);
                      }
                    }}
                    aria-label={`Play ${game.name} — ${game.shortDesc}`}
                    className="games-wide-card group relative w-full h-[112px] sm:h-[116px] rounded-[17px] overflow-hidden cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F000FF]"
                    style={{ animationDelay: `${idx * 0.4}s` }}
                  >
                    {/* Subtle diagonal sheen sweeping across the card */}
                    <span
                      className="anim-shine pointer-events-none absolute inset-y-0 left-0 w-[44px] bg-gradient-to-r from-transparent via-white/[0.08] to-transparent z-20"
                      style={{ animationDelay: `${idx * 0.75}s`, animationDuration: '5.6s' }}
                      aria-hidden="true"
                    />

                    {/* Subtle top-left white-lavender specular glint */}
                    <span
                      className="pointer-events-none absolute top-0 left-3 right-[52%] h-[1.2px] bg-gradient-to-r from-white/75 via-[#F09BFF]/40 to-transparent z-20"
                      aria-hidden="true"
                    />

                    {/* Warm amber diagonal glow corner under golden crown */}
                    <span
                      className="pointer-events-none absolute -top-2 -right-2 w-11 h-8 rotate-[24deg] bg-gradient-to-b from-[#FFCA28]/45 to-transparent blur-[3px] z-10"
                      aria-hidden="true"
                    />
                    <span
                      className="pointer-events-none absolute top-[11px] -right-[6px] w-[38px] h-[1.5px] rotate-[24deg] bg-gradient-to-r from-[#F59E0B]/20 via-[#FFD85A]/80 to-[#F59E0B]/40 z-20"
                      aria-hidden="true"
                    />

                    {/* Left High-Res 3D Game Illustration from attached reference */}
                    <div className="relative w-[50%] h-full overflow-hidden">
                      <img
                        src={game.gamesTabImage}
                        alt={game.name}
                        draggable={false}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover object-left transition-transform duration-200 group-hover:scale-[1.05]"
                      />
                      {/* Seamless right fade blending illustration into dark violet card body */}
                      <div
                        className="pointer-events-none absolute inset-y-0 right-0 w-7"
                        style={{
                          background:
                            'linear-gradient(90deg, rgba(18,3,36,0) 0%, rgba(16,3,32,0.88) 82%, #110322 100%)',
                        }}
                        aria-hidden="true"
                      />
                    </div>

                    {/* Right Info Column: Title, short desc, players */}
                    <div className="absolute left-[48.5%] right-[6px] top-[11px] z-10 flex flex-col items-start min-w-0">
                      <h2
                        className={`font-display font-bold text-white tracking-[-0.025em] drop-shadow-[0_1px_4px_rgba(0,0,0,0.8)] ${
                          isBubble
                            ? 'text-[12.6px] leading-[1.02] pr-4'
                            : isCompactTitle
                            ? 'text-[12.3px] sm:text-[12.8px] leading-[1.08] whitespace-nowrap truncate w-full pr-1'
                            : 'text-[14.2px] leading-[1.08] whitespace-nowrap truncate w-full pr-3'
                        }`}
                      >
                        {isBubble ? (
                          <>
                            <span className="block">Bubble</span>
                            <span className="block">Shooter</span>
                          </>
                        ) : (
                          game.name
                        )}
                      </h2>

                      <p
                        className={`text-[9.2px] sm:text-[9.6px] font-medium text-[#EEE2FF]/92 leading-tight whitespace-nowrap truncate w-full ${
                          isBubble ? 'mt-[2px]' : 'mt-[4px]'
                        }`}
                      >
                        {game.shortDesc}
                      </p>

                      <div
                        className={`flex items-center gap-[3.5px] text-[8.4px] sm:text-[8.8px] font-medium text-[#DFCFFA]/90 whitespace-nowrap ${
                          isBubble ? 'mt-[3px]' : 'mt-[5px]'
                        }`}
                      >
                        <PlayersIcon />
                        <span className="tabular-nums">{game.playersLabel}</span>
                      </div>
                    </div>

                    {/* Bottom-Right Glowing Play Now Pill Button (overlaps slightly left matching screenshot!) */}
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.92 }}
                      onClick={(e) => {
                        e.stopPropagation();
                        onPlayGame(game.id);
                      }}
                      className="games-card-play-btn absolute right-[7px] bottom-[7px] z-20 overflow-hidden h-[25px] w-[101px] max-w-[59%] rounded-full flex items-center justify-center gap-1.5 px-2.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
                      style={{ animationDelay: `${idx * 0.32}s` }}
                    >
                      {/* Glossy top inner rim */}
                      <span
                        className="pointer-events-none absolute top-[1px] left-2.5 right-2.5 h-[40%] rounded-full bg-gradient-to-b from-white/30 to-transparent"
                        aria-hidden="true"
                      />
                      {/* Moving gradient shine */}
                      <span
                        className="anim-shine pointer-events-none absolute inset-y-0 left-0 w-9 bg-gradient-to-r from-transparent via-white/45 to-transparent"
                        style={{ animationDelay: `${idx * 0.55}s` }}
                        aria-hidden="true"
                      />
                      <svg
                        className="relative z-10 w-[10px] h-[10px] text-white shrink-0"
                        viewBox="0 0 24 24"
                        fill="currentColor"
                        aria-hidden="true"
                      >
                        <path d="M6 4.6C4.9 4 3.5 4.8 3.5 6.1V17.9C3.5 19.2 4.9 20 6 19.4L18.5 13.5C19.6 12.9 19.6 11.1 18.5 10.5L6 4.6Z" />
                      </svg>
                      <span className="relative z-10 font-display text-[10.4px] font-bold tracking-[0.005em] text-white whitespace-nowrap leading-none">
                        Play Now
                      </span>
                    </motion.button>
                  </motion.div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </motion.div>

        {/* Bottom "More Games Coming Soon!" Neon Banner */}
        <section className="relative mt-3 mb-0.5 pt-1.5 shrink-0" aria-label="More games coming soon">
          <motion.button
            type="button"
            whileTap={{ scale: 0.98 }}
            onClick={() => {
              arcadeAudio.playTap();
              onBannerTap();
            }}
            className="games-banner-frame relative w-full h-[54px] rounded-[16px] flex items-center text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F000FF]"
          >
            {/* Inner clipped decor container for highlights & faint controller silhouette */}
            <div className="pointer-events-none absolute inset-0 rounded-[15px] overflow-hidden" aria-hidden="true">
              <div className="absolute top-0 left-4 right-[40%] h-[1.4px] bg-gradient-to-r from-white/75 via-[#F09BFF]/40 to-transparent" />
              <div className="absolute -bottom-3 left-6 w-24 h-8 rounded-full bg-[#F000FF]/45 blur-[12px]" />

              {/* Subtle tilted translucent purple gamepad silhouette on right */}
              <svg
                className="absolute right-[6px] top-1/2 -translate-y-1/2 w-[66px] h-[52px] -rotate-[12deg] text-[#8B2BFF]/30"
                viewBox="0 0 64 48"
                fill="currentColor"
              >
                <path d="M18 11C11 11 6 16.5 5 24L3.5 35C2.8 40.5 6.8 44 11.6 44C15.2 44 18.2 42 20 38.6L22.8 33.5H41.2L44 38.6C45.8 42 48.8 44 52.4 44C57.2 44 61.2 40.5 60.5 35L59 24C58 16.5 53 11 46 11H18Z" />
                <path d="M18 19V27M14 23H22" stroke="#16042A" strokeWidth="3.2" strokeLinecap="round" />
                <circle cx="44" cy="20" r="2.2" fill="#16042A" />
                <circle cx="49" cy="24" r="2.2" fill="#16042A" />
                <circle cx="44" cy="28" r="2.2" fill="#16042A" />
                <circle cx="39" cy="24" r="2.2" fill="#16042A" />
              </svg>
            </div>

            {/* Bouncing 3D Golden Treasure Chest overflowing with purple gems */}
            <div className="anim-gift-bounce pointer-events-none absolute left-[4px] -top-[10px] z-20 w-[86px] h-[64px] flex items-center justify-center">
              <img
                src="./assets/gamehub/games_tab_chest.png"
                alt="Golden treasure chest filled with glowing purple gems"
                draggable={false}
                referrerPolicy="no-referrer"
                className="w-full h-full object-contain drop-shadow-[0_4px_12px_rgba(210,0,255,0.65)]"
              />
            </div>

            {/* Banner Text */}
            <div className="relative z-10 pl-[94px] pr-14 min-w-0">
              <div className="font-display text-[13.5px] sm:text-[14px] font-bold leading-tight tracking-[-0.015em] whitespace-nowrap">
                <span className="text-white">More Games </span>
                <span className="hub-gradient-text">Coming Soon!</span>
              </div>
              <p className="mt-[2px] flex items-center gap-1 text-[9.5px] font-medium text-[#E8DAFD]/92 whitespace-nowrap">
                <span>Stay Tuned for New Games...</span>
                <PurpleHeart className="w-[10px] h-[10px]" />
              </p>
            </div>
          </motion.button>
        </section>
      </div>
    </motion.div>
  );
}
