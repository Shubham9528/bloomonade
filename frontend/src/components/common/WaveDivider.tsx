import React, { useId } from 'react';

interface DualWaveDividerProps {
  topBg?: string;
  ribbonColor?: string;
  bottomBg?: string;
  ribbonGradient?: boolean;
}

export const DualWaveDivider: React.FC<DualWaveDividerProps> = ({
  topBg = '#39A1AC',
  ribbonColor = '#DC8638',
  bottomBg = '#F5D8BC',
  ribbonGradient = false,
}) => {
  const gradId = useId();
  const ribbonFill = ribbonGradient ? `url(#${gradId})` : ribbonColor;

  return (
    <div
      className="relative w-full overflow-hidden leading-none select-none pointer-events-none"
      style={{ backgroundColor: topBg }}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 1440 120"
        preserveAspectRatio="none"
        className="block w-full h-[54px] sm:h-[72px] md:h-[90px]"
      >
        {ribbonGradient ? (
          <>
            <defs>
              <linearGradient
                id={gradId}
                gradientUnits="userSpaceOnUse"
                x1="0"
                y1="95"
                x2="1440"
                y2="25"
              >
                <stop offset="0%" stopColor="#FFB744" />
                <stop offset="28%" stopColor="#FF5053" />
                <stop offset="60%" stopColor="#E91686" />
                <stop offset="100%" stopColor="#7A31D9" />
              </linearGradient>
            </defs>
            {/* Lower wave filling seamlessly into next section */}
            <path
              d="M0,58 C135,24 245,98 385,90 C525,82 615,32 755,46 C895,60 985,96 1120,78 C1255,60 1345,28 1440,54 L1440,120 L0,120 Z"
              fill={bottomBg}
            />
            {/* Standard-thickness gradient border along the wave edge */}
            <path
              d="M-8,60 L0,58 C135,24 245,98 385,90 C525,82 615,32 755,46 C895,60 985,96 1120,78 C1255,60 1345,28 1440,54 L1448,52"
              fill="none"
              stroke={ribbonFill}
              strokeWidth="4"
              vectorEffect="non-scaling-stroke"
            />
          </>
        ) : (
          <>
            {/* Ribbon upper wave */}
            <path
              d="M0,44 C135,10 245,86 385,78 C525,70 615,20 755,34 C895,48 985,84 1120,66 C1255,48 1345,16 1440,42 L1440,120 L0,120 Z"
              fill={ribbonFill}
            />
            {/* Lower wave transitioning cleanly into next section */}
            <path
              d="M0,74 C135,40 245,112 385,104 C525,96 615,48 755,62 C895,76 985,112 1120,94 C1255,76 1345,46 1440,72 L1440,120 L0,120 Z"
              fill={bottomBg}
            />
          </>
        )}
      </svg>
    </div>
  );
};

export const FooterWaveDivider: React.FC<{
  topBg?: string;
  bottomBg?: string;
}> = ({ topBg = '#39A1AC', bottomBg = '#DC8638' }) => {
  return (
    <div
      className="relative w-full overflow-hidden leading-none select-none pointer-events-none"
      style={{ backgroundColor: topBg }}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 1440 100"
        preserveAspectRatio="none"
        className="block w-full h-[52px] sm:h-[68px] md:h-[84px]"
      >
        <path
          d="M0,66 C135,34 255,14 395,46 C535,78 645,82 785,48 C925,14 1035,16 1175,52 C1290,82 1375,78 1440,56 L1440,100 L0,100 Z"
          fill={bottomBg}
        />
      </svg>
    </div>
  );
};

export const TopWaveDivider: React.FC<{
  topBg?: string;
  ribbonColor?: string;
  bottomBg?: string;
  ribbonGradient?: boolean;
}> = ({
  topBg = '#DC8638',
  ribbonColor,
  bottomBg = 'transparent',
  ribbonGradient = false,
}) => {
  const gradId = useId();
  const ribbonFill = ribbonGradient ? `url(#${gradId})` : ribbonColor;

  return (
    <div
      className="relative w-full overflow-hidden leading-none select-none pointer-events-none"
      style={{ backgroundColor: bottomBg }}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 1440 120"
        preserveAspectRatio="none"
        className="block w-full h-[54px] sm:h-[72px] md:h-[90px]"
      >
        {ribbonGradient ? (
          <>
            <defs>
              <linearGradient
                id={gradId}
                gradientUnits="userSpaceOnUse"
                x1="0"
                y1="95"
                x2="1440"
                y2="25"
              >
                <stop offset="0%" stopColor="#FFB744" />
                <stop offset="28%" stopColor="#FF5053" />
                <stop offset="60%" stopColor="#E91686" />
                <stop offset="100%" stopColor="#7A31D9" />
              </linearGradient>
            </defs>
            {/* Upper fill seamlessly continuing from section above */}
            <path
              d="M0,58 C135,92 245,26 385,34 C525,42 615,88 755,74 C895,60 985,26 1120,44 C1255,62 1345,92 1440,66 L1440,0 L0,0 Z"
              fill={topBg}
            />
            {/* Standard-thickness gradient border along the wave edge */}
            <path
              d="M-8,56 L0,58 C135,92 245,26 385,34 C525,42 615,88 755,74 C895,60 985,26 1120,44 C1255,62 1345,92 1440,66 L1448,68"
              fill="none"
              stroke={ribbonFill}
              strokeWidth="4"
              vectorEffect="non-scaling-stroke"
            />
          </>
        ) : ribbonColor ? (
          <>
            {/* Outer solid ribbon wave */}
            <path
              d="M0,74 C135,108 245,42 385,50 C525,58 615,104 755,90 C895,76 985,42 1120,60 C1255,78 1345,108 1440,82 L1440,0 L0,0 Z"
              fill={ribbonFill}
            />
            {/* Upper fill seamlessly continuing from section above */}
            <path
              d="M0,46 C135,80 245,14 385,22 C525,30 615,76 755,62 C895,48 985,14 1120,32 C1255,50 1345,80 1440,54 L1440,0 L0,0 Z"
              fill={topBg}
            />
          </>
        ) : (
          <path
            d="M0,52 C135,90 255,102 395,64 C535,26 645,22 785,62 C925,102 1035,100 1175,58 C1290,22 1375,26 1440,52 L1440,0 L0,0 Z"
            fill={topBg}
          />
        )}
      </svg>
    </div>
  );
};
