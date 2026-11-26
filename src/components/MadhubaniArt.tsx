import React from 'react';

/**
 * Mithila / Madhubani corner ornament using traditional double-line kachni strokes,
 * lotus petals, and auspicious dot detailing.
 */
export const MadhubaniCorner: React.FC<{
  position: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';
  className?: string;
}> = ({ position, className = '' }) => {
  const rotationMap = {
    'top-left': 'rotate(0)',
    'top-right': 'scale(-1, 1)',
    'bottom-left': 'scale(1, -1)',
    'bottom-right': 'scale(-1, -1)',
  };

  return (
    <svg
      viewBox="0 0 140 140"
      className={`madhubani-corner madhubani-corner--${position} ${className}`}
      aria-hidden="true"
    >
      <g transform={`translate(70,70) ${rotationMap[position]} translate(-70,-70)`}>
        {/* Outer double border */}
        <path
          d="M 8 132 L 8 24 Q 8 8 24 8 L 132 8"
          fill="none"
          stroke="#F5B841"
          strokeWidth="3.2"
          strokeLinecap="round"
        />
        <path
          d="M 16 132 L 16 28 Q 16 16 28 16 L 132 16"
          fill="none"
          stroke="#C8281E"
          strokeWidth="2"
          strokeLinecap="round"
        />
        {/* Kachni diagonal hatching along arms */}
        <path
          d="M 8 56 L 16 48 M 8 72 L 16 64 M 8 88 L 16 80 M 8 104 L 16 96 M 8 120 L 16 112
             M 56 8 L 48 16 M 72 8 L 64 16 M 88 8 L 80 16 M 104 8 L 96 16 M 120 8 L 112 16"
          stroke="#F5B841"
          strokeWidth="1.4"
          opacity="0.85"
        />
        {/* Corner Lotus Medallion */}
        <g transform="translate(36, 36)">
          <circle cx="0" cy="0" r="22" fill="#4A0909" stroke="#F5B841" strokeWidth="2" />
          <circle cx="0" cy="0" r="16" fill="none" stroke="#E87A14" strokeWidth="1.4" strokeDasharray="3 3" />
          {/* Lotus petals */}
          {[0, 45, 90, 135, 180, 225, 270, 315].map((angle) => (
            <path
              key={angle}
              d="M 0 -5 Q 6 -13 0 -20 Q -6 -13 0 -5 Z"
              fill={angle % 90 === 0 ? '#E87A14' : '#F5B841'}
              stroke="#4A0909"
              strokeWidth="0.9"
              transform={`rotate(${angle})`}
            />
          ))}
          <circle cx="0" cy="0" r="6" fill="#C8281E" stroke="#FAD97F" strokeWidth="1.4" />
          <circle cx="0" cy="0" r="2.3" fill="#FAD97F" />
        </g>
        {/* Paisley / Mango motif dots */}
        <circle cx="78" cy="28" r="3" fill="#F5B841" />
        <circle cx="92" cy="24" r="2" fill="#E87A14" />
        <circle cx="28" cy="78" r="3" fill="#F5B841" />
        <circle cx="24" cy="92" r="2" fill="#E87A14" />
      </g>
    </svg>
  );
};

/**
 * Traditional Mithila Sun (Surya) emblem used at the crown of welcome & gallery headers.
 */
export const MithilaSuryaEmblem: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg viewBox="0 0 160 90" className={className} aria-hidden="true">
    <defs>
      <radialGradient id="suryaGlow" cx="50%" cy="60%" r="50%">
        <stop offset="0%" stopColor="#FFE89E" />
        <stop offset="55%" stopColor="#F59E0B" />
        <stop offset="100%" stopColor="#C8281E" stopOpacity="0" />
      </radialGradient>
    </defs>
    <circle cx="80" cy="54" r="44" fill="url(#suryaGlow)" opacity="0.55" />
    {/* Rays */}
    {Array.from({ length: 13 }).map((_, idx) => {
      const deg = -84 + idx * 14;
      return (
        <g key={deg} transform={`translate(80, 56) rotate(${deg})`}>
          <path
            d="M 0 -24 L 3.5 -38 L 0 -46 L -3.5 -38 Z"
            fill={idx % 2 === 0 ? '#F7C95C' : '#E87A14'}
          />
        </g>
      );
    })}
    {/* Outer double ring */}
    <circle cx="80" cy="56" r="23" fill="#5E0E0E" stroke="#F7C95C" strokeWidth="2.4" />
    <circle cx="80" cy="56" r="18" fill="#8C1717" stroke="#F59E0B" strokeWidth="1.2" />
    {/* Traditional Mithila lotus-sun center */}
    {[0, 60, 120, 180, 240, 300].map((a) => (
      <path
        key={a}
        d="M 80 56 Q 84 44 80 39 Q 76 44 80 56 Z"
        fill="#F7C95C"
        transform={`rotate(${a} 80 56)`}
      />
    ))}
    <circle cx="80" cy="56" r="7" fill="#E87A14" stroke="#FFE9A8" strokeWidth="1.5" />
    {/* Side decorative fish (Matsya - symbol of good fortune in Mithila art) */}
    <path
      d="M 24 62 Q 36 52 48 62 Q 36 72 24 62 Z M 24 62 L 16 56 L 18 62 L 16 68 Z"
      fill="#F7C95C"
      stroke="#5E0E0E"
      strokeWidth="1"
    />
    <circle cx="42" cy="61" r="1.4" fill="#5E0E0E" />
    <path
      d="M 136 62 Q 124 52 112 62 Q 124 72 136 62 Z M 136 62 L 144 56 L 142 62 L 144 68 Z"
      fill="#F7C95C"
      stroke="#5E0E0E"
      strokeWidth="1"
    />
    <circle cx="118" cy="61" r="1.4" fill="#5E0E0E" />
  </svg>
);

/**
 * Festive mango-leaf and marigold toran garland spanning the top edge.
 */
export const ToranGarland: React.FC<{ className?: string }> = ({ className = '' }) => {
  const swags = 8;
  return (
    <svg
      viewBox="0 0 1200 76"
      preserveAspectRatio="none"
      className={`toran-garland ${className}`}
      aria-hidden="true"
    >
      {/* Top golden cord */}
      <line x1="0" y1="6" x2="1200" y2="6" stroke="#F7C95C" strokeWidth="4" />
      {Array.from({ length: swags }).map((_, i) => {
        const x0 = i * (1200 / swags);
        const w = 1200 / swags;
        const cx = x0 + w / 2;
        return (
          <g key={i}>
            {/* Marigold swag curve */}
            <path
              d={`M ${x0} 8 Q ${cx} 54 ${x0 + w} 8`}
              fill="none"
              stroke="#E87A14"
              strokeWidth="6"
              strokeDasharray="1 13"
              strokeLinecap="round"
            />
            <path
              d={`M ${x0} 8 Q ${cx} 54 ${x0 + w} 8`}
              fill="none"
              stroke="#F7C95C"
              strokeWidth="3.5"
              strokeDasharray="1 26"
              strokeDashoffset="6"
              strokeLinecap="round"
            />
            {/* Mango leaves */}
            {[-38, -19, 0, 19, 38].map((offset, idx) => (
              <path
                key={idx}
                d={`M ${cx + offset} 10 Q ${cx + offset + 6} 26 ${cx + offset} 34 Q ${cx + offset - 6} 26 ${cx + offset} 10 Z`}
                fill="#1D6B4F"
                stroke="#86EFAC"
                strokeWidth="0.6"
                opacity="0.9"
              />
            ))}
            {/* Hanging brass bell / marigold tassel at swag junction */}
            <circle cx={x0} cy={14} r="5.5" fill="#F59E0B" stroke="#7A1414" strokeWidth="1.2" />
            <circle cx={cx} cy={38} r="6.5" fill="#F59E0B" stroke="#FDE68A" strokeWidth="1.2" />
            <circle cx={cx} cy={49} r="3.5" fill="#C8281E" />
          </g>
        );
      })}
    </svg>
  );
};

/**
 * Glowing traditional earthen diya icon.
 */
export const BrassDiya: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg viewBox="0 0 64 64" className={`brass-diya ${className}`} aria-hidden="true">
    <defs>
      <radialGradient id="diyaFlameGlow" cx="50%" cy="35%" r="50%">
        <stop offset="0%" stopColor="#FFF7CC" />
        <stop offset="45%" stopColor="#FBBF24" />
        <stop offset="100%" stopColor="#EA580C" stopOpacity="0" />
      </radialGradient>
    </defs>
    <circle cx="32" cy="22" r="20" fill="url(#diyaFlameGlow)" opacity="0.85" />
    {/* Flame */}
    <path
      d="M 32 8 Q 40 20 36 29 Q 32 33 28 29 Q 24 20 32 8 Z"
      fill="#F59E0B"
      className="diya-flame-outer"
    />
    <path
      d="M 32 14 Q 36 22 34 28 Q 32 30 30 28 Q 28 22 32 14 Z"
      fill="#FEF3C7"
      className="diya-flame-inner"
    />
    {/* Earthen/brass bowl */}
    <path
      d="M 10 34 Q 32 41 54 34 Q 50 50 32 52 Q 14 50 10 34 Z"
      fill="#B45309"
      stroke="#F7C95C"
      strokeWidth="1.8"
    />
    <path d="M 18 40 Q 32 45 46 40" fill="none" stroke="#FDE68A" strokeWidth="1.2" opacity="0.8" />
    <ellipse cx="32" cy="53" rx="12" ry="3" fill="#78350F" stroke="#F59E0B" strokeWidth="1" />
  </svg>
);

/**
 * Full-screen border frame combining Madhubani corners and subtle patterned rails.
 */
export const MadhubaniStageBorder: React.FC = () => (
  <div className="madhubani-stage-border" aria-hidden="true">
    <div className="madhubani-rail madhubani-rail--top" />
    <div className="madhubani-rail madhubani-rail--bottom" />
    <div className="madhubani-rail madhubani-rail--left" />
    <div className="madhubani-rail madhubani-rail--right" />
    <MadhubaniCorner position="top-left" />
    <MadhubaniCorner position="top-right" />
    <MadhubaniCorner position="bottom-left" />
    <MadhubaniCorner position="bottom-right" />
  </div>
);

/**
 * Animated Mithila lotus mandala spinner for the AI portrait generation stage.
 */
export const MithilaMandalaLoader: React.FC = () => (
  <div className="mandala-loader" aria-hidden="true">
    <svg viewBox="0 0 220 220" className="mandala-svg mandala-svg--outer">
      <circle cx="110" cy="110" r="98" fill="none" stroke="#F7C95C" strokeWidth="2" strokeDasharray="6 6" />
      <circle cx="110" cy="110" r="88" fill="none" stroke="#E87A14" strokeWidth="1.5" />
      {Array.from({ length: 16 }).map((_, i) => (
        <g key={i} transform={`translate(110,110) rotate(${i * 22.5})`}>
          <path
            d="M 0 -64 Q 10 -78 0 -92 Q -10 -78 0 -64 Z"
            fill={i % 2 === 0 ? '#F59E0B' : '#C8281E'}
            stroke="#FDE68A"
            strokeWidth="1.2"
          />
          <circle cx="0" cy="-98" r="2.8" fill="#FDE68A" />
        </g>
      ))}
    </svg>
    <svg viewBox="0 0 220 220" className="mandala-svg mandala-svg--inner">
      <circle cx="110" cy="110" r="56" fill="#4A0909" stroke="#F7C95C" strokeWidth="2.5" />
      {Array.from({ length: 8 }).map((_, i) => (
        <g key={i} transform={`translate(110,110) rotate(${i * 45})`}>
          <path
            d="M 0 -22 Q 14 -38 0 -52 Q -14 -38 0 -22 Z"
            fill="#E87A14"
            stroke="#FDE68A"
            strokeWidth="1.2"
          />
        </g>
      ))}
      <circle cx="110" cy="110" r="20" fill="#8C1717" stroke="#F7C95C" strokeWidth="2" />
      <circle cx="110" cy="110" r="8" fill="#FDE68A" />
    </svg>
  </div>
);

/**
 * Floating ambient cultural sparks / marigold petals for subtle studio warmth.
 */
export const FloatingCulturalParticles: React.FC = () => {
  const particles = [
    { left: '8%', delay: '0s', duration: '11s', size: 8, kind: 'spark' },
    { left: '16%', delay: '2.5s', duration: '14s', size: 12, kind: 'petal' },
    { left: '28%', delay: '1.2s', duration: '12s', size: 7, kind: 'spark' },
    { left: '42%', delay: '4.1s', duration: '15s', size: 11, kind: 'petal' },
    { left: '58%', delay: '0.8s', duration: '13s', size: 8, kind: 'spark' },
    { left: '72%', delay: '3.2s', duration: '12s', size: 12, kind: 'petal' },
    { left: '84%', delay: '1.9s', duration: '14s', size: 7, kind: 'spark' },
    { left: '92%', delay: '5s', duration: '11s', size: 10, kind: 'petal' },
  ];

  return (
    <div className="floating-particles" aria-hidden="true">
      {particles.map((p, index) => (
        <span
          key={index}
          className={`cultural-particle cultural-particle--${p.kind}`}
          style={{
            left: p.left,
            width: `${p.size}px`,
            height: `${p.size}px`,
            animationDelay: p.delay,
            animationDuration: p.duration,
          }}
        />
      ))}
    </div>
  );
};
