import { motion } from 'motion/react';
import { NavTab } from '../data/games';

interface BottomNavProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
}

const NAV_ITEMS: { id: NavTab; label: string }[] = [
  { id: 'home', label: 'Home' },
  { id: 'games', label: 'Games' },
  { id: 'rewards', label: 'Rewards' },
  { id: 'me', label: 'Me' },
];

function NavIcon({ id, active }: { id: NavTab; active: boolean }) {
  const color = active ? '#FFFFFF' : '#E7DBFF';
  const common = {
    className: 'w-[22px] h-[22px] transition-transform duration-150',
    viewBox: '0 0 24 24',
    fill: 'none',
    'aria-hidden': true as const,
  };

  switch (id) {
    case 'home':
      return (
        <svg {...common}>
          <path
            d="M12 3.1L3.3 10.3C2.8 10.7 3.1 11.5 3.8 11.5H5.4V19.6C5.4 20.3 6 20.9 6.7 20.9H10.1V15.5C10.1 15 10.5 14.6 11 14.6H13C13.5 14.6 13.9 15 13.9 15.5V20.9H17.3C18 20.9 18.6 20.3 18.6 19.6V11.5H20.2C20.9 11.5 21.2 10.7 20.7 10.3L12 3.1Z"
            fill={color}
          />
        </svg>
      );
    case 'games':
      return (
        <svg {...common}>
          <path
            d="M6.6 6.8C4.3 6.8 2.6 8.6 2.2 11.1L1.6 15.2C1.3 17.1 2.7 18.5 4.4 18.5C5.6 18.5 6.6 17.8 7.2 16.7L8.1 15.1H15.9L16.8 16.7C17.4 17.8 18.4 18.5 19.6 18.5C21.3 18.5 22.7 17.1 22.4 15.2L21.8 11.1C21.4 8.6 19.7 6.8 17.4 6.8H6.6Z"
            fill={color}
          />
          <path d="M7.2 9.9V12.9M5.7 11.4H8.7" stroke="#16042A" strokeWidth="1.7" strokeLinecap="round" />
          <circle cx="16.4" cy="10.4" r="1" fill="#16042A" />
          <circle cx="18.1" cy="12" r="1" fill="#16042A" />
        </svg>
      );
    case 'rewards':
      return (
        <svg {...common}>
          <path
            d="M8.8 7.6C7.1 7.6 6.1 6.5 6.1 5.2C6.1 3.9 7.1 3 8.4 3C9.9 3 11.1 4.6 11.6 7.6H8.8ZM15.2 7.6H12.4C12.9 4.6 14.1 3 15.6 3C16.9 3 17.9 3.9 17.9 5.2C17.9 6.5 16.9 7.6 15.2 7.6Z"
            stroke={color}
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <rect x="3.5" y="7.8" width="17" height="4.1" rx="1.2" fill={color} />
          <path
            d="M4.8 12.9H11V19.6C11 20.1 10.6 20.5 10.1 20.5H6.2C5.4 20.5 4.8 19.9 4.8 19.1V12.9ZM13 12.9H19.2V19.1C19.2 19.9 18.6 20.5 17.8 20.5H13.9C13.4 20.5 13 20.1 13 19.6V12.9Z"
            fill={color}
          />
          <rect x="11" y="7.8" width="2" height="4.1" fill={active ? '#A200FF' : '#16042A'} opacity="0.65" />
        </svg>
      );
    case 'me':
      return (
        <svg {...common}>
          <circle cx="12" cy="8.1" r="4" fill={color} />
          <path
            d="M4.6 19.6C4.6 16.1 7.9 13.6 12 13.6C16.1 13.6 19.4 16.1 19.4 19.6C19.4 20.1 19 20.5 18.5 20.5H5.5C5 20.5 4.6 20.1 4.6 19.6Z"
            fill={color}
          />
        </svg>
      );
  }
}

export function BottomNav({ activeTab, onSelectTab }: BottomNavProps) {
  return (
    <div className="relative z-30 w-full px-3.5 pt-2 pb-[max(env(safe-area-inset-bottom),10px)] select-none shrink-0">
      <nav
        aria-label="Primary navigation"
        className="bottom-nav-shell relative grid grid-cols-4 items-center h-[62px] rounded-full p-[3px]"
      >
        {/* Top subtle white-purple specular arc along nav shell */}
        <div
          className="pointer-events-none absolute -top-[1px] left-[8%] right-[8%] h-[1.5px] rounded-full opacity-75"
          style={{
            background:
              'linear-gradient(90deg, transparent 0%, rgba(255,215,255,0.85) 18%, rgba(220,120,255,0.45) 50%, rgba(255,215,255,0.4) 82%, transparent 100%)',
          }}
          aria-hidden="true"
        />

        {NAV_ITEMS.map((item, idx) => {
          const isActive = activeTab === item.id;
          const nextItem = NAV_ITEMS[idx + 1];
          const showDivider =
            idx < NAV_ITEMS.length - 1 && !isActive && nextItem?.id !== activeTab;

          return (
            <div key={item.id} className="relative h-full flex items-center justify-center">
              <motion.button
                type="button"
                onClick={() => onSelectTab(item.id)}
                whileTap={{ scale: 0.94 }}
                aria-current={isActive ? 'page' : undefined}
                className="relative z-10 flex flex-col items-center justify-center w-full h-full rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F000FF]"
              >
                {isActive && (
                  <motion.div
                    layoutId="activeNavPill"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="nav-active-pill absolute inset-0 rounded-full"
                  />
                )}
                <span className="relative z-10 flex flex-col items-center justify-center gap-[2px]">
                  <NavIcon id={item.id} active={isActive} />
                  <span
                    className={`text-[11px] leading-none whitespace-nowrap transition-colors duration-150 ${
                      isActive ? 'font-bold text-white' : 'font-medium text-[#E5D7FB]/90'
                    }`}
                  >
                    {item.label}
                  </span>
                </span>
              </motion.button>

              {showDivider && (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute right-0 top-[24%] bottom-[24%] w-[1px] bg-gradient-to-b from-transparent via-[#B86BFF]/35 to-transparent"
                />
              )}
            </div>
          );
        })}
      </nav>
    </div>
  );
}
