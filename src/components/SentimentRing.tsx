import { cn } from '@/utils/format';

interface SentimentRingProps {
  positive: number;
  neutral: number;
  negative: number;
  size?: number;
  strokeWidth?: number;
  showLabels?: boolean;
  className?: string;
}

export const SentimentRing = ({
  positive,
  neutral,
  negative,
  size = 80,
  strokeWidth = 8,
  showLabels = true,
  className,
}: SentimentRingProps) => {
  const total = positive + neutral + negative;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  const positiveOffset = 0;
  const neutralOffset = (positive / total) * circumference;
  const negativeOffset = ((positive + neutral) / total) * circumference;

  const positiveDash = (positive / total) * circumference;
  const neutralDash = (neutral / total) * circumference;
  const negativeDash = (negative / total) * circumference;

  const negativePercent = total > 0 ? Math.round((negative / total) * 100) : 0;

  return (
    <div className={cn('flex items-center gap-4', className)}>
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="-rotate-90">
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="currentColor"
            strokeWidth={strokeWidth}
            className="text-slate-700"
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="#10B981"
            strokeWidth={strokeWidth}
            strokeDasharray={`${positiveDash} ${circumference}`}
            strokeDashoffset={-positiveOffset}
            strokeLinecap="butt"
            className="transition-all duration-700"
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="#64748B"
            strokeWidth={strokeWidth}
            strokeDasharray={`${neutralDash} ${circumference}`}
            strokeDashoffset={-neutralOffset}
            strokeLinecap="butt"
            className="transition-all duration-700"
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="#EF4444"
            strokeWidth={strokeWidth}
            strokeDasharray={`${negativeDash} ${circumference}`}
            strokeDashoffset={-negativeOffset}
            strokeLinecap="butt"
            className="transition-all duration-700"
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-lg font-bold font-mono text-red-400">
            {negativePercent}%
          </span>
        </div>
      </div>
      {showLabels && (
        <div className="space-y-1.5 text-xs">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            <span className="text-slate-400">正面</span>
            <span className="font-mono text-emerald-400 ml-auto">
              {Math.round((positive / total) * 100)}%
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-slate-500" />
            <span className="text-slate-400">中性</span>
            <span className="font-mono text-slate-400 ml-auto">
              {Math.round((neutral / total) * 100)}%
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-red-500" />
            <span className="text-slate-400">负面</span>
            <span className="font-mono text-red-400 ml-auto">
              {negativePercent}%
            </span>
          </div>
        </div>
      )}
    </div>
  );
};
