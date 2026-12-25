interface MonogramProps {
  className?: string;
  tone?: 'light' | 'dark';
}

export function Monogram({ className = 'w-8 h-8', tone = 'light' }: MonogramProps) {
  const strokeColor = tone === 'light' ? '#C5A46D' : '#481C2B';
  const textColor = tone === 'light' ? '#F7F1E9' : '#291923';

  return (
    <svg
      viewBox="0 0 44 44"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect
        x="2"
        y="2"
        width="40"
        height="40"
        stroke={strokeColor}
        strokeWidth="1"
        strokeOpacity="0.82"
      />
      <rect
        x="5"
        y="5"
        width="34"
        height="34"
        stroke={strokeColor}
        strokeWidth="0.5"
        strokeOpacity="0.35"
      />
      <text
        x="22"
        y="23.5"
        dominantBaseline="middle"
        textAnchor="middle"
        fill={textColor}
        style={{
          fontFamily: '"Cormorant Garamond", Georgia, serif',
          fontSize: '18px',
          fontWeight: 500,
          letterSpacing: '0.06em',
        }}
      >
        VS
      </text>
    </svg>
  );
}
