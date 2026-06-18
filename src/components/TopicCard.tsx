import { Flame, MessageSquare, Clock, TrendingUp, AlertTriangle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import type { Topic } from '@/types';
import { HeatBar } from './HeatBar';
import { SentimentRing } from './SentimentRing';
import {
  getRiskLevelText,
  getRiskLevelColor,
  getRiskLevelBgColor,
  getStatusText,
  getStatusColor,
  getStatusBgColor,
  getTagColor,
  formatTime,
  formatNumber,
  cn,
} from '@/utils/format';

interface TopicCardProps {
  topic: Topic;
  className?: string;
  style?: React.CSSProperties;
}

export const TopicCard = ({ topic, className, style }: TopicCardProps) => {
  const navigate = useNavigate();

  const handleClick = () => {
    navigate(`/topic/${topic.id}`);
  };

  const riskGlowClass =
    topic.riskLevel === 'high'
      ? 'shadow-[0_0_30px_rgba(239,68,68,0.15)] hover:shadow-[0_0_40px_rgba(239,68,68,0.25)]'
      : topic.riskLevel === 'medium'
      ? 'shadow-[0_0_20px_rgba(245,158,11,0.1)] hover:shadow-[0_0_30px_rgba(245,158,11,0.2)]'
      : '';

  const positiveCount = Math.round(topic.commentCount * (1 - topic.negativeRatio / 100) * 0.4);
  const neutralCount = Math.round(topic.commentCount * (1 - topic.negativeRatio / 100) * 0.6);
  const negativeCount = Math.round(topic.commentCount * (topic.negativeRatio / 100));

  return (
    <div
      onClick={handleClick}
      style={style}
      className={cn(
        'group relative cursor-pointer rounded-xl border bg-slate-800/40 backdrop-blur-sm',
        'transition-all duration-300 hover:-translate-y-1',
        'overflow-hidden',
        topic.riskLevel === 'high'
          ? 'border-red-500/30 hover:border-red-500/50'
          : topic.riskLevel === 'medium'
          ? 'border-amber-500/30 hover:border-amber-500/50'
          : 'border-slate-700/50 hover:border-slate-600/70',
        riskGlowClass,
        className
      )}
    >
      {topic.riskLevel === 'high' && (
        <div className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-red-600 via-red-400 to-red-600 animate-pulse" />
      )}
      {topic.riskLevel === 'medium' && (
        <div className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-amber-600 via-amber-400 to-amber-600" />
      )}

      <div className="p-5">
        <div className="flex items-start justify-between gap-3 mb-3">
          <h3 className="text-base font-medium text-slate-100 line-clamp-2 group-hover:text-white transition-colors">
            {topic.title}
          </h3>
          <div className="flex flex-col gap-1.5 flex-shrink-0">
            <span
              className={cn(
                'px-2 py-0.5 rounded-md text-xs font-medium border',
                getRiskLevelBgColor(topic.riskLevel),
                getRiskLevelColor(topic.riskLevel)
              )}
            >
              <span className="flex items-center gap-1">
                <AlertTriangle className="w-3 h-3" />
                {getRiskLevelText(topic.riskLevel)}
              </span>
            </span>
            <span
              className={cn(
                'px-2 py-0.5 rounded-md text-xs font-medium border',
                getStatusBgColor(topic.status),
                getStatusColor(topic.status)
              )}
            >
              {getStatusText(topic.status)}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5 mb-4">
          {topic.tags.slice(0, 3).map((tag) => (
            <span
              key={tag}
              className={cn(
                'px-2 py-0.5 rounded text-xs border',
                getTagColor(tag)
              )}
            >
              {tag}
            </span>
          ))}
          {topic.tags.length > 3 && (
            <span className="px-2 py-0.5 rounded text-xs text-slate-500 bg-slate-700/30 border border-slate-600/30">
              +{topic.tags.length - 3}
            </span>
          )}
        </div>

        <div className="grid grid-cols-2 gap-4 mb-4">
          <div className="space-y-2">
            <HeatBar
              value={topic.heat}
              label="热度"
              size="sm"
              color={topic.heat > 70 ? 'red' : topic.heat > 40 ? 'amber' : 'emerald'}
            />
            <HeatBar
              value={topic.spreadSpeed}
              label="传播速度"
              size="sm"
              color="blue"
            />
          </div>
          <SentimentRing
            positive={positiveCount}
            neutral={neutralCount}
            negative={negativeCount}
            size={64}
            strokeWidth={6}
            showLabels={false}
          />
        </div>

        <div className="flex items-center justify-between pt-3 border-t border-slate-700/50">
          <div className="flex items-center gap-4 text-xs text-slate-500">
            <span className="flex items-center gap-1">
              <MessageSquare className="w-3.5 h-3.5" />
              <span className="font-mono">{formatNumber(topic.commentCount)}</span>
            </span>
            <span className="flex items-center gap-1">
              <Flame className="w-3.5 h-3.5 text-orange-400" />
              <span className="font-mono">{formatNumber(topic.postCount)}帖</span>
            </span>
          </div>
          <div className="flex items-center gap-1 text-xs text-slate-500">
            <Clock className="w-3.5 h-3.5" />
            <span>{formatTime(topic.lastActiveAt)}</span>
          </div>
        </div>
      </div>

      <div className="absolute inset-0 bg-gradient-to-t from-slate-900/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
    </div>
  );
};
