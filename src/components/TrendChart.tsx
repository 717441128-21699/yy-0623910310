import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Area,
  AreaChart,
  ReferenceDot,
  Scatter,
  ZAxis,
} from 'recharts';
import type { CommentTrend } from '@/types';
import { cn } from '@/utils/format';
import { AlertTriangle, TrendingDown, Clock } from 'lucide-react';

interface TrendChartProps {
  data: CommentTrend[];
  height?: number;
  showLegend?: boolean;
  variant?: 'comments' | 'sentiment';
  className?: string;
  showAbnormalMarkers?: boolean;
  showAbnormalList?: boolean;
}

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    const dataPoint = payload[0]?.payload;
    const hasAbnormal = dataPoint?.isAbnormal;
    const hasTurning = dataPoint?.isTurningPoint;
    return (
      <div className="bg-slate-800/95 backdrop-blur-sm border border-slate-700 rounded-lg p-3 shadow-xl min-w-[180px]">
        <div className="flex items-center justify-between mb-2">
          <p className="text-sm font-medium text-slate-200">
            {dataPoint?.timeLabel || label}
          </p>
          <div className="flex gap-1">
            {hasAbnormal && (
              <span className="text-[10px] px-1.5 py-0.5 rounded bg-orange-500/20 text-orange-400 border border-orange-500/30">
                ⚠️异常
              </span>
            )}
            {hasTurning && (
              <span className="text-[10px] px-1.5 py-0.5 rounded bg-red-500/20 text-red-400 border border-red-500/30">
                🔴拐点
              </span>
            )}
          </div>
        </div>
        {payload.map((entry: any, index: number) => (
          <div key={index} className="flex items-center justify-between gap-4 text-xs py-0.5">
            <span className="flex items-center gap-1.5">
              <span
                className="w-2 h-2 rounded-full"
                style={{ backgroundColor: entry.color }}
              />
              <span className="text-slate-400">{entry.name}</span>
            </span>
            <span className="font-mono font-medium" style={{ color: entry.color }}>
              {entry.value}
            </span>
          </div>
        ))}
      </div>
    );
  }
  return null;
};

const getAbnormalPoints = (data: CommentTrend[]) =>
  data.filter((d) => d.isAbnormal || d.isTurningPoint);

export const TrendChart = ({
  data,
  height = 240,
  showLegend = true,
  variant = 'comments',
  className,
  showAbnormalMarkers = true,
  showAbnormalList = false,
}: TrendChartProps) => {
  const abnormalPoints = getAbnormalPoints(data);
  const abnormalData = data.map((d) => ({
    ...d,
    abnormalMark: d.isAbnormal || d.isTurningPoint ? d.count : null,
    turningMark: d.isTurningPoint ? d.negative : null,
  }));

  if (variant === 'sentiment') {
    return (
      <div className={cn('w-full space-y-4', className)}>
        <div className="w-full">
          <ResponsiveContainer width="100%" height={height}>
            <AreaChart data={abnormalData} margin={{ top: 20, right: 10, left: -10, bottom: 0 }}>
              <defs>
                <linearGradient id="colorNegative" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#EF4444" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#EF4444" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="colorNeutral" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#64748B" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#64748B" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="colorPositive" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10B981" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#10B981" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.5} />
              <XAxis
                dataKey="timeLabel"
                stroke="#64748B"
                fontSize={11}
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                stroke="#64748B"
                fontSize={11}
                tickLine={false}
                axisLine={false}
              />
              <Tooltip content={<CustomTooltip />} />
              <Area
                type="monotone"
                dataKey="negative"
                name="负面"
                stroke="#EF4444"
                strokeWidth={2}
                fill="url(#colorNegative)"
              />
              <Area
                type="monotone"
                dataKey="neutral"
                name="中性"
                stroke="#64748B"
                strokeWidth={2}
                fill="url(#colorNeutral)"
              />
              <Area
                type="monotone"
                dataKey="positive"
                name="正面"
                stroke="#10B981"
                strokeWidth={2}
                fill="url(#colorPositive)"
              />
              {showAbnormalMarkers &&
                abnormalData.map((entry, index) =>
                  entry.isTurningPoint ? (
                    <ReferenceDot
                      key={`turn-${index}`}
                      x={entry.timeLabel || entry.time}
                      y={entry.negative}
                      r={6}
                      fill="#DC2626"
                      stroke="#fff"
                      strokeWidth={2}
                    />
                  ) : null
                )}
              {showAbnormalMarkers &&
                abnormalData.map((entry, index) =>
                  entry.isAbnormal ? (
                    <ReferenceDot
                      key={`abn-${index}`}
                      x={entry.timeLabel || entry.time}
                      y={entry.count}
                      r={5}
                      fill="#F59E0B"
                      stroke="#fff"
                      strokeWidth={2}
                    />
                  ) : null
                )}
            </AreaChart>
          </ResponsiveContainer>
        </div>
        {showLegend && (
          <div className="flex items-center justify-center gap-6">
            <div className="flex items-center gap-2 text-xs">
              <span className="w-3 h-3 rounded-full bg-emerald-500" />
              <span className="text-slate-400">正面</span>
            </div>
            <div className="flex items-center gap-2 text-xs">
              <span className="w-3 h-3 rounded-full bg-slate-500" />
              <span className="text-slate-400">中性</span>
            </div>
            <div className="flex items-center gap-2 text-xs">
              <span className="w-3 h-3 rounded-full bg-red-500" />
              <span className="text-slate-400">负面</span>
            </div>
            {abnormalPoints.length > 0 && (
              <>
                <div className="w-px h-4 bg-slate-700" />
                <div className="flex items-center gap-2 text-xs">
                  <span className="w-3 h-3 rounded-full bg-amber-500" />
                  <span className="text-slate-400">异常升温</span>
                </div>
                <div className="flex items-center gap-2 text-xs">
                  <span className="w-3 h-3 rounded-full bg-red-600" />
                  <span className="text-slate-400">负面拐点</span>
                </div>
              </>
            )}
          </div>
        )}
        {showAbnormalList && abnormalPoints.length > 0 && (
          <div className="mt-2 pt-4 border-t border-slate-700/50 space-y-2">
            <p className="text-xs font-medium text-slate-400 flex items-center gap-1.5">
              <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
              检测到 {abnormalPoints.length} 个异常时段
            </p>
            <div className="space-y-1.5">
              {abnormalPoints.slice(0, 5).map((point, idx) => (
                <div
                  key={idx}
                  className={cn(
                    'flex items-start gap-2 p-2 rounded-lg text-xs border',
                    point.isTurningPoint
                      ? 'bg-red-500/5 border-red-500/20'
                      : 'bg-amber-500/5 border-amber-500/20'
                  )}
                >
                  {point.isTurningPoint ? (
                    <TrendingDown className="w-3.5 h-3.5 text-red-400 flex-shrink-0 mt-0.5" />
                  ) : (
                    <AlertTriangle className="w-3.5 h-3.5 text-amber-400 flex-shrink-0 mt-0.5" />
                  )}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-slate-200">
                        {point.timeLabel || point.time}
                      </span>
                      <span
                        className={cn(
                          'px-1.5 py-0.5 rounded text-[10px] font-medium',
                          point.isTurningPoint
                            ? 'bg-red-500/20 text-red-400'
                            : 'bg-amber-500/20 text-amber-400'
                        )}
                      >
                        {point.isTurningPoint ? '负面拐点' : '异常升温'}
                      </span>
                    </div>
                    <p className="text-slate-500 mt-0.5">
                      评论量 {point.count}，负面 {point.negative}
                      {point.isTurningPoint && '，负面评论激增'}
                      {point.isAbnormal && !point.isTurningPoint && '，讨论热度突然升高'}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className={cn('w-full', className)}>
      <ResponsiveContainer width="100%" height={height}>
        <LineChart data={abnormalData} margin={{ top: 15, right: 10, left: -10, bottom: 0 }}>
          <defs>
            <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.3} />
              <stop offset="95%" stopColor="#3B82F6" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.5} />
          <XAxis
            dataKey="timeLabel"
            stroke="#64748B"
            fontSize={11}
            tickLine={false}
            axisLine={false}
          />
          <YAxis
            stroke="#64748B"
            fontSize={11}
            tickLine={false}
            axisLine={false}
          />
          <Tooltip content={<CustomTooltip />} />
          <Line
            type="monotone"
            dataKey="count"
            name="评论量"
            stroke="#3B82F6"
            strokeWidth={2.5}
            dot={false}
            activeDot={{ r: 4, fill: '#3B82F6', stroke: '#fff', strokeWidth: 2 }}
          />
          {showAbnormalMarkers &&
            abnormalData.map((entry, index) =>
              entry.isAbnormal ? (
                <ReferenceDot
                  key={`abn-${index}`}
                  x={entry.timeLabel || entry.time}
                  y={entry.count}
                  r={6}
                  fill="#F59E0B"
                  stroke="#fff"
                  strokeWidth={2}
                />
              ) : null
            )}
        </LineChart>
      </ResponsiveContainer>
      {showLegend && abnormalPoints.length > 0 && (
        <div className="flex items-center justify-center gap-4 mt-2">
          <div className="flex items-center gap-2 text-xs">
            <span className="w-3 h-3 rounded-full bg-amber-500" />
            <span className="text-slate-400">异常升温</span>
          </div>
        </div>
      )}
    </div>
  );
};
