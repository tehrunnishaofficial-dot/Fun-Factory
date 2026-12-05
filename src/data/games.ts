export type GameId =
  | 'ludo'
  | 'carrom'
  | 'pool'
  | 'fruit'
  | 'candy'
  | 'tictactoe'
  | 'bubble'
  | 'chess';

export type NavTab = 'home' | 'games' | 'rewards' | 'me';

export type GameCategory = 'Board' | 'Arcade' | 'Puzzle';
export type GamesTabCategory = 'All Games' | 'Action' | 'Puzzle' | 'Board';

export interface GameItem {
  id: GameId;
  name: string;
  category: GameCategory;
  tabCategory: Exclude<GamesTabCategory, 'All Games'>;
  image: string;
  gamesTabImage: string;
  shortDesc: string;
  playersLabel: string;
  tagline: string;
  rewardCoins: number;
  floatDelay: string;
}

export const POPULAR_GAMES: GameItem[] = [
  {
    id: 'ludo',
    name: 'Ludo',
    category: 'Board',
    tabCategory: 'Board',
    image: './assets/gamehub/card_ludo.png',
    gamesTabImage: './assets/gamehub/games_tab_ludo.png',
    shortDesc: 'Roll & Win!',
    playersLabel: '2-4 Players',
    tagline: 'Roll dice & race your tokens home vs bot',
    rewardCoins: 60,
    floatDelay: '0s',
  },
  {
    id: 'carrom',
    name: 'Carrom',
    category: 'Board',
    tabCategory: 'Board',
    image: './assets/gamehub/card_carrom.png',
    gamesTabImage: './assets/gamehub/games_tab_carrom.png',
    shortDesc: 'Pocket & Win!',
    playersLabel: '2 Players',
    tagline: 'Flick the striker & pocket coins + Queen',
    rewardCoins: 75,
    floatDelay: '0.45s',
  },
  {
    id: 'pool',
    name: '8 Ball Pool',
    category: 'Arcade',
    tabCategory: 'Action',
    image: './assets/gamehub/card_pool.png',
    gamesTabImage: './assets/gamehub/games_tab_pool.png',
    shortDesc: 'Shoot & Win!',
    playersLabel: '1-2 Players',
    tagline: 'Aim cue stick & sink every ball + the 8',
    rewardCoins: 80,
    floatDelay: '0.9s',
  },
  {
    id: 'fruit',
    name: 'Fruit Cutting',
    category: 'Arcade',
    tabCategory: 'Action',
    image: './assets/gamehub/card_fruit.png',
    gamesTabImage: './assets/gamehub/games_tab_fruit.png',
    shortDesc: 'Slice & Score!',
    playersLabel: '1 Player',
    tagline: 'Swipe fast to slice fruits, dodge bombs',
    rewardCoins: 55,
    floatDelay: '1.35s',
  },
  {
    id: 'candy',
    name: 'Candy Crush',
    category: 'Puzzle',
    tabCategory: 'Puzzle',
    image: './assets/gamehub/card_candy.png',
    gamesTabImage: './assets/gamehub/games_tab_candy.png',
    shortDesc: 'Match & Blast!',
    playersLabel: '1 Player',
    tagline: 'Match 3+ neon candies in sweet combos',
    rewardCoins: 65,
    floatDelay: '0.25s',
  },
  {
    id: 'tictactoe',
    name: 'Tic Tac Toe',
    category: 'Board',
    tabCategory: 'Board',
    image: './assets/gamehub/card_tictactoe.png',
    gamesTabImage: './assets/gamehub/games_tab_tictactoe.png',
    shortDesc: 'Think & Win!',
    playersLabel: '1 Player',
    tagline: 'Outsmart the neon AI or play a friend',
    rewardCoins: 40,
    floatDelay: '0.7s',
  },
  {
    id: 'bubble',
    name: 'Bubble Shooter',
    category: 'Puzzle',
    tabCategory: 'Puzzle',
    image: './assets/gamehub/card_bubble.png',
    gamesTabImage: './assets/gamehub/games_tab_bubble.png',
    shortDesc: 'Pop & Clear!',
    playersLabel: '1 Player',
    tagline: 'Bounce & pop colorful bubble clusters',
    rewardCoins: 70,
    floatDelay: '1.15s',
  },
  {
    id: 'chess',
    name: 'Chess',
    category: 'Board',
    tabCategory: 'Board',
    image: './assets/gamehub/card_chess.png',
    gamesTabImage: './assets/gamehub/games_tab_chess.png',
    shortDesc: 'Plan & Checkmate!',
    playersLabel: '1 Player',
    tagline: 'Classic 8×8 strategy vs tactical AI bot',
    rewardCoins: 100,
    floatDelay: '1.6s',
  },
];

export const DAILY_REWARD_DAYS = [
  { day: 1, coins: 100, label: 'Starter Bonus', icon: './assets/gamehub/rw_store_coins.png', rewardText: '+100 Coins' },
  { day: 2, coins: 150, label: 'Lucky Streak', icon: './assets/gamehub/rw_coins_small.png', rewardText: '+150 Coins' },
  { day: 3, coins: 200, diamonds: 15, label: 'Gem Drop', icon: './assets/gamehub/rw_day3_diamond.png', rewardText: '+15 Diamonds' },
  { day: 4, coins: 300, label: 'Turbo Boost', icon: './assets/gamehub/rw_coins_small.png', rewardText: '+300 Coins' },
  { day: 5, coins: 450, label: 'Arcade Crate', icon: './assets/gamehub/rw_day5_chest.png', rewardText: '+450 Coins' },
  { day: 6, coins: 500, diamonds: 30, label: 'Twin Gems', icon: './assets/gamehub/rw_day6_diamonds.png', rewardText: '+30 Diamonds' },
  { day: 7, coins: 1000, diamonds: 50, label: 'Royal Jackpot', icon: './assets/gamehub/rw_day7_chest.png', rewardText: '+1,000 Coins' },
];

export type DailyTaskId = 'play_3' | 'watch_ad' | 'share_app';

export interface DailyTaskItem {
  id: DailyTaskId;
  title: string;
  subtitle: string;
  coins: number;
  buttonLabel: string;
}

export const DAILY_TASKS: DailyTaskItem[] = [
  {
    id: 'play_3',
    title: 'Play 3 Games',
    subtitle: 'Earn 100 Coins',
    coins: 100,
    buttonLabel: 'Go',
  },
  {
    id: 'watch_ad',
    title: 'Watch Ad Video',
    subtitle: 'Earn 50 Coins',
    coins: 50,
    buttonLabel: 'Watch',
  },
  {
    id: 'share_app',
    title: 'Share App',
    subtitle: 'Earn 200 Coins',
    coins: 200,
    buttonLabel: 'Share',
  },
];

export interface StoreRewardItem {
  id: string;
  name: string;
  priceCoins: number;
  image: string;
  sampleGrant: string;
}

export const REWARDS_STORE_ITEMS: StoreRewardItem[] = [
  {
    id: 'coins_pack',
    name: '500 Coins',
    priceCoins: 100,
    image: './assets/gamehub/rw_store_coins.png',
    sampleGrant: 'Sample Coin Bundle (Demo)',
  },
  {
    id: 'diamonds_pack',
    name: '100 Diamonds',
    priceCoins: 200,
    image: './assets/gamehub/rw_store_diamond.png',
    sampleGrant: '+100 Sample Diamonds',
  },
  {
    id: 'premium_crown',
    name: 'Premium Crown',
    priceCoins: 300,
    image: './assets/gamehub/rw_store_crown.png',
    sampleGrant: 'Profile Crown Frame (Preview)',
  },
  {
    id: 'special_gift',
    name: 'Special Gift',
    priceCoins: 500,
    image: './assets/gamehub/rw_store_gift.png',
    sampleGrant: 'Mystery Arcade Box (Preview)',
  },
];

export const AVATAR_PRESETS = [
  { id: 'warrior', label: 'Shadow Hero', image: './assets/gamehub/profile_avatar.png', gradient: 'from-[#8B00FF] to-[#F000FF]' },
  { id: 'controller', label: 'Neon Gamer', image: './assets/gamehub/logo_controller.png', gradient: 'from-[#3B0764] to-[#B000FF]' },
  { id: 'knight', label: 'Chess Master', image: './assets/gamehub/card_chess.png', gradient: 'from-[#1E1B4B] to-[#9333EA]' },
  { id: 'pool', label: '8-Ball Pro', image: './assets/gamehub/card_pool.png', gradient: 'from-[#0F172A] to-[#7E22CE]' },
] as const;

export const SAMPLE_LEADERBOARD = [
  { rank: 1, name: 'AaravX', level: 14, wins: 64, coins: 4820 },
  { rank: 2, name: 'ZoyaNeon', level: 12, wins: 51, coins: 3940 },
  { rank: 3, name: 'RohanPro', level: 11, wins: 44, coins: 3410 },
  { rank: 4, name: 'MiraPlays', level: 9, wins: 32, coins: 2650 },
  { rank: 5, name: 'KabirAce', level: 7, wins: 19, coins: 1790 },
];

export interface AppSettings {
  soundEnabled: boolean;
  hapticsEnabled: boolean;
  animationsEnabled: boolean;
}

export interface PlayerProfile {
  username: string;
  playerId: string;
  bio: string;
  avatarId: (typeof AVATAR_PRESETS)[number]['id'];
  hasCrownBadge: boolean;
}

export interface PlayerProgress {
  profile: PlayerProfile;
  coins: number;
  diamonds: number;
  totalWins: number;
  playTimeMinutes: number;
  rating: number;
  streakDay: number; // 0..6 next index to claim
  lastClaimDate: string | null; // YYYY-MM-DD
  completedTasksDate: string | null;
  completedTasks: DailyTaskId[];
  todayGamesPlayed: number;
  todayGamesDate: string | null;
  lastPlayedGame: GameId;
  bestScores: Partial<Record<GameId, number>>;
  gamesPlayed: number;
}

const SETTINGS_KEY = 'nexa_arcade_settings_v1';
const PROGRESS_KEY = 'nexa_arcade_progress_v2';

export function generatePlayerId(): string {
  const num = Math.floor(10000 + Math.random() * 89999);
  return `NA${num}`;
}

export const DEFAULT_SETTINGS: AppSettings = {
  soundEnabled: true,
  hapticsEnabled: true,
  animationsEnabled: true,
};

export function createDefaultProgress(): PlayerProgress {
  return {
    profile: {
      username: 'Guest Player',
      playerId: generatePlayerId(),
      bio: 'Game On!',
      avatarId: 'warrior',
      hasCrownBadge: true,
    },
    coins: 250,
    diamonds: 25,
    totalWins: 0,
    playTimeMinutes: 18,
    rating: 4.8,
    streakDay: 0,
    lastClaimDate: null,
    completedTasksDate: null,
    completedTasks: [],
    todayGamesPlayed: 0,
    todayGamesDate: null,
    lastPlayedGame: 'fruit',
    bestScores: {},
    gamesPlayed: 0,
  };
}

export const DEFAULT_PROGRESS: PlayerProgress = createDefaultProgress();

export function computePlayerLevel(p: PlayerProgress): number {
  return Math.max(1, 1 + Math.floor((p.gamesPlayed * 2 + p.totalWins * 5 + p.streakDay * 2) / 6));
}

export function formatPlayTime(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h <= 0) return `${m}m`;
  return `${h}h ${m}m`;
}

export function getTodayKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function loadSettings(): AppSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(s: AppSettings): void {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(s));
  } catch {
    // ignore storage quota errors
  }
}

export function loadProgress(): PlayerProgress {
  try {
    const raw = localStorage.getItem(PROGRESS_KEY);
    const base = createDefaultProgress();
    if (!raw) {
      // Migrate coins/gamesPlayed from v1 if present
      const v1 = localStorage.getItem('nexa_arcade_progress_v1');
      if (v1) {
        const parsedV1 = JSON.parse(v1);
        return {
          ...base,
          coins: typeof parsedV1.coins === 'number' ? parsedV1.coins : base.coins,
          streakDay: typeof parsedV1.streakDay === 'number' ? parsedV1.streakDay : 0,
          lastClaimDate: parsedV1.lastClaimDate ?? null,
          gamesPlayed: typeof parsedV1.gamesPlayed === 'number' ? parsedV1.gamesPlayed : 0,
          bestScores: parsedV1.bestScores ?? {},
          lastPlayedGame: parsedV1.lastPlayedGame ?? 'fruit',
        };
      }
      return base;
    }
    const parsed = JSON.parse(raw);
    return {
      ...base,
      ...parsed,
      profile: {
        ...base.profile,
        ...(parsed.profile ?? {}),
      },
      completedTasks: Array.isArray(parsed.completedTasks) ? parsed.completedTasks : [],
    };
  } catch {
    return createDefaultProgress();
  }
}

export function saveProgress(p: PlayerProgress): void {
  try {
    localStorage.setItem(PROGRESS_KEY, JSON.stringify(p));
  } catch {
    // ignore storage quota errors
  }
}
