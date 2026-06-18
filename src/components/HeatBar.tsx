import { cn } from '@/utils/format';

interface HeatBarProps {
  value: number;
  max?: number;
  label?: string;
  showValue?: boolean;
  size?: 'sm' | 'md' | 'lg';
  color?: 'red' | 'amber' | 'emerald' | 'blue';
}

const sizeMap = {
  sm: 'h-1.5',
  md: 'h-2',
  lg: 'h-3',
};

const colorMap = {
  red: 'from-red-600 to-red-400',
  amber: 'from-amber-600 to-amber-400',
  emerald: 'from-emerald-600 to-emerald-400',
  blue: 'from-blue-600 to-blue-400',
};

export const HeatBar = ({
  value,
  max = 100,
  label,
  showValue = true,
  size = 'md',
  color = 'red',
}: HeatBarProps) => {
  const percentage = Math.min((value / max) * 100, 100);
  const barColor = percentage > 70 ? 'red' : percentage > 40 ? 'amber' : 'emerald';

  return (
    <div className="space-y-1">
      {(label || showValue) && (
        <div className="flex items-center justify-between text-xs">
          {label && <span className="text-slate-400">{label}</span>}
          {showValue && (
            <span className={cn('font-mono font-medium', colorMap[color] || colorMap[barColor as keyof typeof colorMap])}>
              {value}
            </span>
          )}
        </div>
      )}
      <div className={cn('w-full rounded-full bg-slate-700/50 overflow-hidden', sizeMap[size])}>
        <div
          className={cn(
            'h-full rounded-full bg-gradient-to-r transition-all duration-700 ease-out',
            colorMap[color || barColor as keyof typeof colorMap]
          )}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
};
