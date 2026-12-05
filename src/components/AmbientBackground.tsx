export function AmbientBackground() {
  return (
    <div className="pointer-events-none fixed md:absolute inset-0 overflow-hidden z-0" aria-hidden="true">
      {/* Base deep black-purple gradient */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 110% 52% at 50% 24%, #26064A 0%, #140328 44%, #08020F 82%)',
        }}
      />

      {/* Top-left bright magenta-purple sweeping arch glow matching reference */}
      <div
        className="anim-wave-a absolute -top-16 -left-24 w-[240px] h-[360px] rounded-full blur-[48px]"
        style={{
          background: 'radial-gradient(circle, rgba(210, 0, 255, 0.42) 0%, rgba(120, 0, 230, 0.14) 55%, transparent 78%)',
        }}
      />

      {/* Top-right soft violet arch glow */}
      <div
        className="anim-wave-b absolute top-24 -right-24 w-[240px] h-[340px] rounded-full blur-[54px]"
        style={{
          background: 'radial-gradient(circle, rgba(162, 0, 255, 0.34) 0%, rgba(100, 0, 210, 0.1) 58%, transparent 78%)',
        }}
      />

      {/* Sweeping curved architectural light ribbons matching reference sides */}
      <svg
        className="absolute inset-0 w-full h-full opacity-90"
        viewBox="0 0 390 867"
        fill="none"
        preserveAspectRatio="none"
      >
        <defs>
          <linearGradient id="leftArcGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#F000FF" stopOpacity="0.48" />
            <stop offset="50%" stopColor="#8B00FF" stopOpacity="0.2" />
            <stop offset="100%" stopColor="#8B00FF" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="rightArcGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#B000FF" stopOpacity="0.32" />
            <stop offset="55%" stopColor="#8B00FF" stopOpacity="0.16" />
            <stop offset="100%" stopColor="#8B00FF" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="beamL" x1="0" y1="0.5" x2="1" y2="0.5">
            <stop offset="0%" stopColor="#D000FF" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#8B00FF" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="beamR" x1="1" y1="0.5" x2="0" y2="0.5">
            <stop offset="0%" stopColor="#D000FF" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#8B00FF" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="topSheen" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#C800FF" stopOpacity="0.36" />
            <stop offset="38%" stopColor="#480885" stopOpacity="0.08" />
            <stop offset="100%" stopColor="#08020F" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Top-left bright diagonal lens hood curvature */}
        <path
          d="M0 0 H145 C90 22 45 78 18 145 L0 190 Z"
          fill="url(#topSheen)"
        />

        {/* Curved left dark-violet crescent wave */}
        <path
          d="M0 10 C18 125 32 238 74 332 C28 312 10 260 0 185 Z"
          fill="url(#leftArcGrad)"
          opacity="0.65"
        />

        {/* Curved right violet crescent wave */}
        <path
          d="M390 108 C355 158 342 232 332 315 C362 292 380 245 390 180 Z"
          fill="url(#rightArcGrad)"
          opacity="0.58"
        />

        {/* Sweeping neon laser waves behind the Play Now button */}
        <path
          d="M-10 382 Q65 408 168 424"
          stroke="url(#beamL)"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <path
          d="M-10 398 Q78 418 175 430"
          stroke="url(#beamL)"
          strokeWidth="1.2"
          opacity="0.6"
        />
        <path
          d="M400 378 Q320 408 218 424"
          stroke="url(#beamR)"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <path
          d="M400 394 Q312 418 212 430"
          stroke="url(#beamR)"
          strokeWidth="1.2"
          opacity="0.6"
        />
      </svg>

      {/* Bottom ambient neon violet glow beneath nav bar */}
      <div
        className="anim-aura-pulse absolute -bottom-20 left-1/2 -translate-x-1/2 w-[340px] h-[160px] rounded-full blur-[56px]"
        style={{
          background: 'radial-gradient(circle, rgba(160, 0, 255, 0.34) 0%, transparent 72%)',
        }}
      />

      {/* Subtle floating sparkle dust particles */}
      {[
        { top: '16%', left: '84%', size: 3, delay: '0s', dur: '4.6s' },
        { top: '28%', left: '10%', size: 2.5, delay: '1.1s', dur: '5.4s' },
        { top: '39%', left: '92%', size: 2.5, delay: '2.2s', dur: '4.8s' },
        { top: '52%', left: '7%', size: 2, delay: '0.6s', dur: '6.1s' },
        { top: '61%', left: '95%', size: 2.5, delay: '1.8s', dur: '5.2s' },
        { top: '76%', left: '6%', size: 2, delay: '2.7s', dur: '5.8s' },
        { top: '82%', left: '92%', size: 2.5, delay: '0.9s', dur: '4.9s' },
      ].map((dot, idx) => (
        <span
          key={idx}
          className="anim-sparkle-drift absolute rounded-full bg-[#F5B8FF]"
          style={{
            top: dot.top,
            left: dot.left,
            width: `${dot.size}px`,
            height: `${dot.size}px`,
            boxShadow: '0 0 8px #F000FF, 0 0 14px #B000FF',
            animationDelay: dot.delay,
            animationDuration: dot.dur,
          }}
        />
      ))}
    </div>
  );
}
