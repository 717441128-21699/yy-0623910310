import { Flame, MessageSquare, Clock, TrendingUp, AlertTriangle, Gauge, Zap, User, RefreshCw } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import type { Topic } from '@/types';
import { HeatBar } from './HeatBar';
import { SentimentRing } from './SentimentRing';
import { useTopicStore } from '@/store/useTopicStore';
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
  showPriority?: boolean;
}

const getReasonIcon = (type: string) => {
  switch (type) {
    case 'heat':
      return Flame;
    case 'negative':
      return AlertTriangle;
    case 'spread':
      return Zap;
    case 'status':
      return Clock;
    default:
      return Gauge;
  }
};

const getReasonColor = (type: string) => {
  switch (type) {
    case 'heat':
      return 'text-orange-400 bg-orange-500/10 border-orange-500/20';
    case 'negative':
      return 'text-red-400 bg-red-500/10 border-red-500/20';
    case 'spread':
      return 'text-blue-400 bg-blue-500/10 border-blue-500/20';
    case 'status':
      return 'text-purple-400 bg-purple-500/10 border-purple-500/20';
    default:
      return 'text-slate-400 bg-slate-500/10 border-slate-500/20';
  }
};

export const TopicCard = ({ topic, className, style, showPriority = false }: TopicCardProps) => {
  const navigate = useNavigate();
  const { getLatestHandover } = useTopicStore();
  const latestHandover = getLatestHandover(topic.id);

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

  const lastAction = topic.actionHistory[topic.actionHistory.length - 1];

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

      {lastAction && (
        <div className="absolute top-3 right-3 z-10">
          <div className="flex items-center gap-1 px-2 py-1 rounded-md text-[10px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 backdrop-blur-sm">
            <User className="w-3 h-3" />
            <span>{lastAction.operator}</span>
            <span>·</span>
            <span>{lastAction.actionLabel || lastAction.action}</span>
          </div>
        </div>
      )}

      <div className="p-5">
        {showPriority && topic.priorityReasons && topic.priorityReasons.length > 0 && (
          <div className="mb-3">
            <div className="flex items-center gap-2 mb-2">
              <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-gradient-to-r from-red-500/20 to-orange-500/20 border border-red-500/30">
                <Gauge className="w-3.5 h-3.5 text-red-400" />
                <span className="text-xs font-bold text-red-300 font-mono">
                  优先级 {Math.round(topic.priorityScore || 0)}
                </span>
              </div>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {topic.priorityReasons.slice(0, 4).map((reason, idx) => {
                const Icon = getReasonIcon(reason.type);
                return (
                  <div
                    key={idx}
                    className={cn(
                      'inline-flex items-center gap-1 px-1.5 py-0.5 rounded border text-[10px]',
                      getReasonColor(reason.type)
                    )}
                    title={`${reason.label}: ${reason.value} (+${reason.score}分)`}
                  >
                    <Icon className="w-3 h-3" />
                    <span className="font-medium">{reason.label}</span>
                    <span className="opacity-70">+{reason.score}</span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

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

        {latestHandover && (
          <div className="mb-3 p-2 rounded-lg bg-amber-500/5 border border-amber-500/15">
            <p className="text-[10px] text-amber-400/90 line-clamp-1 flex items-start gap-1.5">
              <RefreshCw className="w-3 h-3 flex-shrink-0 mt-0.5" />
              <span className="text-slate-500 flex-shrink-0">{latestHandover.operator}：</span>
              <span className="truncate">{latestHandover.content}</span>
            </p>
          </div>
        )}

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
