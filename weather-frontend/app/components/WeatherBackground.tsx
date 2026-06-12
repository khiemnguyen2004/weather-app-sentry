'use client';

import { useEffect, useMemo, useState } from 'react';

type Theme = 'clear' | 'clouds' | 'fog' | 'rain' | 'snow' | 'storm' | 'idle';

// Map a WMO weather code to a visual theme.
function codeToTheme(code: number | null): Theme {
  if (code === null) return 'idle';
  if (code === 0) return 'clear';
  if (code === 1 || code === 2 || code === 3) return 'clouds';
  if (code === 45 || code === 48) return 'fog';
  if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) return 'rain';
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) return 'snow';
  if (code >= 95 && code <= 99) return 'storm';
  return 'idle';
}

// Per-theme full-screen gradient.
const GRADIENTS: Record<Theme, string> = {
  clear:
    'linear-gradient(160deg, #fde68a 0%, #fbbf24 45%, #f97316 100%)',
  clouds:
    'linear-gradient(160deg, #64748b 0%, #475569 55%, #334155 100%)',
  fog: 'linear-gradient(160deg, #cbd5e1 0%, #94a3b8 55%, #64748b 100%)',
  rain: 'linear-gradient(160deg, #334155 0%, #1e293b 55%, #0f172a 100%)',
  snow: 'linear-gradient(160deg, #e0f2fe 0%, #bae6fd 55%, #7dd3fc 100%)',
  storm:
    'linear-gradient(160deg, #1e293b 0%, #0f172a 55%, #020617 100%)',
  idle: 'linear-gradient(160deg, #312e81 0%, #1e3a8a 50%, #0f172a 100%)',
};

const THEMES: Theme[] = [
  'clear',
  'clouds',
  'fog',
  'rain',
  'snow',
  'storm',
  'idle',
];

interface Particle {
  left: number;
  delay: number;
  duration: number;
  opacity: number;
  scale: number;
}

// Deterministic-ish pseudo-random spread; values only feed inline styles.
function makeParticles(count: number, seed: number): Particle[] {
  return Array.from({ length: count }, (_, i) => {
    const r = (n: number) => {
      const x = Math.sin((i + 1) * (seed + n) * 12.9898) * 43758.5453;
      return x - Math.floor(x);
    };
    return {
      left: r(1) * 100,
      delay: r(2) * 5,
      duration: 0.6 + r(3) * 1.6,
      opacity: 0.2 + r(4) * 0.6,
      scale: 0.6 + r(5) * 0.9,
    };
  });
}

export default function WeatherBackground({
  weatherCode,
}: {
  weatherCode: number | null;
}) {
  const activeTheme = codeToTheme(weatherCode);

  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const handler = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  // Particle arrays — generated once, reused across renders.
  const rainDrops = useMemo(() => makeParticles(40, 1), []);
  const stormDrops = useMemo(() => makeParticles(40, 7), []);
  const snowFlakes = useMemo(() => makeParticles(30, 3), []);
  const cloudPuffs = useMemo(() => makeParticles(3, 5), []);
  const fogBands = useMemo(() => makeParticles(5, 9), []);

  return (
    <div
      aria-hidden
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: -10,
        pointerEvents: 'none',
        overflow: 'hidden',
      }}
    >
      {THEMES.map((theme) => {
        const isActive = theme === activeTheme;
        return (
          <div
            key={theme}
            style={{
              position: 'absolute',
              inset: 0,
              background: GRADIENTS[theme],
              opacity: isActive ? 1 : 0,
              transition: 'opacity 500ms ease-in-out',
              ...(theme === 'idle' && !reducedMotion
                ? {
                    backgroundSize: '200% 200%',
                    animation: 'idle-gradient 18s ease-in-out infinite',
                  }
                : null),
            }}
          >
            {/* Only render moving particles for the active theme + when motion allowed. */}
            {isActive && !reducedMotion && (
              <ThemeParticles
                theme={theme}
                rainDrops={rainDrops}
                stormDrops={stormDrops}
                snowFlakes={snowFlakes}
                cloudPuffs={cloudPuffs}
                fogBands={fogBands}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}

function ThemeParticles({
  theme,
  rainDrops,
  stormDrops,
  snowFlakes,
  cloudPuffs,
  fogBands,
}: {
  theme: Theme;
  rainDrops: Particle[];
  stormDrops: Particle[];
  snowFlakes: Particle[];
  cloudPuffs: Particle[];
  fogBands: Particle[];
}) {
  if (theme === 'clear') {
    return (
      <>
        {/* Soft glowing sun orb that slowly pulses. */}
        <div
          style={{
            position: 'absolute',
            top: '-80px',
            right: '-60px',
            width: '320px',
            height: '320px',
            borderRadius: '9999px',
            background:
              'radial-gradient(circle, rgba(255,247,214,0.95) 0%, rgba(251,191,36,0.55) 45%, rgba(251,191,36,0) 70%)',
            filter: 'blur(4px)',
            animation: 'sun-pulse 6s ease-in-out infinite',
          }}
        />
        {/* Faint slow-rotating rays. */}
        <div
          style={{
            position: 'absolute',
            top: '-220px',
            right: '-200px',
            width: '640px',
            height: '640px',
            background:
              'conic-gradient(from 0deg, rgba(255,255,255,0.12) 0deg, rgba(255,255,255,0) 18deg, rgba(255,255,255,0.12) 36deg, rgba(255,255,255,0) 54deg, rgba(255,255,255,0.12) 72deg, rgba(255,255,255,0) 90deg, rgba(255,255,255,0.12) 108deg, rgba(255,255,255,0) 126deg, rgba(255,255,255,0.12) 144deg, rgba(255,255,255,0) 162deg, rgba(255,255,255,0.12) 180deg, rgba(255,255,255,0) 198deg)',
            borderRadius: '9999px',
            animation: 'ray-rotate 60s linear infinite',
          }}
        />
      </>
    );
  }

  if (theme === 'clouds') {
    return (
      <>
        {cloudPuffs.map((p, i) => (
          <div
            key={i}
            style={{
              position: 'absolute',
              top: `${15 + i * 25}%`,
              left: '-30%',
              width: `${260 + p.scale * 160}px`,
              height: `${90 + p.scale * 50}px`,
              borderRadius: '9999px',
              background: 'rgba(255,255,255,0.5)',
              filter: 'blur(30px)',
              opacity: 0.35 + p.opacity * 0.4,
              animation: `cloud-drift ${28 + i * 12}s linear infinite`,
              animationDelay: `${p.delay * -4}s`,
            }}
          />
        ))}
      </>
    );
  }

  if (theme === 'fog') {
    return (
      <>
        {fogBands.map((p, i) => (
          <div
            key={i}
            style={{
              position: 'absolute',
              top: `${10 + i * 18}%`,
              left: '-20%',
              width: '140%',
              height: `${50 + p.scale * 40}px`,
              background: 'rgba(255,255,255,0.35)',
              filter: 'blur(24px)',
              opacity: 0.25 + p.opacity * 0.35,
              animation: `fog-drift ${22 + i * 6}s ease-in-out infinite`,
              animationDelay: `${p.delay * -3}s`,
            }}
          />
        ))}
      </>
    );
  }

  if (theme === 'rain' || theme === 'storm') {
    const drops = theme === 'storm' ? stormDrops : rainDrops;
    return (
      <>
        {drops.map((p, i) => (
          <div
            key={i}
            style={{
              position: 'absolute',
              top: '-20%',
              left: `${p.left}%`,
              width: '2px',
              height: `${40 + p.scale * 40}px`,
              background:
                'linear-gradient(to bottom, rgba(255,255,255,0) 0%, rgba(226,232,240,0.7) 100%)',
              opacity: p.opacity,
              animation: `rain-fall ${p.duration}s linear infinite`,
              animationDelay: `${p.delay}s`,
            }}
          />
        ))}
        {/* Occasional full-screen lightning flash (storm only). */}
        {theme === 'storm' && (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background: 'rgba(255,255,255,0.9)',
              opacity: 0,
              animation: 'lightning-flash 9s ease-out infinite',
            }}
          />
        )}
      </>
    );
  }

  if (theme === 'snow') {
    return (
      <>
        {snowFlakes.map((p, i) => (
          <div
            key={i}
            style={{
              position: 'absolute',
              top: '-10%',
              left: `${p.left}%`,
              width: `${6 + p.scale * 6}px`,
              height: `${6 + p.scale * 6}px`,
              borderRadius: '9999px',
              background: 'rgba(255,255,255,0.9)',
              opacity: p.opacity,
              animation: `snow-fall ${4 + p.duration * 3}s linear infinite`,
              animationDelay: `${p.delay}s`,
            }}
          />
        ))}
      </>
    );
  }

  return null;
}
