import React, { useMemo } from 'react';

export interface BurstEffect {
  id: number;
  x: number;
  y: number;
  label?: string;
}

const CONFETTI_COLORS = ['#e30a17', '#eab308', '#059669', '#0284c7', '#f97316', '#ffffff'];

export const ConfettiOverlay: React.FC<{ active: boolean }> = ({ active }) => {
  const pieces = useMemo(() => {
    if (!active) return [];
    return Array.from({ length: 68 }, (_, i) => ({
      id: i,
      left: `${(i * 1.47 + ((i * 13) % 7)) % 100}%`,
      delay: `${(i % 18) * 0.09}s`,
      duration: `${2.3 + (i % 7) * 0.25}s`,
      color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
      width: i % 3 === 0 ? 12 : 9,
      height: i % 2 === 0 ? 16 : 9,
      borderRadius: i % 4 === 0 ? '9999px' : '2px',
    }));
  }, [active]);

  if (!active) return null;

  return (
    <div
      className="fixed inset-0 pointer-events-none overflow-hidden z-[90]"
      aria-hidden="true"
    >
      {pieces.map((p) => (
        <span
          key={p.id}
          style={{
            position: 'absolute',
            top: '-24px',
            left: p.left,
            width: `${p.width}px`,
            height: `${p.height}px`,
            backgroundColor: p.color,
            borderRadius: p.borderRadius,
            border: p.color === '#ffffff' ? '1px solid #cbd5e1' : undefined,
            animation: `confetti-fall ${p.duration} linear ${p.delay} infinite`,
          }}
        />
      ))}
    </div>
  );
};

export const FeedbackBursts: React.FC<{ bursts: BurstEffect[] }> = ({ bursts }) => {
  if (bursts.length === 0) return null;

  const directions = [
    { dx: -52, dy: -42 },
    { dx: 0, dy: -66 },
    { dx: 52, dy: -40 },
    { dx: -64, dy: 8 },
    { dx: 64, dy: 10 },
    { dx: -32, dy: 44 },
    { dx: 34, dy: 46 },
  ];

  return (
    <div className="fixed inset-0 pointer-events-none z-[85]" aria-hidden="true">
      {bursts.map((burst) => (
        <div
          key={burst.id}
          style={{ position: 'fixed', left: burst.x, top: burst.y }}
        >
          {/* Central check pop */}
          <div className="animate-pop-in absolute -translate-x-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-emerald-500 text-white flex items-center justify-center shadow-lg border-2 border-white">
            <svg viewBox="0 0 24 24" className="w-7 h-7 fill-none stroke-current" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="20 6 9 17 4 12" />
            </svg>
          </div>
          {directions.map((d, idx) => (
            <span
              key={idx}
              style={{
                position: 'absolute',
                left: 0,
                top: 0,
                fontSize: idx % 2 === 0 ? '24px' : '19px',
                color: idx % 2 === 0 ? '#eab308' : '#10b981',
                ['--dx' as string]: `${d.dx}px`,
                ['--dy' as string]: `${d.dy}px`,
                animation: 'star-burst 680ms cubic-bezier(0.16, 1, 0.3, 1) forwards',
              }}
            >
              ★
            </span>
          ))}
        </div>
      ))}
    </div>
  );
};
