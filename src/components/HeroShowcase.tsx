import { motion } from 'motion/react';

interface HeroShowcaseProps {
  onHeroTap: () => void;
}

function SparkleStar({
  className,
  size = 18,
  delay = '0s',
}: {
  className: string;
  size?: number;
  delay?: string;
}) {
  return (
    <svg
      className={`anim-sparkle pointer-events-none absolute ${className}`}
      style={{ width: size, height: size, animationDelay: delay }}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M12 0.8L14.6 9.4L23.2 12L14.6 14.6L12 23.2L9.4 14.6L0.8 12L9.4 9.4L12 0.8Z"
        fill="url(#starSparkGrad)"
      />
      <defs>
        <radialGradient id="starSparkGrad" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="52%" stopColor="#F2B3FF" />
          <stop offset="100%" stopColor="#C400FF" stopOpacity="0.85" />
        </radialGradient>
      </defs>
    </svg>
  );
}

export function HeroShowcase({ onHeroTap }: HeroShowcaseProps) {
  return (
    <section
      className="relative w-full h-[228px] sm:h-[238px] select-none overflow-visible mt-0.5"
      aria-label="Featured games showcase"
    >
      {/* Pulsing purple ambient halo behind controller */}
      <div
        className="anim-aura-pulse pointer-events-none absolute left-[56%] top-[48%] -translate-x-1/2 -translate-y-1/2 w-[310px] h-[205px] rounded-full blur-[38px]"
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(220, 0, 255, 0.46) 0%, rgba(139, 0, 255, 0.28) 46%, transparent 74%)',
        }}
      />

      {/* Slowly rotating tilted neon orbit ring behind collage */}
      <div
        className="pointer-events-none absolute left-[55%] top-[53%] -translate-x-1/2 -translate-y-1/2 w-[338px] h-[338px]"
        style={{ perspective: '700px' }}
        aria-hidden="true"
      >
        <div className="anim-ring-cw w-full h-full rounded-full border-[2px] border-transparent"
          style={{
            background:
              'conic-gradient(from 0deg, rgba(240,0,255,0.05) 0deg, rgba(240,0,255,0.75) 75deg, rgba(255,215,255,0.95) 115deg, rgba(139,0,255,0.12) 190deg, rgba(210,0,255,0.65) 290deg, rgba(240,0,255,0.05) 360deg)',
            WebkitMask: 'radial-gradient(farthest-side, transparent calc(100% - 2.5px), #000 calc(100% - 1px))',
            mask: 'radial-gradient(farthest-side, transparent calc(100% - 2.5px), #000 calc(100% - 1px))',
            filter: 'drop-shadow(0 0 8px rgba(240, 0, 255, 0.85))',
            opacity: 0.72,
          }}
        />
      </div>

      {/* Subtle counter-rotating inner energy arc */}
      <div
        className="pointer-events-none absolute left-[57%] top-[56%] -translate-x-1/2 -translate-y-1/2 w-[278px] h-[278px]"
        style={{ perspective: '700px' }}
        aria-hidden="true"
      >
        <div
          className="anim-ring-ccw w-full h-full rounded-full"
          style={{
            background:
              'conic-gradient(from 120deg, transparent 0deg, rgba(176,0,255,0.6) 65deg, rgba(255,200,255,0.8) 95deg, transparent 150deg, transparent 360deg)',
            WebkitMask: 'radial-gradient(farthest-side, transparent calc(100% - 2px), #000 calc(100% - 0.5px))',
            mask: 'radial-gradient(farthest-side, transparent calc(100% - 2px), #000 calc(100% - 0.5px))',
            filter: 'drop-shadow(0 0 6px rgba(176, 0, 255, 0.8))',
            opacity: 0.58,
          }}
        />
      </div>

      {/* Interactive floating 3D Hero Illustration matching the reference exactly */}
      <motion.button
        type="button"
        onClick={onHeroTap}
        whileTap={{ scale: 0.975 }}
        aria-label="Quick launch featured game"
        className="relative z-10 block w-full h-full focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F000FF] rounded-3xl"
      >
        <div className="anim-hero-float absolute -right-[2px] -top-[4px] w-[88.5%] h-[234px] flex items-center justify-end">
          <img
            src="./assets/gamehub/hero_collage.png"
            alt="3D neon gaming controller surrounded by Ludo dice, pawn, golden trophy, Ace of Spades card, Carrom board, 8 Ball Pool ball, candy, sliced watermelon, and Tic Tac Toe board"
            draggable={false}
            referrerPolicy="no-referrer"
            className="w-full h-full object-contain object-right drop-shadow-[0_0_22px_rgba(176,0,255,0.38)]"
          />
        </div>
      </motion.button>

      {/* Independent twinkling 4-point neon sparkles positioned exactly like the reference */}
      <SparkleStar className="left-[4.5%] top-[53%] z-20" size={20} delay="0.3s" />
      <SparkleStar className="left-[16.5%] top-[19%] z-20 opacity-85" size={14} delay="1.2s" />
      <SparkleStar className="left-[55%] top-[6%] z-20 opacity-80" size={13} delay="0.8s" />
      <SparkleStar className="right-[6.5%] top-[3%] z-20" size={15} delay="1.9s" />
      <SparkleStar className="right-[3.5%] top-[44%] z-20 opacity-90" size={10} delay="2.4s" />

      {/* Lower-left tilted hero headline: "ALL GAMES IN ONE APP!" */}
      <div
        className="pointer-events-none absolute left-[17px] bottom-[22px] z-20 origin-bottom-left"
        style={{ transform: 'rotate(-10.5deg) skewX(-2deg)' }}
      >
        <h2 className="hero-neon-text text-[18.5px] sm:text-[19.5px] leading-[1.08] tracking-[-0.01em] text-white uppercase">
          <span className="block">ALL GAMES</span>
          <span className="block mt-0.5">
            IN <span className="hero-one-glow">ONE</span> APP!
          </span>
        </h2>

        {/* Glowing curved neon swoosh underline */}
        <svg
          className="mt-1 w-[132px] h-[11px] overflow-visible"
          viewBox="0 0 132 11"
          fill="none"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="heroSwooshGrad" x1="0" y1="0.5" x2="1" y2="0.5">
              <stop offset="0%" stopColor="#F000FF" stopOpacity="0.1" />
              <stop offset="30%" stopColor="#F000FF" stopOpacity="0.95" />
              <stop offset="72%" stopColor="#FF9BFF" stopOpacity="1" />
              <stop offset="100%" stopColor="#B000FF" stopOpacity="0.05" />
            </linearGradient>
          </defs>
          <path
            d="M4 9.5 C36 3.5 82 1.8 128 3.2"
            stroke="url(#heroSwooshGrad)"
            strokeWidth="2.6"
            strokeLinecap="round"
            style={{ filter: 'drop-shadow(0 0 6px #F000FF)' }}
          />
        </svg>
      </div>
    </section>
  );
}
