import React, { useId } from 'react';
import type { CanVariant } from '../../data/folkData';

interface FolkCanSvgProps {
  variant: CanVariant;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

const BOTTLE_THEMES: Record<
  CanVariant,
  {
    cap: string;
    capDark: string;
    sleeve: string;
    sleeveDark: string;
    liquidTint: string;
    titleLine1: string;
    titleLine2: string;
    motif: string;
    petalFill: string;
    petalAccent: string;
    leafFill: string;
  }
> = {
  chamomile: {
    cap: '#F5C400',
    capDark: '#D1A000',
    sleeve: '#FFD447',
    sleeveDark: '#E5B21E',
    liquidTint: '#FFF9DF',
    titleLine1: 'Sunny',
    titleLine2: 'Chamomile',
    motif: '#9B5608',
    petalFill: '#FFFFFF',
    petalAccent: '#F8D428',
    leafFill: '#549E48',
  },
  lavender: {
    cap: '#7C5AC2',
    capDark: '#5C3D9E',
    sleeve: '#C4B3E3',
    sleeveDark: '#A08BC9',
    liquidTint: '#F5F0FC',
    titleLine1: 'Lavender',
    titleLine2: 'Calm',
    motif: '#52368C',
    petalFill: '#8B68CE',
    petalAccent: '#BCA6EC',
    leafFill: '#559652',
  },
  marigold: {
    cap: '#E56920',
    capDark: '#BF4E0C',
    sleeve: '#F59B56',
    sleeveDark: '#D87A34',
    liquidTint: '#FFF3E8',
    titleLine1: 'Marigold',
    titleLine2: 'Sunset',
    motif: '#A8420E',
    petalFill: '#F48225',
    petalAccent: '#FFB94E',
    leafFill: '#4C9244',
  },
  jasmine: {
    cap: '#4A9C8E',
    capDark: '#337A6E',
    sleeve: '#A7D8CE',
    sleeveDark: '#7EB9AD',
    liquidTint: '#EEF9F6',
    titleLine1: 'Jasmine',
    titleLine2: 'Mist',
    motif: '#296E62',
    petalFill: '#FFFFFF',
    petalAccent: '#90CFC2',
    leafFill: '#4D9B60',
  },
  rose: {
    cap: '#EC3E7C',
    capDark: '#C4245E',
    sleeve: '#F793B4',
    sleeveDark: '#DF6E94',
    liquidTint: '#FFF0F5',
    titleLine1: 'Rose',
    titleLine2: 'Meadow',
    motif: '#B81B52',
    petalFill: '#F25A8B',
    petalAccent: '#FF9BB9',
    leafFill: '#4E9848',
  },
  hibiscus: {
    cap: '#D82654',
    capDark: '#AD163D',
    sleeve: '#EE7D99',
    sleeveDark: '#D25877',
    liquidTint: '#FDEEF2',
    titleLine1: 'Crimson',
    titleLine2: 'Hibiscus',
    motif: '#9E143B',
    petalFill: '#E03464',
    petalAccent: '#FA88A6',
    leafFill: '#4B8E44',
  },
  elderflower: {
    cap: '#36966B',
    capDark: '#23734F',
    sleeve: '#90D7B3',
    sleeveDark: '#69B991',
    liquidTint: '#EEFAF3',
    titleLine1: 'Elderflower',
    titleLine2: 'Dew',
    motif: '#1F6B48',
    petalFill: '#FFFFFF',
    petalAccent: '#BFEBD2',
    leafFill: '#3F8C58',
  },
  saffron: {
    cap: '#F5BA0B',
    capDark: '#CC9400',
    sleeve: '#FFD14D',
    sleeveDark: '#E3AD24',
    liquidTint: '#FFF7DF',
    titleLine1: 'Saffron',
    titleLine2: 'Bloom',
    motif: '#9C4809',
    petalFill: '#FFDC62',
    petalAccent: '#B563D8',
    leafFill: '#4E9448',
  },
  lotus: {
    cap: '#E56348',
    capDark: '#BD472E',
    sleeve: '#F7AE96',
    sleeveDark: '#DC8A70',
    liquidTint: '#FFF2EE',
    titleLine1: 'Lotus',
    titleLine2: 'Breeze',
    motif: '#B43E28',
    petalFill: '#F27C66',
    petalAccent: '#FFBEAC',
    leafFill: '#4F9854',
  },
  bluepea: {
    cap: '#0E6BE0',
    capDark: '#0950AD',
    sleeve: '#9CABF4',
    sleeveDark: '#788AE0',
    liquidTint: '#F1F4FE',
    titleLine1: 'Blue Pea &',
    titleLine2: 'Lemongrass',
    motif: '#1A3E99',
    petalFill: '#4D65DE',
    petalAccent: '#8697F2',
    leafFill: '#4D964B',
  },
  lemonLavender: {
    cap: '#0E6BE0',
    capDark: '#0950AD',
    sleeve: '#9CABF4',
    sleeveDark: '#788AE0',
    liquidTint: '#F3F5FE',
    titleLine1: 'Blue Pea &',
    titleLine2: 'Lavender',
    motif: '#1C3F9C',
    petalFill: '#4D65DE',
    petalAccent: '#906AD6',
    leafFill: '#4C9548',
  },
  hibiscusRose: {
    cap: '#EE2D79',
    capDark: '#C21B5D',
    sleeve: '#F98FB2',
    sleeveDark: '#DF6B92',
    liquidTint: '#FFF0F5',
    titleLine1: 'Rose &',
    titleLine2: 'Roselle',
    motif: '#BD1A51',
    petalFill: '#F24D82',
    petalAccent: '#C41A3F',
    leafFill: '#4C9446',
  },
};

export const FolkCanSvg: React.FC<FolkCanSvgProps> = ({
  variant,
  className = '',
}) => {
  const reactId = useId();
  const theme = BOTTLE_THEMES[variant];
  const uid = `bloom-bottle-${variant}-${reactId.replace(/:/g, '')}`;

  const renderSmilingFace = (
    cx: number,
    cy: number,
    eyeDx = 5.5,
    eyeR = 3.2,
    smileWidth = 5
  ) => (
    <g transform={`translate(${cx}, ${cy})`}>
      <circle cx={-eyeDx} cy="-1" r={eyeR} fill="#161616" />
      <circle cx={eyeDx} cy="-1" r={eyeR} fill="#161616" />
      <circle cx={-eyeDx - 0.9} cy="-2.1" r={eyeR * 0.36} fill="#FFFFFF" />
      <circle cx={eyeDx - 0.9} cy="-2.1" r={eyeR * 0.36} fill="#FFFFFF" />
      <path
        d={`M ${-smileWidth * 0.55} 3.2 Q 0 ${3.2 + smileWidth * 0.72} ${smileWidth * 0.55} 3.2`}
        fill="none"
        stroke="#161616"
        strokeWidth="1.65"
        strokeLinecap="round"
      />
    </g>
  );

  return (
    <svg
      viewBox="0 0 180 320"
      className={className}
      role="img"
      aria-label={`BLOOMONADE ${theme.titleLine1} ${theme.titleLine2} lemonade bottle`}
    >
      <defs>
        {/* Sleeve horizontal cylindrical shading */}
        <linearGradient id={`${uid}-sleeve`} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor={theme.sleeveDark} />
          <stop offset="22%" stopColor={theme.sleeve} />
          <stop offset="42%" stopColor="#FFFFFF" stopOpacity="0.28" />
          <stop offset="44%" stopColor={theme.sleeve} />
          <stop offset="84%" stopColor={theme.sleeve} />
          <stop offset="100%" stopColor={theme.sleeveDark} />
        </linearGradient>

        {/* Cap shading */}
        <linearGradient id={`${uid}-cap`} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor={theme.capDark} />
          <stop offset="28%" stopColor={theme.cap} />
          <stop offset="50%" stopColor="#FFFFFF" stopOpacity="0.32" />
          <stop offset="56%" stopColor={theme.cap} />
          <stop offset="86%" stopColor={theme.cap} />
          <stop offset="100%" stopColor={theme.capDark} />
        </linearGradient>

        {/* Clear translucent plastic lower bottle */}
        <linearGradient id={`${uid}-glass`} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#D8DCE0" />
          <stop offset="14%" stopColor={theme.liquidTint} />
          <stop offset="42%" stopColor="#FFFFFF" />
          <stop offset="84%" stopColor={theme.liquidTint} />
          <stop offset="100%" stopColor="#CFD4D9" />
        </linearGradient>

        <radialGradient id={`${uid}-shadow`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#000000" stopOpacity="0.30" />
          <stop offset="65%" stopColor="#000000" stopOpacity="0.10" />
          <stop offset="100%" stopColor="#000000" stopOpacity="0" />
        </radialGradient>

        {/* Scalloped upper shrink sleeve clip path matching Bloomonade bottle */}
        <clipPath id={`${uid}-body-clip`}>
          <path
            d="
              M 65 40
              L 115 40
              L 117 72
              C 128 84, 140 98, 140 116
              C 140 128, 136 135, 135 142
              C 135 150, 143 168, 143 272
              C 143 290, 134 297, 118 298
              L 62 298
              C 46 297, 37 290, 37 272
              C 37 168, 45 150, 45 142
              C 44 135, 40 128, 40 116
              C 40 98, 52 84, 63 72
              Z
            "
          />
        </clipPath>
      </defs>

      {/* Ground shadow */}
      <ellipse cx="90" cy="302" rx="48" ry="8.5" fill={`url(#${uid}-shadow)`} />

      {/* Bottle translucent body + colored scalloped shrink sleeve */}
      <g clipPath={`url(#${uid}-body-clip)`}>
        {/* Translucent frosted clear lower bottle */}
        <rect x="34" y="38" width="112" height="264" fill={`url(#${uid}-glass)`} />

        {/* Subtle liquid horizon highlight near shoulder */}
        <ellipse cx="90" cy="146" rx="46" ry="5" fill="#FFFFFF" opacity="0.55" />

        {/* Matte colored scalloped shrink-sleeve dome over neck & shoulder */}
        <path
          d="
            M 34 45
            L 146 45
            L 146 137
            Q 139 144, 132 137
            Q 125 144, 118 137
            Q 111 144, 104 137
            Q 97 144, 90 137
            Q 83 144, 76 137
            Q 69 144, 62 137
            Q 55 144, 48 137
            Q 41 144, 34 137
            Z
          "
          fill={theme.sleeve}
        />
        <path
          d="
            M 34 45
            L 146 45
            L 146 137
            Q 139 144, 132 137
            Q 125 144, 118 137
            Q 111 144, 104 137
            Q 97 144, 90 137
            Q 83 144, 76 137
            Q 69 144, 62 137
            Q 55 144, 48 137
            Q 41 144, 34 137
            Z
          "
          fill={`url(#${uid}-sleeve)`}
          opacity="0.72"
        />

        {/* Thin frosted clear neck ring above sleeve */}
        <rect x="60" y="38" width="60" height="8" fill="#FFFFFF" opacity="0.75" />

        {/* Centered Bloomonade heart/tulip emblem inside sleeve */}
        <g transform="translate(90, 80)">
          <path
            d="M 0 -4 C -4 -9, -11 -7, -11 0 C -11 7, -3 11, 0 13 C 3 11, 11 7, 11 0 C 11 -7, 4 -9, 0 -4 Z"
            fill="#111111"
          />
          <path
            d="M -2.2 -1.2 C -4.6 -3.8, -7.2 -1.6, -6.2 2.2 C -5.4 5, -2.5 6.8, -1 7.6 L -1 1.2 Z"
            fill={theme.sleeve}
          />
          <path
            d="M 2.2 -1.2 C 4.6 -3.8, 7.2 -1.6, 6.2 2.2 C 5.4 5, 2.5 6.8, 1 7.6 L 1 1.2 Z"
            fill={theme.sleeve}
          />
        </g>

        {/* BLOOMONADE® Wordmark & Handwritten Script Tagline on shoulder */}
        <image
          href="/assets/bloomonade-wordmark-dark.png"
          x="51"
          y="97.5"
          width="75"
          height="8.44"
          preserveAspectRatio="xMidYMid meet"
        />
        <text
          x="126.8"
          y="101.5"
          fill="#111111"
          fontSize="4.2"
          fontWeight="700"
          fontFamily="Poppins, sans-serif"
        >
          ®
        </text>
        <image
          href="/assets/bloomonade-tagline-line1-dark.png"
          x="68.8"
          y="110"
          width="42.4"
          height="7.6"
          preserveAspectRatio="xMidYMid meet"
        />
        <image
          href="/assets/bloomonade-tagline-line2-dark.png"
          x="74.3"
          y="119.2"
          width="31.4"
          height="6.36"
          preserveAspectRatio="xMidYMid meet"
        />

        {/* Colored 2-Line Flavor Name below scalloped wave */}
        <text
          x="90"
          y="163"
          textAnchor="middle"
          fill={theme.motif}
          fontSize="12.2"
          fontWeight="700"
          letterSpacing="-0.3"
          fontFamily="Poppins, sans-serif"
        >
          {theme.titleLine1}
        </text>
        <text
          x="90"
          y="177"
          textAnchor="middle"
          fill={theme.motif}
          fontSize="12.2"
          fontWeight="700"
          letterSpacing="-0.3"
          fontFamily="Poppins, sans-serif"
        >
          {theme.titleLine2}
        </text>

        {/* Botanical Character Artwork on lower translucent body */}
        {(variant === 'chamomile' || variant === 'saffron' || variant === 'elderflower') && (
          <g transform="translate(86, 232)">
            {/* Floating petal dots */}
            <circle cx="-26" cy="-28" r="2.2" fill={theme.petalAccent} />
            <circle cx="28" cy="-24" r="2.5" fill={theme.petalAccent} />
            <circle cx="-29" cy="18" r="2" fill={theme.petalAccent} />

            {/* Chamomile / Daisy stem & leaves */}
            <path d="M -8 18 Q -12 36 -18 52" stroke={theme.leafFill} strokeWidth="2.8" fill="none" />
            <ellipse cx="-19" cy="36" rx="8" ry="3.8" transform="rotate(-28 -19 36)" fill={theme.leafFill} />

            {/* Petals */}
            {[0, 36, 72, 108, 144, 180, 216, 252, 288, 324].map((deg) => (
              <ellipse
                key={deg}
                cx="0"
                cy="-21"
                rx="6.2"
                ry="13"
                fill={theme.petalFill}
                stroke="#E5E1D6"
                strokeWidth="0.7"
                transform={`rotate(${deg})`}
              />
            ))}
            <circle cx="0" cy="0" r="13.5" fill="#FCD026" stroke="#E0B012" strokeWidth="1" />
            {renderSmilingFace(0, 0, 4.5, 2.3, 4.2)}

            {/* Secondary saffron/botanical blossom at bottom right */}
            <g transform="translate(23, 30)">
              <ellipse cx="-6" cy="0" rx="5.5" ry="11" transform="rotate(-24 -6 0)" fill={theme.petalAccent} />
              <ellipse cx="0" cy="-2" rx="5.5" ry="11.5" fill={theme.petalAccent} />
              <ellipse cx="6" cy="0" rx="5.5" ry="11" transform="rotate(24 6 0)" fill={theme.petalAccent} />
              <path d="M 0 2 Q -3 -10 -7 -16 M 0 2 Q 2 -11 6 -16" stroke="#D93226" strokeWidth="1.5" fill="none" />
            </g>
          </g>
        )}

        {(variant === 'lavender' || variant === 'bluepea' || variant === 'lemonLavender') && (
          <g transform="translate(88, 232)">
            {/* Confetti petals */}
            <circle cx="-28" cy="-26" r="2.5" fill={theme.petalFill} />
            <circle cx="28" cy="-32" r="2.2" fill={theme.petalAccent} />
            <circle cx="-26" cy="24" r="2.2" fill={theme.petalAccent} />

            {/* 5-petal rounded Blue Pea / Lavender Flower Character */}
            {[0, 72, 144, 216, 288].map((deg) => (
              <circle
                key={deg}
                cx="0"
                cy="-14.5"
                r="13.5"
                fill={theme.petalFill}
                transform={`rotate(${deg})`}
              />
            ))}
            <circle cx="0" cy="0" r="14.5" fill={theme.petalFill} />
            {renderSmilingFace(0, 1, 5.2, 2.7, 4.5)}

            {/* Lavender sprig at lower right */}
            <g transform="translate(24, 26) rotate(22)">
              <line x1="0" y1="22" x2="0" y2="-22" stroke={theme.leafFill} strokeWidth="2.2" />
              {[-18, -10, -2, 6].map((y, idx) => (
                <g key={idx} transform={`translate(0, ${y})`}>
                  <ellipse cx="-4.5" cy="0" rx="3.8" ry="2.2" transform="rotate(-30 -4.5 0)" fill={theme.petalAccent} />
                  <ellipse cx="4.5" cy="0" rx="3.8" ry="2.2" transform="rotate(30 4.5 0)" fill={theme.petalAccent} />
                </g>
              ))}
            </g>
          </g>
        )}

        {(variant === 'rose' || variant === 'hibiscus' || variant === 'hibiscusRose' || variant === 'lotus') && (
          <g transform="translate(86, 230)">
            {/* Petal confetti */}
            <ellipse cx="-26" cy="-24" rx="3.5" ry="2" transform="rotate(-25 -26 -24)" fill={theme.petalFill} />
            <ellipse cx="29" cy="-22" rx="4" ry="2.2" transform="rotate(30 29 -22)" fill={theme.petalFill} />
            <circle cx="-28" cy="24" r="2.2" fill={theme.petalFill} />

            {/* Green leaves behind rose */}
            <ellipse cx="-20" cy="22" rx="10" ry="5" transform="rotate(-30 -20 22)" fill={theme.leafFill} />
            <ellipse cx="21" cy="18" rx="9" ry="4.5" transform="rotate(24 21 18)" fill={theme.leafFill} />

            {/* Layered Scalloped Rose Character */}
            {[0, 60, 120, 180, 240, 300].map((deg) => (
              <circle
                key={deg}
                cx="0"
                cy="-14"
                r="13.5"
                fill={theme.petalFill}
                transform={`rotate(${deg})`}
              />
            ))}
            <circle cx="0" cy="-1" r="16" fill={theme.petalFill} stroke={theme.motif} strokeWidth="0.9" />
            <path d="M -9 -10 Q 0 -17 9 -10" fill="none" stroke={theme.motif} strokeWidth="1.4" strokeLinecap="round" />
            {renderSmilingFace(0, 2, 5.2, 2.7, 4.4)}

            {/* Crimson Roselle calyx accent bottom right */}
            <g transform="translate(24, 30)">
              <ellipse cx="-5" cy="0" rx="5" ry="11" transform="rotate(-20 -5 0)" fill={theme.petalAccent} />
              <ellipse cx="0" cy="-2" rx="5" ry="12" fill={theme.petalAccent} />
              <ellipse cx="5" cy="0" rx="5" ry="11" transform="rotate(20 5 0)" fill={theme.petalAccent} />
              <ellipse cx="0" cy="11" rx="8" ry="3.5" fill={theme.leafFill} />
            </g>
          </g>
        )}

        {(variant === 'marigold' || variant === 'jasmine') && (
          <g transform="translate(88, 232)">
            <circle cx="-27" cy="-24" r="2.4" fill={theme.petalAccent} />
            <circle cx="28" cy="-20" r="2.2" fill={theme.petalAccent} />

            {/* Leaves */}
            <ellipse cx="-20" cy="24" rx="10" ry="4.8" transform="rotate(-26 -20 24)" fill={theme.leafFill} />
            <ellipse cx="22" cy="22" rx="9.5" ry="4.5" transform="rotate(24 22 22)" fill={theme.leafFill} />

            {/* Ruffled Floral Blossom Character */}
            {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
              <circle
                key={deg}
                cx="0"
                cy="-15"
                r="10.5"
                fill={theme.petalFill}
                stroke={theme.petalAccent}
                strokeWidth="0.8"
                transform={`rotate(${deg})`}
              />
            ))}
            <circle cx="0" cy="0" r="14.5" fill={theme.petalAccent} />
            {renderSmilingFace(0, 0, 5, 2.6, 4.4)}
          </g>
        )}

        {/* Cylindrical clear plastic glass sheen & edge depth */}
        <rect x="44" y="42" width="11" height="256" fill="#FFFFFF" opacity="0.22" />
        <rect x="131" y="42" width="9" height="256" fill="#000000" opacity="0.06" />
        <path
          d="M 42 276 Q 90 288 138 276"
          fill="none"
          stroke="#B5BBC2"
          strokeWidth="1.2"
          opacity="0.55"
        />
      </g>

      {/* Outer crisp plastic bottle outline for readability on light cards */}
      <path
        d="
          M 65 40
          L 115 40
          L 117 72
          C 128 84, 140 98, 140 116
          C 140 128, 136 135, 135 142
          C 135 150, 143 168, 143 272
          C 143 290, 134 297, 118 298
          L 62 298
          C 46 297, 37 290, 37 272
          C 37 168, 45 150, 45 142
          C 44 135, 40 128, 40 116
          C 40 98, 52 84, 63 72
          Z
        "
        fill="none"
        stroke="#000000"
        strokeOpacity="0.10"
        strokeWidth="1.2"
      />

      {/* Neck plastic collar ring */}
      <rect
        x="61"
        y="34"
        width="58"
        height="4.5"
        rx="2"
        fill="#ECEFF2"
        stroke="#C4CAD0"
        strokeWidth="0.8"
      />

      {/* Ribbed screw cap */}
      <g>
        <rect
          x="63"
          y="12"
          width="54"
          height="22"
          rx="4"
          fill={`url(#${uid}-cap)`}
        />
        {/* Vertical cap ribs */}
        {[68, 73, 78, 83, 88, 93, 98, 103, 108, 112].map((rx) => (
          <line
            key={rx}
            x1={rx}
            y1="14"
            x2={rx}
            y2="32"
            stroke="#FFFFFF"
            strokeOpacity="0.22"
            strokeWidth="1.2"
          />
        ))}
        {/* Cap bottom security band */}
        <rect
          x="62"
          y="30"
          width="56"
          height="4"
          rx="1.5"
          fill={theme.capDark}
          opacity="0.7"
        />
      </g>
    </svg>
  );
};

export const FolkBottleSvg = FolkCanSvg;
