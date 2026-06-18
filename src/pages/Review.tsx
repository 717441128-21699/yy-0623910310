import { useState } from 'react';
import {
  Calendar,
  TrendingDown,
  TrendingUp,
  Minus,
  AlertCircle,
  Flame,
  MessageSquare,
  CheckCircle,
  XCircle,
  ChevronRight,
  Clock,
  FileBarChart,
  RefreshCw,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { reviewTopics } from '@/data/mockData';
import { TrendChart } from '@/components/TrendChart';
import {
  getRiskLevelText,
  getRiskLevelColor,
  getStatusText,
  getStatusColor,
  getTagColor,
  formatNumber,
  cn,
} from '@/utils/format';

type DateRange = 'today' | 'yesterday' | '7days' | '30days';
type CoolingStatus = 'all' | 'cooling' | 'rising' | 'stable';

interface ReviewTopic {
  id: string;
  title: string;
  game: string;
  tags: string[];
  heat: number;
  negativeRatio: number;
  commentCount: number;
  riskLevel: 'high' | 'medium' | 'low';
  status: 'pending' | 'processing' | 'resolved' | 'closed';
  firstPostAt: string;
  lastActiveAt: string;
  coolingTrend: 'cooling' | 'rising' | 'stable';
  secondaryFermentation: boolean;
  trend: { time: string; count: number; positive: number; neutral: number; negative: number }[];
  actionHistory: { id: string; action: string; note: string; operator: string; createdAt: string; status: string }[];
}

export const Review = () => {
  const navigate = useNavigate();
  const [dateRange, setDateRange] = useState<DateRange>('yesterday');
  const [coolingFilter, setCoolingFilter] = useState<CoolingStatus>('all');
  const [selectedTopic, setSelectedTopic] = useState<ReviewTopic | null>(null);
  const [showDrawer, setShowDrawer] = useState(false);

  const dateOptions = [
    { value: 'today', label: '今日' },
    { value: 'yesterday', label: '昨日' },
    { value: '7days', label: '近7天' },
    { value: '30days', label: '近30天' },
  ];

  const coolingOptions = [
    { value: 'all', label: '全部状态' },
    { value: 'cooling', label: '已降温' },
    { value: 'rising', label: '热度上升' },
    { value: 'stable', label: '热度平稳' },
  ];

  const getCoolingLabel = (trend: string) => {
    switch (trend) {
      case 'cooling':
        return '已降温';
      case 'rising':
        return '热度上升';
      case 'stable':
        return '热度平稳';
      default:
        return '未知';
    }
  };

  const getCoolingIcon = (trend: string) => {
    switch (trend) {
      case 'cooling':
        return TrendingDown;
      case 'rising':
        return TrendingUp;
      default:
        return Minus;
    }
  };

  const getCoolingColor = (trend: string) => {
    switch (trend) {
      case 'cooling':
        return 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20';
      case 'rising':
        return 'text-red-400 bg-red-500/10 border-red-500/20';
      default:
        return 'text-slate-400 bg-slate-500/10 border-slate-500/20';
    }
  };

  const filteredTopics = (reviewTopics as ReviewTopic[]).filter((topic) => {
    if (coolingFilter !== 'all' && topic.coolingTrend !== coolingFilter) return false;
    return true;
  });

  const stats = {
    total: reviewTopics.length,
    cooling: reviewTopics.filter((t: any) => t.coolingTrend === 'cooling').length,
    rising: reviewTopics.filter((t: any) => t.coolingTrend === 'rising').length,
    secondary: reviewTopics.filter((t: any) => t.secondaryFermentation).length,
  };

  const handleViewDetail = (topic: ReviewTopic) => {
    setSelectedTopic(topic);
    setShowDrawer(true);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-white">复盘记录</h2>
          <p className="text-sm text-slate-400 mt-1">
            查看历史话题处置效果，分析降温趋势与二次发酵
          </p>
        </div>
        <button className="flex items-center gap-2 px-3 py-2 rounded-lg bg-slate-800/60 border border-slate-700/50 text-sm text-slate-300 hover:bg-slate-700/60 transition-all">
          <FileBarChart className="w-4 h-4" />
          <span>导出报告</span>
        </button>
      </div>

      <div className="grid grid-cols-4 gap-4">
        <div className="rounded-xl border border-slate-700/50 bg-slate-800/40 backdrop-blur-sm p-5">
          <div className="flex items-center gap-2 text-slate-400 text-sm mb-2">
            <Calendar className="w-4 h-4" />
            <span>历史话题</span>
          </div>
          <p className="text-3xl font-bold font-mono text-slate-200">{stats.total}</p>
          <p className="text-xs text-slate-500 mt-1">个话题</p>
        </div>
        <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/5 backdrop-blur-sm p-5">
          <div className="flex items-center gap-2 text-emerald-400 text-sm mb-2">
            <TrendingDown className="w-4 h-4" />
            <span>已降温</span>
          </div>
          <p className="text-3xl font-bold font-mono text-emerald-400">{stats.cooling}</p>
          <p className="text-xs text-emerald-500/70 mt-1">处置有效</p>
        </div>
        <div className="rounded-xl border border-red-500/20 bg-red-500/5 backdrop-blur-sm p-5">
          <div className="flex items-center gap-2 text-red-400 text-sm mb-2">
            <TrendingUp className="w-4 h-4" />
            <span>热度上升</span>
          </div>
          <p className="text-3xl font-bold font-mono text-red-400">{stats.rising}</p>
          <p className="text-xs text-red-500/70 mt-1">需关注</p>
        </div>
        <div className="rounded-xl border border-amber-500/20 bg-amber-500/5 backdrop-blur-sm p-5">
          <div className="flex items-center gap-2 text-amber-400 text-sm mb-2">
            <AlertCircle className="w-4 h-4" />
            <span>二次发酵</span>
          </div>
          <p className="text-3xl font-bold font-mono text-amber-400">{stats.secondary}</p>
          <p className="text-xs text-amber-500/70 mt-1">需重新处置</p>
        </div>
      </div>

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          {dateOptions.map((option) => (
            <button
              key={option.value}
              onClick={() => setDateRange(option.value as DateRange)}
              className={cn(
                'px-4 py-2 rounded-lg text-sm font-medium transition-all',
                dateRange === option.value
                  ? 'bg-blue-500/15 text-blue-400 border border-blue-500/30'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50 border border-transparent'
              )}
            >
              {option.label}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2">
          {coolingOptions.map((option) => (
            <button
              key={option.value}
              onClick={() => setCoolingFilter(option.value as CoolingStatus)}
              className={cn(
                'px-3 py-1.5 rounded-md text-xs font-medium transition-all',
                coolingFilter === option.value
                  ? 'bg-slate-700/70 text-slate-200'
                  : 'text-slate-500 hover:text-slate-300'
              )}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-xl border border-slate-800 bg-slate-900/50 backdrop-blur-sm overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-slate-800">
              <th className="text-left text-xs font-medium text-slate-500 px-5 py-3">
                话题
              </th>
              <th className="text-left text-xs font-medium text-slate-500 px-5 py-3">
                标签
              </th>
              <th className="text-left text-xs font-medium text-slate-500 px-5 py-3">
                风险等级
              </th>
              <th className="text-left text-xs font-medium text-slate-500 px-5 py-3">
                热度
              </th>
              <th className="text-left text-xs font-medium text-slate-500 px-5 py-3">
                评论量
              </th>
              <th className="text-left text-xs font-medium text-slate-500 px-5 py-3">
                降温状态
              </th>
              <th className="text-left text-xs font-medium text-slate-500 px-5 py-3">
                处置状态
              </th>
              <th className="text-left text-xs font-medium text-slate-500 px-5 py-3">
                最后活跃
              </th>
              <th className="text-right text-xs font-medium text-slate-500 px-5 py-3">
                操作
              </th>
            </tr>
          </thead>
          <tbody>
            {filteredTopics.map((topic) => {
              const CoolingIcon = getCoolingIcon(topic.coolingTrend);
              return (
                <tr
                  key={topic.id}
                  className="border-b border-slate-800/50 hover:bg-slate-800/30 transition-colors cursor-pointer"
                  onClick={() => handleViewDetail(topic)}
                >
                  <td className="px-5 py-4">
                    <div className="max-w-md">
                      <p className="text-sm font-medium text-slate-200 line-clamp-1">
                        {topic.title}
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5">{topic.game}</p>
                    </div>
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex flex-wrap gap-1">
                      {topic.tags.slice(0, 2).map((tag) => (
                        <span
                          key={tag}
                          className={cn(
                            'px-2 py-0.5 rounded text-[10px] border',
                            getTagColor(tag)
                          )}
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="px-5 py-4">
                    <span className={cn('text-sm font-medium', getRiskLevelColor(topic.riskLevel))}>
                      {getRiskLevelText(topic.riskLevel)}
                    </span>
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-2">
                      <Flame className="w-4 h-4 text-orange-400" />
                      <span className="font-mono text-sm text-slate-200">
                        {topic.heat}
                      </span>
                    </div>
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-2">
                      <MessageSquare className="w-4 h-4 text-slate-500" />
                      <span className="font-mono text-sm text-slate-300">
                        {formatNumber(topic.commentCount)}
                      </span>
                    </div>
                  </td>
                  <td className="px-5 py-4">
                    <span
                      className={cn(
                        'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border',
                        getCoolingColor(topic.coolingTrend)
                      )}
                    >
                      <CoolingIcon className="w-3.5 h-3.5" />
                      {getCoolingLabel(topic.coolingTrend)}
                    </span>
                    {topic.secondaryFermentation && (
                      <span className="ml-2 inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium bg-amber-500/10 text-amber-400 border border-amber-500/20">
                        <RefreshCw className="w-3 h-3" />
                        二次发酵
                      </span>
                    )}
                  </td>
                  <td className="px-5 py-4">
                    <span className={cn('text-sm', getStatusColor(topic.status))}>
                      {getStatusText(topic.status)}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-sm text-slate-500">
                    <div className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" />
                      {topic.lastActiveAt.slice(5, 16)}
                    </div>
                  </td>
                  <td className="px-5 py-4 text-right">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        navigate(`/topic/${topic.id}`);
                      }}
                      className="inline-flex items-center gap-1 text-sm text-blue-400 hover:text-blue-300 transition-colors"
                    >
                      详情
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>

        {filteredTopics.length === 0 && (
          <div className="text-center py-16">
            <FileBarChart className="w-12 h-12 mx-auto text-slate-600 mb-3" />
            <p className="text-slate-400">暂无复盘数据</p>
          </div>
        )}
      </div>

      {showDrawer && selectedTopic && (
        <>
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40"
            onClick={() => setShowDrawer(false)}
          />
          <div className="fixed top-0 right-0 bottom-0 w-[500px] bg-slate-900 border-l border-slate-800 z-50 overflow-y-auto animate-slide-in-right">
            <div className="sticky top-0 bg-slate-900/95 backdrop-blur-sm border-b border-slate-800 p-5 z-10">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-white">话题复盘详情</h3>
                <button
                  onClick={() => setShowDrawer(false)}
                  className="text-slate-400 hover:text-slate-200"
                >
                  <XCircle className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="p-5 space-y-6">
              <div>
                <h4 className="text-base font-medium text-slate-100 mb-2">
                  {selectedTopic.title}
                </h4>
                <div className="flex flex-wrap gap-2">
                  {selectedTopic.tags.map((tag) => (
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
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 rounded-lg bg-slate-800/50 text-center">
                  <p className="text-2xl font-bold font-mono text-orange-400">
                    {selectedTopic.heat}
                  </p>
                  <p className="text-xs text-slate-500 mt-1">热度指数</p>
                </div>
                <div className="p-3 rounded-lg bg-slate-800/50 text-center">
                  <p className="text-2xl font-bold font-mono text-red-400">
                    {selectedTopic.negativeRatio}%
                  </p>
                  <p className="text-xs text-slate-500 mt-1">负面占比</p>
                </div>
              </div>

              <div>
                <h4 className="text-sm font-medium text-slate-200 mb-3">热度趋势</h4>
                <div className="rounded-lg bg-slate-800/30 p-3">
                  <TrendChart
                    data={selectedTopic.trend as any}
                    height={160}
                    showLegend={false}
                  />
                </div>
              </div>

              <div>
                <h4 className="text-sm font-medium text-slate-200 mb-3">降温评估</h4>
                <div className="rounded-lg bg-slate-800/30 p-4">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-sm text-slate-400">整体趋势</span>
                    <span
                      className={cn(
                        'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border',
                        getCoolingColor(selectedTopic.coolingTrend)
                      )}
                    >
                      {(() => {
                        const Icon = getCoolingIcon(selectedTopic.coolingTrend);
                        return <Icon className="w-3.5 h-3.5" />;
                      })()}
                      {getCoolingLabel(selectedTopic.coolingTrend)}
                    </span>
                  </div>
                  {selectedTopic.secondaryFermentation ? (
                    <div className="flex items-start gap-2 p-3 rounded-lg bg-amber-500/10 border border-amber-500/20">
                      <AlertCircle className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
                      <div>
                        <p className="text-sm font-medium text-amber-400">
                          检测到二次发酵
                        </p>
                        <p className="text-xs text-amber-500/70 mt-0.5">
                          该话题在降温后热度再次上升，建议重新评估处置策略
                        </p>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-start gap-2 p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/20">
                      <CheckCircle className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                      <div>
                        <p className="text-sm font-medium text-emerald-400">
                          处置效果良好
                        </p>
                        <p className="text-xs text-emerald-500/70 mt-0.5">
                          话题热度持续下降，未出现反弹
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <div>
                <h4 className="text-sm font-medium text-slate-200 mb-3">处置时间线</h4>
                <div className="space-y-3">
                  {selectedTopic.actionHistory.length > 0 ? (
                    selectedTopic.actionHistory.map((record, index) => (
                      <div
                        key={record.id}
                        className="relative pl-6 pb-3 border-l border-slate-700/50 last:border-0 last:pb-0"
                      >
                        <div className="absolute -left-[7px] top-0 w-3.5 h-3.5 rounded-full bg-slate-800 border-2 border-blue-500/50" />
                        <div className="space-y-1">
                          <p className="text-sm font-medium text-slate-200">
                            {record.action}
                          </p>
                          {record.note && (
                            <p className="text-xs text-slate-400">{record.note}</p>
                          )}
                          <p className="text-[10px] text-slate-500">
                            {record.operator} · {record.createdAt}
                          </p>
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="text-sm text-slate-500 text-center py-4">
                      暂无处置记录
                    </p>
                  )}
                </div>
              </div>

              <button
                onClick={() => navigate(`/topic/${selectedTopic.id}`)}
                className="w-full py-2.5 rounded-lg bg-blue-500 hover:bg-blue-400 text-white text-sm font-medium transition-colors"
              >
                查看完整详情
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
};
