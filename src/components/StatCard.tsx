import { cn } from '@/utils/format';

interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon?: React.ReactNode;
  trend?: {
    value: number;
    isUp: boolean;
  };
  color?: 'default' | 'red' | 'amber' | 'emerald' | 'blue';
  className?: string;
}

const colorMap = {
  default: 'text-slate-400',
  red: 'text-red-400',
  amber: 'text-amber-400',
  emerald: 'text-emerald-400',
  blue: 'text-blue-400',
};

export const StatCard = ({
  title,
  value,
  subtitle,
  icon,
  trend,
  color = 'default',
  className,
}: StatCardProps) => {
  return (
    <div
      className={cn(
        'relative overflow-hidden rounded-xl border border-slate-700/50 bg-slate-800/40 backdrop-blur-sm p-5',
        'transition-all duration-300 hover:border-slate-600/70 hover:bg-slate-800/60',
        className
      )}
    >
      <div className="flex items-start justify-between">
        <div className="space-y-2">
          <p className="text-sm text-slate-400">{title}</p>
          <p className={cn('text-3xl font-bold font-mono', colorMap[color])}>
            {value}
          </p>
          {subtitle && <p className="text-xs text-slate-500">{subtitle}</p>}
        </div>
        {icon && (
          <div className={cn('p-2.5 rounded-lg bg-slate-700/30', colorMap[color])}>
            {icon}
          </div>
        )}
      </div>
      {trend && (
        <div className="mt-3 flex items-center gap-1 text-xs">
          <span
            className={cn(
              'font-medium',
              trend.isUp ? 'text-red-400' : 'text-emerald-400'
            )}
          >
            {trend.isUp ? '↑' : '↓'} {Math.abs(trend.value)}%
          </span>
          <span className="text-slate-500">较昨日</span>
        </div>
      )}
      <div className="absolute -right-4 -top-4 w-24 h-24 rounded-full bg-gradient-to-br from-slate-700/20 to-transparent blur-xl" />
    </div>
  );
};
