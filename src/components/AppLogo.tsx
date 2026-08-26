import React from 'react';

interface AppLogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
  showText?: boolean;
  textColor?: string;
}

export const AppLogo: React.FC<AppLogoProps> = ({
  size = 'md',
  className = '',
  showText = false,
  textColor = 'text-stone-900',
}) => {
  const sizeMap = {
    sm: { icon: 'w-6 h-6', box: 'w-7 h-7', text: 'text-base' },
    md: { icon: 'w-7 h-7', box: 'w-8 h-8', text: 'text-lg' },
    lg: { icon: 'w-9 h-9', box: 'w-10 h-10', text: 'text-xl' },
    xl: { icon: 'w-12 h-12', box: 'w-14 h-14', text: 'text-2xl' },
  };

  const currentSize = sizeMap[size];

  return (
    <div className={`flex items-center gap-2.5 select-none ${className}`}>
      {/* Bespoke Intelligent Workspace Nexus Emblem */}
      <div
        className={`relative ${currentSize.box} rounded-xl bg-gradient-to-br from-amber-500 via-amber-600 to-amber-700 p-0.5 shadow-xs flex items-center justify-center transition-transform hover:scale-105 shrink-0`}
      >
        <svg
          viewBox="0 0 36 36"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className={`${currentSize.icon} text-white drop-shadow-xs`}
        >
          <defs>
            <linearGradient id="nexusGrad1" x1="4" y1="4" x2="32" y2="32" gradientUnits="userSpaceOnUse">
              <stop stopColor="#FFFBEB" />
              <stop offset="0.5" stopColor="#FDE68A" />
              <stop offset="1" stopColor="#F59E0B" />
            </linearGradient>
            <linearGradient id="nexusGrad2" x1="32" y1="4" x2="4" y2="32" gradientUnits="userSpaceOnUse">
              <stop stopColor="#FFFFFF" />
              <stop offset="0.6" stopColor="#FEF3C7" />
              <stop offset="1" stopColor="#D97706" />
            </linearGradient>
            <linearGradient id="nexusCore" x1="12" y1="12" x2="24" y2="24" gradientUnits="userSpaceOnUse">
              <stop stopColor="#78350F" />
              <stop offset="1" stopColor="#451A03" />
            </linearGradient>
          </defs>

          {/* Layered Geometric Diamond Nexus */}
          {/* Top-Right Wing */}
          <path
            d="M18 4L28 14L22 18L18 10L18 4Z"
            fill="url(#nexusGrad1)"
            fillOpacity="0.95"
          />
          {/* Bottom-Right Wing */}
          <path
            d="M32 18L22 28L18 22L26 18L32 18Z"
            fill="url(#nexusGrad2)"
            fillOpacity="0.9"
          />
          {/* Bottom-Left Wing */}
          <path
            d="M18 32L8 22L14 18L18 26L18 32Z"
            fill="url(#nexusGrad1)"
            fillOpacity="0.95"
          />
          {/* Top-Left Wing */}
          <path
            d="M4 18L14 8L18 14L10 18L4 18Z"
            fill="url(#nexusGrad2)"
            fillOpacity="0.9"
          />

          {/* Central Prism Nucleus */}
          <rect
            x="13.5"
            y="13.5"
            width="9"
            height="9"
            rx="2.5"
            transform="rotate(45 18 18)"
            fill="url(#nexusCore)"
          />
          <circle cx="18" cy="18" r="2" fill="#FEF3C7" />
        </svg>
      </div>

      {showText && (
        <div className="flex flex-col">
          <div className="flex items-center gap-1.5">
            <span className={`font-serif-claude font-semibold tracking-tight ${currentSize.text} ${textColor}`}>
              Workspace
            </span>
            <span className="px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider bg-amber-100 text-amber-900 rounded-md border border-amber-200">
              AI
            </span>
          </div>
          <span className="text-[10px] text-stone-500 font-medium tracking-wide">
            Executive Productivity
          </span>
        </div>
      )}
    </div>
  );
};
