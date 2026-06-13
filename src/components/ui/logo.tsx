import React from 'react';

interface LogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
}

export default function RalixLogo({ className = "", size = "md" }: LogoProps) {
  const sizeClasses = {
    sm: "h-6",
    md: "h-9",
    lg: "h-14",
    xl: "h-20"
  };

  return (
    <div className={`flex items-center select-none ${className}`}>
      <svg
        viewBox="0 0 160 40"
        className={`${sizeClasses[size]} w-auto filter drop-shadow-[0_0_12px_rgba(34,211,238,0.45)]`}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id="cyber-glow-grad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#22d3ee" />
            <stop offset="100%" stopColor="#0891b2" />
          </linearGradient>
        </defs>
        
        {/* R */}
        <path
          d="M10 32 V8 H22 C27.5 8 30 10.5 30 14 C30 17.5 27.5 20 22 20 H10 M20 20 L30 32"
          stroke="white"
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        
        {/* A */}
        <path
          d="M38 32 L48 8 L58 32 M42 24 H54"
          stroke="white"
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        
        {/* L */}
        <path
          d="M68 8 V32 H80"
          stroke="white"
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        
        {/* I */}
        <path
          d="M90 8 V32 M85 8 H95 M85 32 H95"
          stroke="white"
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        
        {/* X and Checkmark */}
        {/* Left-to-right diagonal of X */}
        <path
          d="M105 8 L121 32"
          stroke="#22d3ee"
          strokeWidth="4"
          strokeLinecap="round"
        />
        
        {/* Right-to-left diagonal of X (Top portion to center intersection) */}
        <path
          d="M121 8 L113 20"
          stroke="url(#cyber-glow-grad)"
          strokeWidth="4"
          strokeLinecap="round"
        />
        
        {/* Bottom-left portion of the right-to-left diagonal */}
        <path
          d="M113 20 L107 29"
          stroke="url(#cyber-glow-grad)"
          strokeWidth="4"
          strokeLinecap="round"
        />
        
        {/* Checkmark sweep (Starts at center, goes down to bottom-right leg, and sweeps up-right) */}
        <path
          d="M113 20 L119 28 L138 10"
          stroke="url(#cyber-glow-grad)"
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="animate-pulse"
        />
      </svg>
    </div>
  );
}
