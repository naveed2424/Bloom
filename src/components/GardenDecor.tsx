import React from 'react';

export type FlowerVariant = 'daisy' | 'berry' | 'sunflower' | 'violet' | 'sky' | 'tangerine' | 'mint';

const FLOWER_PALETTES: Record<FlowerVariant, { petal: string; petalAlt: string; center: string; ring: string }> = {
  daisy: { petal: '#FFFFFF', petalAlt: '#FEF3C7', center: '#F59E0B', ring: '#FACC15' },
  berry: { petal: '#F472B6', petalAlt: '#EC4899', center: '#FDE047', ring: '#F59E0B' },
  sunflower: { petal: '#FACC15', petalAlt: '#F59E0B', center: '#78350F', ring: '#92400E' },
  violet: { petal: '#A78BFA', petalAlt: '#8B5CF6', center: '#FDE047', ring: '#F59E0B' },
  sky: { petal: '#38BDF8', petalAlt: '#0EA5E9', center: '#FEF08A', ring: '#EAB308' },
  tangerine: { petal: '#FB923C', petalAlt: '#F97316', center: '#FEF08A', ring: '#D97706' },
  mint: { petal: '#34D399', petalAlt: '#10B981', center: '#FDE047', ring: '#CA8A04' },
};

export const BlossomFlower: React.FC<{
  variant?: FlowerVariant;
  size?: number;
  className?: string;
  smile?: boolean;
}> = ({ variant = 'berry', size = 44, className = '', smile = false }) => {
  const p = FLOWER_PALETTES[variant];
  const petals = [0, 60, 120, 180, 240, 300];
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className={`shrink-0 ${className}`}
    >
      {petals.map((angle, i) => (
        <ellipse
          key={angle}
          cx="32"
          cy="14"
          rx="10"
          ry="13"
          fill={i % 2 === 0 ? p.petal : p.petalAlt}
          stroke="#FFFFFF"
          strokeWidth="1.2"
          transform={`rotate(${angle} 32 32)`}
        />
      ))}
      <circle cx="32" cy="32" r="11.5" fill={p.center} stroke={p.ring} strokeWidth="2" />
      <circle cx="28" cy="28" r="2.2" fill="#FFFFFF" opacity="0.55" />
      {smile && (
        <>
          <circle cx="28.5" cy="30.5" r="1.4" fill="#1E293B" />
          <circle cx="35.5" cy="30.5" r="1.4" fill="#1E293B" />
          <path d="M28.5 34.5c1.5 2 5.5 2 7 0" stroke="#1E293B" strokeWidth="1.5" strokeLinecap="round" />
        </>
      )}
    </svg>
  );
};

export type ButterflyVariant = 'sky' | 'pink' | 'sun' | 'violet' | 'rainbow';

const BUTTERFLY_PALETTES: Record<ButterflyVariant, { top: string; bottom: string; spot: string; body: string }> = {
  sky: { top: '#38BDF8', bottom: '#2DD4BF', spot: '#FEF08A', body: '#1E293B' },
  pink: { top: '#F472B6', bottom: '#FB7185', spot: '#FEF08A', body: '#1E293B' },
  sun: { top: '#FACC15', bottom: '#FB923C', spot: '#FFFFFF', body: '#451A03' },
  violet: { top: '#A78BFA', bottom: '#38BDF8', spot: '#FBCFE8', body: '#1E1B4B' },
  rainbow: { top: '#EC4899', bottom: '#38BDF8', spot: '#FDE047', body: '#1E293B' },
};

export const FlutterButterfly: React.FC<{
  variant?: ButterflyVariant;
  size?: number;
  className?: string;
}> = ({ variant = 'sky', size = 48, className = '' }) => {
  const b = BUTTERFLY_PALETTES[variant];
  return (
    <svg
      width={size}
      height={size * 0.85}
      viewBox="0 0 72 60"
      fill="none"
      aria-hidden="true"
      className={`shrink-0 ${className}`}
    >
      <g className="animate-flutter">
        {/* Left Upper Wing */}
        <path
          d="M34 29C28 11 9 8 7 21C5 31 20 35 33 32Z"
          fill={b.top}
          stroke="#FFFFFF"
          strokeWidth="1.8"
        />
        {/* Left Lower Wing */}
        <path
          d="M34 33C24 34 11 40 16 50C21 57 32 49 34 37Z"
          fill={b.bottom}
          stroke="#FFFFFF"
          strokeWidth="1.8"
        />
        {/* Right Upper Wing */}
        <path
          d="M38 29C44 11 63 8 65 21C67 31 52 35 39 32Z"
          fill={b.top}
          stroke="#FFFFFF"
          strokeWidth="1.8"
        />
        {/* Right Lower Wing */}
        <path
          d="M38 33C48 34 61 40 56 50C51 57 40 49 38 37Z"
          fill={b.bottom}
          stroke="#FFFFFF"
          strokeWidth="1.8"
        />
        {/* Wing Spots */}
        <circle cx="19" cy="22" r="4" fill={b.spot} opacity="0.92" />
        <circle cx="53" cy="22" r="4" fill={b.spot} opacity="0.92" />
        <circle cx="24" cy="43" r="2.6" fill="#FFFFFF" opacity="0.82" />
        <circle cx="48" cy="43" r="2.6" fill="#FFFFFF" opacity="0.82" />
      </g>
      {/* Body & Antennae */}
      <ellipse cx="36" cy="34" rx="3" ry="12" fill={b.body} />
      <circle cx="36" cy="20" r="3.4" fill={b.body} />
      <path d="M34.5 17C32 11 28 10 26 11" stroke={b.body} strokeWidth="1.8" strokeLinecap="round" />
      <path d="M37.5 17C40 11 44 10 46 11" stroke={b.body} strokeWidth="1.8" strokeLinecap="round" />
      <circle cx="26" cy="11" r="1.8" fill="#FACC15" />
      <circle cx="46" cy="11" r="1.8" fill="#FACC15" />
    </svg>
  );
};

export const SparkleStar: React.FC<{
  color?: string;
  size?: number;
  className?: string;
}> = ({ color = '#FACC15', size = 22, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 28 28" fill="none" aria-hidden="true" className={`shrink-0 ${className}`}>
    <path
      d="M14 2L16.9 10.6L26 14L16.9 17.4L14 26L11.1 17.4L2 14L11.1 10.6L14 2Z"
      fill={color}
      stroke="#FFFFFF"
      strokeWidth="1.2"
      strokeLinejoin="round"
    />
  </svg>
);

export const HappyRainbow: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg viewBox="0 0 200 104" fill="none" aria-hidden="true" className={className}>
    <path d="M12 96 A88 88 0 0 1 188 96" stroke="#EC4899" strokeWidth="12" strokeLinecap="round" />
    <path d="M26 96 A74 74 0 0 1 174 96" stroke="#F97316" strokeWidth="12" strokeLinecap="round" />
    <path d="M40 96 A60 60 0 0 1 160 96" stroke="#FACC15" strokeWidth="12" strokeLinecap="round" />
    <path d="M54 96 A46 46 0 0 1 146 96" stroke="#10B981" strokeWidth="12" strokeLinecap="round" />
    <path d="M68 96 A32 32 0 0 1 132 96" stroke="#0EA5E9" strokeWidth="12" strokeLinecap="round" />
    <path d="M82 96 A18 18 0 0 1 118 96" stroke="#8B5CF6" strokeWidth="12" strokeLinecap="round" />
  </svg>
);

export const FlowerGardenBorder: React.FC<{ className?: string }> = ({ className = '' }) => {
  const blooms: Array<{ x: number; h: number; type: 'tulip' | 'flower'; color: string; alt: string; center?: string }> = [
    { x: 40, h: 42, type: 'tulip', color: '#EC4899', alt: '#F472B6' },
    { x: 96, h: 52, type: 'flower', color: '#FACC15', alt: '#F59E0B', center: '#78350F' },
    { x: 158, h: 38, type: 'flower', color: '#38BDF8', alt: '#0EA5E9', center: '#FDE047' },
    { x: 220, h: 50, type: 'tulip', color: '#FB923C', alt: '#F97316' },
    { x: 282, h: 46, type: 'flower', color: '#A78BFA', alt: '#8B5CF6', center: '#FDE047' },
    { x: 344, h: 36, type: 'flower', color: '#FFFFFF', alt: '#FEF3C7', center: '#F59E0B' },
    { x: 404, h: 54, type: 'tulip', color: '#F43F5E', alt: '#FB7185' },
    { x: 466, h: 44, type: 'flower', color: '#34D399', alt: '#10B981', center: '#FEF08A' },
    { x: 528, h: 50, type: 'flower', color: '#F472B6', alt: '#EC4899', center: '#FDE047' },
    { x: 590, h: 40, type: 'tulip', color: '#38BDF8', alt: '#0284C7' },
    { x: 652, h: 54, type: 'flower', color: '#FACC15', alt: '#FDE047', center: '#92400E' },
    { x: 714, h: 38, type: 'flower', color: '#A78BFA', alt: '#C4B5FD', center: '#FACC15' },
    { x: 776, h: 48, type: 'tulip', color: '#EC4899', alt: '#F9A8D4' },
    { x: 838, h: 42, type: 'flower', color: '#FB923C', alt: '#FDBA74', center: '#FEF08A' },
    { x: 900, h: 54, type: 'flower', color: '#FFFFFF', alt: '#E0F2FE', center: '#F59E0B' },
    { x: 962, h: 38, type: 'tulip', color: '#8B5CF6', alt: '#A78BFA' },
    { x: 1024, h: 50, type: 'flower', color: '#38BDF8', alt: '#7DD3FC', center: '#FDE047' },
    { x: 1086, h: 44, type: 'tulip', color: '#FACC15', alt: '#F59E0B' },
    { x: 1148, h: 52, type: 'flower', color: '#F472B6', alt: '#FBCFE8', center: '#FACC15' },
    { x: 1210, h: 40, type: 'flower', color: '#34D399', alt: '#6EE7B7', center: '#F59E0B' },
  ];

  return (
    <div className={`w-full overflow-hidden leading-none pointer-events-none select-none ${className}`} aria-hidden="true">
      <svg viewBox="0 0 1240 84" preserveAspectRatio="xMidYMax slice" className="w-full h-14 sm:h-20 block">
        {/* Rolling lush meadow grass */}
        <path
          d="M0 64 Q120 48 260 62 T560 60 T880 62 T1240 54 L1240 84 L0 84 Z"
          fill="#22C55E"
        />
        <path
          d="M0 72 Q150 58 310 70 T660 68 T980 70 T1240 64 L1240 84 L0 84 Z"
          fill="#16A34A"
        />
        {/* Flowers & Tulips */}
        {blooms.map((f, idx) => {
          const topY = 74 - f.h;
          return (
            <g key={idx}>
              <path
                d={`M${f.x} 76 Q${f.x + (idx % 2 === 0 ? -4 : 4)} ${74 - f.h / 2} ${f.x} ${topY}`}
                stroke="#15803D"
                strokeWidth="3.2"
                strokeLinecap="round"
                fill="none"
              />
              <ellipse
                cx={f.x - 8}
                cy={74 - f.h * 0.42}
                rx="8"
                ry="4"
                fill="#4ADE80"
                transform={`rotate(-28 ${f.x - 8} ${74 - f.h * 0.42})`}
              />
              <ellipse
                cx={f.x + 8}
                cy={74 - f.h * 0.34}
                rx="8"
                ry="4"
                fill="#22C55E"
                transform={`rotate(24 ${f.x + 8} ${74 - f.h * 0.34})`}
              />
              {f.type === 'tulip' ? (
                <g transform={`translate(${f.x}, ${topY})`}>
                  <path
                    d="M-11 2 C-11 -10 -4 -14 0 -16 C4 -14 11 -10 11 2 C11 10 5 12 0 12 C-5 12 -11 10 -11 2 Z"
                    fill={f.color}
                    stroke="#FFFFFF"
                    strokeWidth="1.2"
                  />
                  <path d="M-5 10 C-4 -2 -2 -8 0 -12 C2 -8 4 -2 5 10 Z" fill={f.alt} opacity="0.65" />
                </g>
              ) : (
                <g transform={`translate(${f.x}, ${topY})`}>
                  {[0, 60, 120, 180, 240, 300].map((a, pi) => (
                    <ellipse
                      key={a}
                      cx="0"
                      cy="-9"
                      rx="5.5"
                      ry="7.5"
                      fill={pi % 2 === 0 ? f.color : f.alt}
                      stroke="#FFFFFF"
                      strokeWidth="0.9"
                      transform={`rotate(${a})`}
                    />
                  ))}
                  <circle cx="0" cy="0" r="6" fill={f.center || '#FACC15'} />
                </g>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
};
