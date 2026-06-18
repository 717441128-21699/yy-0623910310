import { useMemo } from 'react';
import {
  Flame,
  AlertTriangle,
  ThumbsDown,
  CheckCircle2,
  Zap,
  Gauge,
  Layers,
  Target,
} from 'lucide-react';
import { FilterBar } from '@/components/FilterBar';
import { StatCard } from '@/components/StatCard';
import { TopicCard } from '@/components/TopicCard';
import { TodoQueue } from '@/components/TodoQueue';
import { useTopicStore } from '@/store/useTopicStore';
import { cn } from '@/utils/format';

export const Monitor = () => {
  const { getFilteredTopics, topics, getPrioritySortedTopics, filters } = useTopicStore();
  const filteredTopics = getFilteredTopics();
  const priorityTopics = getPrioritySortedTopics();
  const isPriorityView = filters.viewMode === 'priority';

  const stats = useMemo(() => {
    const totalTopics = topics.length;
    const highRiskCount = topics.filter((t) => t.riskLevel === 'high').length;
    const avgNegativeRatio = Math.round(
      topics.reduce((sum, t) => sum + t.negativeRatio, 0) / topics.length
    );
    const processedCount = topics.filter(
      (t) => t.status === 'processing' || t.status === 'resolved'
    ).length;

    return {
      totalTopics,
      highRiskCount,
      avgNegativeRatio,
      processedCount,
    };
  }, [topics]);

  const highRiskTopics = filteredTopics.filter((t) => t.riskLevel === 'high');
  const mediumRiskTopics = filteredTopics.filter((t) => t.riskLevel === 'medium');
  const lowRiskTopics = filteredTopics.filter((t) => t.riskLevel === 'low');

  const priorityTiers = useMemo(() => {
    if (!isPriorityView) return null;
    const critical = priorityTopics.filter((t) => (t.priorityScore || 0) >= 70);
    const high = priorityTopics.filter(
      (t) => (t.priorityScore || 0) >= 40 && (t.priorityScore || 0) < 70
    );
    const normal = priorityTopics.filter((t) => (t.priorityScore || 0) < 40);
    return { critical, high, normal };
  }, [isPriorityView, priorityTopics]);

  const getTierStyle = (tier: 'critical' | 'high' | 'normal') => {
    switch (tier) {
      case 'critical':
        return {
          badge: 'bg-gradient-to-r from-red-600 to-rose-500 text-white',
          dot: 'bg-red-500 animate-pulse',
          label: '紧急处置',
          desc: '高优先级，需立即响应',
          border: 'border-red-500/30',
          hint: '10分钟内介入',
        };
      case 'high':
        return {
          badge: 'bg-gradient-to-r from-orange-500 to-amber-500 text-white',
          dot: 'bg-orange-500',
          label: '优先跟进',
          desc: '较高优先级，重点关注',
          border: 'border-orange-500/30',
          hint: '30分钟内处理',
        };
      case 'normal':
        return {
          badge: 'bg-gradient-to-r from-emerald-500 to-teal-500 text-white',
          dot: 'bg-emerald-500',
          label: '常规观察',
          desc: '一般优先级，持续监控',
          border: 'border-emerald-500/30',
          hint: '按需处置',
        };
    }
  };

  const renderPrioritySection = (
    topics: typeof priorityTopics,
    tier: 'critical' | 'high' | 'normal'
  ) => {
    if (topics.length === 0) return null;
    const style = getTierStyle(tier);
    return (
      <div className={cn('space-y-3 rounded-xl p-4 border bg-slate-800/20', style.border)}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className={cn('w-2.5 h-2.5 rounded-full', style.dot)} />
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-semibold text-slate-200">{style.label}</h3>
                <span className={cn('px-2 py-0.5 rounded-full text-[10px] font-bold', style.badge)}>
                  TOP {tier === 'critical' ? 'S' : tier === 'high' ? 'A' : 'B'}
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">{style.desc}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-xs text-slate-500 flex items-center gap-1">
              <Target className="w-3.5 h-3.5" />
              {style.hint}
            </span>
            <span className="px-2.5 py-1 rounded-full text-xs bg-slate-700/50 text-slate-300 border border-slate-600/30">
              {topics.length} 条
            </span>
          </div>
        </div>
        <div className="grid grid-cols-3 gap-4">
          {topics.map((topic, index) => (
            <TopicCard
              key={topic.id}
              topic={topic}
              style={{ animationDelay: `${index * 80}ms` }}
              className="animate-slide-up"
              showPriority={true}
            />
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-3">
            <h2 className="text-xl font-bold text-white">监控总览</h2>
            {isPriorityView && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-amber-500/15 text-amber-400 border border-amber-500/25">
                <Gauge className="w-3.5 h-3.5" />
                值班优先级视图
              </span>
            )}
            {!isPriorityView && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-blue-500/15 text-blue-400 border border-blue-500/25">
                <Layers className="w-3.5 h-3.5" />
                风险分组视图
              </span>
            )}
          </div>
          <p className="text-sm text-slate-400 mt-1">
            {isPriorityView
              ? '按优先级自动排序，高风险话题优先处理'
              : '实时监控玩家讨论，快速识别高风险话题'}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button className="flex items-center gap-2 px-3 py-2 rounded-lg bg-slate-800/60 border border-slate-700/50 text-sm text-slate-300 hover:bg-slate-700/60 transition-all">
            <Zap className="w-4 h-4 text-amber-400" />
            <span>极速模式</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-4">
        <StatCard
          title="监控话题"
          value={stats.totalTopics}
          subtitle="个话题"
          icon={<Flame className="w-5 h-5" />}
          trend={{ value: 12, isUp: true }}
          color="default"
        />
        <StatCard
          title="高风险预警"
          value={stats.highRiskCount}
          subtitle="条高风险"
          icon={<AlertTriangle className="w-5 h-5" />}
          trend={{ value: 3, isUp: true }}
          color="red"
        />
        <StatCard
          title="平均负面率"
          value={`${stats.avgNegativeRatio}%`}
          subtitle="整体情绪"
          icon={<ThumbsDown className="w-5 h-5" />}
          trend={{ value: 5, isUp: false }}
          color="amber"
        />
        <StatCard
          title="已处置"
          value={stats.processedCount}
          subtitle="条话题"
          icon={<CheckCircle2 className="w-5 h-5" />}
          trend={{ value: 8, isUp: true }}
          color="emerald"
        />
      </div>

      <TodoQueue />

      <FilterBar />

      {isPriorityView && priorityTiers ? (
        <div className="space-y-5">
          {renderPrioritySection(priorityTiers.critical, 'critical')}
          {renderPrioritySection(priorityTiers.high, 'high')}
          {renderPrioritySection(priorityTiers.normal, 'normal')}

          {priorityTopics.length === 0 && (
            <div className="text-center py-16">
              <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-slate-800/50 flex items-center justify-center">
                <Gauge className="w-8 h-8 text-slate-600" />
              </div>
              <p className="text-slate-400">暂无匹配的话题</p>
              <p className="text-sm text-slate-500 mt-1">尝试调整筛选条件</p>
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-6">
          {highRiskTopics.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                <h3 className="text-sm font-semibold text-red-400">
                  高风险话题
                </h3>
                <span className="px-2 py-0.5 rounded-full text-xs bg-red-500/10 text-red-400 border border-red-500/20">
                  {highRiskTopics.length}
                </span>
              </div>
              <div className="grid grid-cols-3 gap-4">
                {highRiskTopics.map((topic, index) => (
                  <TopicCard
                    key={topic.id}
                    topic={topic}
                    style={{ animationDelay: `${index * 100}ms` }}
                    className="animate-slide-up"
                  />
                ))}
              </div>
            </div>
          )}

          {mediumRiskTopics.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-amber-500" />
                <h3 className="text-sm font-semibold text-amber-400">
                  中风险话题
                </h3>
                <span className="px-2 py-0.5 rounded-full text-xs bg-amber-500/10 text-amber-400 border border-amber-500/20">
                  {mediumRiskTopics.length}
                </span>
              </div>
              <div className="grid grid-cols-3 gap-4">
                {mediumRiskTopics.map((topic, index) => (
                  <TopicCard
                    key={topic.id}
                    topic={topic}
                    style={{ animationDelay: `${index * 80}ms` }}
                    className="animate-slide-up"
                  />
                ))}
              </div>
            </div>
          )}

          {lowRiskTopics.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                <h3 className="text-sm font-semibold text-emerald-400">
                  低风险话题
                </h3>
                <span className="px-2 py-0.5 rounded-full text-xs bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                  {lowRiskTopics.length}
                </span>
              </div>
              <div className="grid grid-cols-3 gap-4">
                {lowRiskTopics.map((topic, index) => (
                  <TopicCard
                    key={topic.id}
                    topic={topic}
                    style={{ animationDelay: `${index * 60}ms` }}
                    className="animate-slide-up"
                  />
                ))}
              </div>
            </div>
          )}

          {filteredTopics.length === 0 && (
            <div className="text-center py-16">
              <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-slate-800/50 flex items-center justify-center">
                <Flame className="w-8 h-8 text-slate-600" />
              </div>
              <p className="text-slate-400">暂无匹配的话题</p>
              <p className="text-sm text-slate-500 mt-1">尝试调整筛选条件</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
