import React from 'react';

interface TurkishFlagSvgProps {
  x?: number;
  y?: number;
  scale?: number;
  animated?: boolean;
}

/** Crisp SVG Turkish flag positioned with pole base at (x, y) inside SVG coordinates */
export const TurkishFlagSvg: React.FC<TurkishFlagSvgProps> = ({
  x = 0,
  y = 0,
  scale = 1,
  animated = true,
}) => {
  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`} pointerEvents="none">
      {/* Ground shadow */}
      <ellipse cx="0" cy="4" rx="14" ry="4.5" fill="rgba(15, 23, 42, 0.22)" />
      {/* Pole */}
      <line
        x1="0"
        y1="3"
        x2="0"
        y2="-50"
        stroke="#475569"
        strokeWidth="3.2"
        strokeLinecap="round"
      />
      <circle cx="0" cy="-52" r="3" fill="#eab308" stroke="#92400e" strokeWidth="1" />
      {/* Flag cloth */}
      <g className={animated ? 'animate-flag-wave' : ''}>
        <rect
          x="1.5"
          y="-49"
          width="48"
          height="32"
          rx="2"
          fill="#e30a17"
          stroke="#b91c1c"
          strokeWidth="1"
        />
        {/* Outer crescent circle */}
        <circle cx="20.5" cy="-33" r="9" fill="#ffffff" />
        {/* Inner crescent cutout */}
        <circle cx="23.2" cy="-33" r="7.2" fill="#e30a17" />
        {/* 5-point star */}
        <polygon
          points="33.5,-37.5 34.8,-34.1 38.4,-33.9 35.6,-31.6 36.5,-28.1 33.5,-30.1 30.5,-28.1 31.4,-31.6 28.6,-33.9 32.2,-34.1"
          fill="#ffffff"
          transform="rotate(-14 33.5 -33)"
        />
      </g>
    </g>
  );
};

export const MiniTurkishFlagIcon: React.FC<{ className?: string }> = ({ className = 'w-8 h-6' }) => (
  <svg viewBox="0 0 60 40" className={className} aria-label="Türk Bayrağı">
    <rect width="60" height="40" rx="4" fill="#e30a17" />
    <circle cx="23" cy="20" r="10" fill="#ffffff" />
    <circle cx="26" cy="20" r="8" fill="#e30a17" />
    <polygon
      points="39,14.5 40.6,18.7 45.1,18.9 41.6,21.7 42.7,26 39,23.6 35.3,26 36.4,21.7 32.9,18.9 37.4,18.7"
      fill="#ffffff"
      transform="rotate(-14 39 20)"
    />
  </svg>
);
