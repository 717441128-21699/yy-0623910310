import { useMemo } from 'react';
import {
  Flame,
  AlertTriangle,
  ThumbsDown,
  CheckCircle2,
  Zap,
} from 'lucide-react';
import { FilterBar } from '@/components/FilterBar';
import { StatCard } from '@/components/StatCard';
import { TopicCard } from '@/components/TopicCard';
import { useTopicStore } from '@/store/useTopicStore';
import { cn } from '@/utils/format';

export const Monitor = () => {
  const { getFilteredTopics, topics } = useTopicStore();
  const filteredTopics = getFilteredTopics();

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

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-white">监控总览</h2>
          <p className="text-sm text-slate-400 mt-1">
            实时监控玩家讨论，快速识别高风险话题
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

      <FilterBar />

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
    </div>
  );
};
