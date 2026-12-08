export function InvariaLogo({ className = "h-9 w-9" }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 64 64"
      fill="none"
      className={className}
      aria-label="Invaria logo"
    >
      <defs>
        <filter id="invariaNeonGlow" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="1.8" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      <rect width="64" height="64" rx="16" fill="#171821" />
      <rect
        x="2.5"
        y="2.5"
        width="59"
        height="59"
        rx="13.5"
        stroke="#A9DFD8"
        strokeOpacity="0.55"
        strokeWidth="2"
      />
      <path
        d="M32.5 13C32.5 13 44 22.5 44 34.5C44 43.2 38.6 50 32 50C25.2 50 20 44.1 20 36.4C20 31.3 22.7 27.3 25.2 24.8C24.9 28.2 26.8 30.2 28.4 30.8C27.4 24.6 29.6 18 32.5 13Z"
        stroke="#A9DFD8"
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        filter="url(#invariaNeonGlow)"
      />
      <path
        d="M32 33C32 33 36.2 36.8 36.2 41.2C36.2 44.5 34.3 46.8 32 46.8C29.6 46.8 27.8 44.7 27.8 41.8C27.8 39.2 29.5 36.2 32 33Z"
        stroke="#20AEF3"
        strokeOpacity="0.85"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
