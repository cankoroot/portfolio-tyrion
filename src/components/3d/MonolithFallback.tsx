export function MonolithFallback() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#0a0b0c]"
    >
      <div className="blueprint-grid absolute inset-0 opacity-80" />
      <svg
        viewBox="0 0 1200 800"
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 h-full w-full opacity-55"
      >
        <line
          x1="820"
          y1="0"
          x2="820"
          y2="800"
          stroke="#f0ede6"
          strokeOpacity="0.08"
          strokeWidth="1"
        />
        <line
          x1="0"
          y1="400"
          x2="1200"
          y2="400"
          stroke="#f0ede6"
          strokeOpacity="0.08"
          strokeWidth="1"
        />
        <polygon
          points="820,170 1015,285 1015,515 820,630 625,515 625,285"
          fill="none"
          stroke="#f0ede6"
          strokeOpacity="0.22"
          strokeWidth="1"
        />
        <polygon
          points="820,235 955,318 955,482 820,565 685,482 685,318"
          fill="none"
          stroke="#f0ede6"
          strokeOpacity="0.12"
          strokeDasharray="4 4"
          strokeWidth="1"
        />
        <circle cx="820" cy="400" r="140" fill="none" stroke="#f0ede6" strokeOpacity="0.09" strokeWidth="1" />
        <rect x="816" y="396" width="8" height="8" fill="#ff4d00" />
      </svg>
    </div>
  );
}
