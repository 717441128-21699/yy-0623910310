import { useNavigate } from 'react-router-dom';
import {
  ListTodo,
  Flame,
  AlertTriangle,
  Gauge,
  RefreshCw,
  ChevronRight,
  Clock,
  User,
  Zap,
  XCircle,
} from 'lucide-react';
import { useTopicStore } from '@/store/useTopicStore';
import {
  getRiskLevelText,
  getRiskLevelColor,
  getStatusText,
  getStatusColor,
  getTagColor,
  formatNumber,
  cn,
} from '@/utils/format';
import type { TodoQueueItem, TodoSource } from '@/types';

const getSourceStyle = (source: TodoSource) => {
  switch (source) {
    case 'high_priority':
      return {
        icon: Gauge,
        color: 'text-red-400',
        bg: 'bg-red-500/10 border-red-500/20',
        dot: 'bg-red-500',
      };
    case 'unhandled':
      return {
        icon: XCircle,
        color: 'text-amber-400',
        bg: 'bg-amber-500/10 border-amber-500/20',
        dot: 'bg-amber-500',
      };
    case 'review_rising':
      return {
        icon: RefreshCw,
        color: 'text-orange-400',
        bg: 'bg-orange-500/10 border-orange-500/20',
        dot: 'bg-orange-500',
      };
    default:
      return {
        icon: Zap,
        color: 'text-slate-400',
        bg: 'bg-slate-500/10 border-slate-500/20',
        dot: 'bg-slate-500',
      };
  }
};

const TodoCard = ({ item }: { item: TodoQueueItem }) => {
  const navigate = useNavigate();
  const { getLatestHandover } = useTopicStore();
  const style = getSourceStyle(item.source);
  const Icon = style.icon;
  const latestHandover = getLatestHandover(item.topicId);
  const latestHandoverText = latestHandover?.content.slice(0, 60) + (latestHandover && latestHandover.content.length > 60 ? '...' : '');

  return (
    <div
      onClick={() => navigate(`/topic/${item.topicId}`)}
      className="group relative p-3.5 rounded-xl border bg-slate-800/40 backdrop-blur-sm hover:bg-slate-800/60 transition-all cursor-pointer border-slate-700/50 hover:border-slate-600/60 hover:-translate-y-0.5"
    >
      <div className="flex items-start gap-3">
        <div
          className={cn(
            'w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5',
            style.bg
          )}
        >
          <Icon className={cn('w-4 h-4', style.color)} />
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <p className="text-sm font-medium text-slate-200 line-clamp-2 group-hover:text-white transition-colors">
              {item.topic.title}
            </p>
            <ChevronRight className="w-4 h-4 text-slate-500 group-hover:text-slate-300 transition-colors flex-shrink-0 mt-0.5" />
          </div>

          <div className="flex items-center gap-2 mt-1.5 flex-wrap">
            <span className={cn('w-1.5 h-1.5 rounded-full', style.dot)} />
            <span className={cn('text-[10px] font-medium', style.color)}>
              {item.sourceLabel}
            </span>
            <span className="text-slate-600">·</span>
            <span
              className={cn(
                'text-[10px] font-medium',
                getRiskLevelColor(item.topic.riskLevel)
              )}
            >
              {getRiskLevelText(item.topic.riskLevel)}
            </span>
            <span className="text-slate-600">·</span>
            <span
              className={cn(
                'text-[10px] font-medium',
                getStatusColor(item.topic.status)
              )}
            >
              {getStatusText(item.topic.status)}
            </span>
          </div>

          <div className="flex items-center gap-3 mt-2 text-[10px] text-slate-500">
            <span className="flex items-center gap-1">
              <Flame className="w-3 h-3 text-orange-400" />
              <span className="font-mono font-semibold text-orange-300">
                {item.topic.heat}
              </span>
            </span>
            <span className="flex items-center gap-1">
              <AlertTriangle className="w-3 h-3" />
              负面 {item.topic.negativeRatio}%
            </span>
            <span className="flex items-center gap-1">
              <User className="w-3 h-3" />
              {formatNumber(item.topic.commentCount)}评
            </span>
          </div>

          {latestHandover && (
            <div className="mt-2 pt-2 border-t border-slate-700/40">
              <p className="text-[10px] text-amber-400/80 line-clamp-1">
                <span className="text-slate-500 mr-1">交接：</span>
                {latestHandoverText}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export const TodoQueue = () => {
  const { getTodoQueue, getLatestHandover } = useTopicStore();
  const queue = getTodoQueue();
  const topTodo = queue[0];
  const restTodos = queue.slice(1, 4);

  const globalLatestHandover = queue
    .map((item) => getLatestHandover(item.topicId))
    .filter(Boolean)
    .sort((a, b) => (a!.createdAt < b!.createdAt ? 1 : -1))[0];

  if (queue.length === 0) {
    return null;
  }

  return (
    <div className="rounded-xl border border-slate-800 bg-gradient-to-br from-slate-900/80 to-slate-900/40 backdrop-blur-sm overflow-hidden">
      <div className="flex items-center justify-between p-4 border-b border-slate-800/50">
        <div className="flex items-center gap-3">
          <div className="relative">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-red-500/20 to-orange-500/20 flex items-center justify-center border border-red-500/20">
              <ListTodo className="w-4.5 h-4.5 text-red-400" />
            </div>
            <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-red-500 text-white text-[9px] font-bold flex items-center justify-center">
              {queue.length}
            </span>
          </div>
          <div>
            <h3 className="text-sm font-semibold text-slate-200">值班待办队列</h3>
            <p className="text-[10px] text-slate-500 mt-0.5">
              自动聚合高优先级、未处置、复盘反弹话题
            </p>
          </div>
        </div>
        {globalLatestHandover && (
          <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-amber-500/5 border border-amber-500/15 max-w-sm">
            <RefreshCw className="w-3.5 h-3.5 text-amber-400 flex-shrink-0" />
            <span className="text-[10px] text-amber-300/90 line-clamp-1">
              <span className="text-amber-500/60 mr-1">{globalLatestHandover.operator}：</span>
              {globalLatestHandover.content.slice(0, 60)}
              {globalLatestHandover.content.length > 60 && '...'}
            </span>
            <Clock className="w-3 h-3 text-amber-500/40 flex-shrink-0 ml-1" />
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 p-4">
        {topTodo && (
          <div className="lg:col-span-2 relative">
            <div className="absolute top-2 left-2 z-10">
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold bg-gradient-to-r from-red-600 to-orange-500 text-white shadow-lg shadow-red-500/20">
                <Zap className="w-3 h-3" />
                TOP 1 紧急
              </span>
            </div>
            <div className="h-full">
              <TodoCard item={topTodo} />
            </div>
          </div>
        )}
        {restTodos.map((item, idx) => (
          <div key={item.id} className="relative">
            <div className="absolute top-2 left-2 z-10">
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold bg-slate-700/80 text-slate-200 border border-slate-600/50">
                #{idx + 2}
              </span>
            </div>
            <TodoCard item={item} />
          </div>
        ))}
      </div>
    </div>
  );
};
