interface ProgressRingProps {
  percentage: number;
  size?: number;
  strokeWidth?: number;
  className?: string;
}

export default function ProgressRing({
  percentage,
  size = 56,
  strokeWidth = 4,
  className = "",
}: ProgressRingProps) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - Math.min(percentage, 100) / 100);

  return (
    <svg
      className={`drop-shadow-md dark:drop-shadow-lg ${className}`}
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
    >
      <circle
        className="text-black/10 dark:text-white/5"
        cx={size / 2}
        cy={size / 2}
        fill="transparent"
        r={radius}
        stroke="currentColor"
        strokeWidth={strokeWidth}
      />
      <circle
        className="progress-ring-circle text-[#6366f1]"
        cx={size / 2}
        cy={size / 2}
        fill="transparent"
        r={radius}
        stroke="currentColor"
        strokeDasharray={circumference}
        strokeDashoffset={offset}
        strokeLinecap="round"
        strokeWidth={strokeWidth}
      />
      <text
        x="50%"
        y="50%"
        textAnchor="middle"
        dominantBaseline="central"
        className="font-bold text-on-surface dark:text-heading tabular-nums"
        fontSize={size * 0.22}
      >
        {percentage}%
      </text>
    </svg>
  );
}
