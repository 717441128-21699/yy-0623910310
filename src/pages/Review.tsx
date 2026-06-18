import { useState, useEffect, useMemo, useCallback } from 'react';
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
  ArrowLeftRight,
  PenLine,
  Save,
  ListChecks,
  History,
  User,
  Sparkles,
  AlertTriangle,
  Layers,
  BarChart3,
  LineChart,
  Target,
  Zap,
  FileText,
  ClipboardCheck,
  Activity,
  Filter,
  X,
  ArrowRight,
  Thermometer,
  GitCompareArrows,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useTopicStore } from '@/store/useTopicStore';
import { TrendChart } from '@/components/TrendChart';
import type { ReviewEntry, CoolingTrend, DailyTrackingData, Topic } from '@/types';
import {
  getRiskLevelText,
  getRiskLevelColor,
  getStatusText,
  getStatusColor,
  getTagColor,
  formatNumber,
  cn,
} from '@/utils/format';

type ReviewViewMode = 'workbench' | 'tracking';
type ReviewQuickFilter = 'all' | 'secondary' | 'rising' | 'cooling' | 'stable';

const STORAGE_KEY_REVIEW_FILTER = 'opinion_review_quick_filter';
const STORAGE_KEY_TRACKING_SELECTED = 'opinion_review_tracking_selected';

const getTrendPattern = (entry: ReviewEntry): {
  pattern: 'continuous_cooling' | 'rebound_after_stable' | 'continuous_rising' | 'fluctuating' | 'unknown';
  label: string;
  color: string;
  icon: any;
} => {
  if (!entry.dailyTracking || entry.dailyTracking.length < 2) {
    return { pattern: 'unknown', label: '数据不足', color: 'text-slate-400', icon: Minus };
  }
  const tracking = entry.dailyTracking;
  const trends = tracking.map((t) => t.trend);

  if (trends.every((t) => t === 'cooling')) {
    return {
      pattern: 'continuous_cooling',
      label: '连续降温',
      color: 'text-emerald-400',
      icon: TrendingDown,
    };
  }
  if (trends.every((t) => t === 'rising')) {
    return {
      pattern: 'continuous_rising',
      label: '持续升温',
      color: 'text-red-400',
      icon: Flame,
    };
  }
  const stableIdx = trends.findIndex((t) => t === 'stable');
  const hasRisingAfter = trends.slice(stableIdx).some((t) => t === 'rising');
  if (stableIdx >= 0 && hasRisingAfter && stableIdx < trends.length - 1) {
    return {
      pattern: 'rebound_after_stable',
      label: '平稳后反弹',
      color: 'text-orange-400',
      icon: AlertTriangle,
    };
  }
  if (tracking.some((t) => t.trend === 'rising') && entry.secondaryFermentation) {
    return {
      pattern: 'rebound_after_stable',
      label: '二次发酵',
      color: 'text-amber-400',
      icon: AlertCircle,
    };
  }
  return {
    pattern: 'fluctuating',
    label: '波动中',
    color: 'text-cyan-400',
    icon: Activity,
  };
};

export const Review = () => {
  const navigate = useNavigate();
  const {
    syncReviewsFromTopics,
    getUnreviewedEntries,
    getReviewedEntries,
    markReviewConclusion,
    getActionLabel,
    getLatestHandover,
    syncReviewFromTopic,
    getTopicById,
  } = useTopicStore();

  const [viewMode, setViewMode] = useState<ReviewViewMode>('workbench');
  const [selectedReview, setSelectedReview] = useState<ReviewEntry | null>(null);
  const [coolingTrend, setCoolingTrend] = useState<CoolingTrend>('stable');
  const [secondaryFermentation, setSecondaryFermentation] = useState(false);
  const [conclusion, setConclusion] = useState('');
  const [expandedReviewed, setExpandedReviewed] = useState<string | null>(null);
  const [trackingSelectedTopicId, setTrackingSelectedTopicId] = useState<string | null>(null);
  const [quickFilter, setQuickFilter] = useState<ReviewQuickFilter>('all');

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_REVIEW_FILTER);
      if (saved) setQuickFilter(saved as ReviewQuickFilter);
      const savedTopic = localStorage.getItem(STORAGE_KEY_TRACKING_SELECTED);
      if (savedTopic) setTrackingSelectedTopicId(savedTopic);
    } catch (e) {}
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_REVIEW_FILTER, quickFilter);
    } catch (e) {}
  }, [quickFilter]);

  useEffect(() => {
    try {
      if (trackingSelectedTopicId) {
        localStorage.setItem(STORAGE_KEY_TRACKING_SELECTED, trackingSelectedTopicId);
      }
    } catch (e) {}
  }, [trackingSelectedTopicId]);

  useEffect(() => {
    syncReviewsFromTopics();
  }, [syncReviewsFromTopics]);

  const unreviewedEntries = getUnreviewedEntries();
  const reviewedEntries = getReviewedEntries();
  const allEntries = [...unreviewedEntries, ...reviewedEntries];

  const filteredReviewedEntries = useMemo(() => {
    if (quickFilter === 'all') return reviewedEntries;
    if (quickFilter === 'secondary') {
      return reviewedEntries.filter((r) => r.secondaryFermentation);
    }
    if (quickFilter === 'rising') {
      return reviewedEntries.filter((r) => {
        const pattern = getTrendPattern(r);
        return pattern.pattern === 'continuous_rising' || r.coolingTrend === 'rising';
      });
    }
    if (quickFilter === 'cooling') {
      return reviewedEntries.filter((r) => r.coolingTrend === 'cooling');
    }
    if (quickFilter === 'stable') {
      return reviewedEntries.filter((r) => r.coolingTrend === 'stable');
    }
    return reviewedEntries;
  }, [reviewedEntries, quickFilter]);

  const quickFilterOptions: { value: ReviewQuickFilter; label: string; icon: any; color: string; count?: number }[] = [
    { value: 'all', label: '全部', icon: Layers, color: 'text-slate-300' },
    { value: 'secondary', label: '二次发酵', icon: AlertCircle, color: 'text-amber-400', count: reviewedEntries.filter((r) => r.secondaryFermentation).length },
    { value: 'rising', label: '连续升温', icon: Flame, color: 'text-red-400', count: reviewedEntries.filter((r) => getTrendPattern(r).pattern === 'continuous_rising' || r.coolingTrend === 'rising').length },
    { value: 'cooling', label: '已降温', icon: TrendingDown, color: 'text-emerald-400', count: reviewedEntries.filter((r) => r.coolingTrend === 'cooling').length },
    { value: 'stable', label: '平稳', icon: Minus, color: 'text-slate-400', count: reviewedEntries.filter((r) => r.coolingTrend === 'stable').length },
  ];

  useEffect(() => {
    if (!selectedReview && unreviewedEntries.length > 0) {
      selectReview(unreviewedEntries[0]);
    }
  }, [unreviewedEntries]);

  useEffect(() => {
    if (!trackingSelectedTopicId && reviewedEntries.length > 0) {
      setTrackingSelectedTopicId(reviewedEntries[0].topicId);
    }
    if (trackingSelectedTopicId && !reviewedEntries.find((r) => r.topicId === trackingSelectedTopicId)) {
      setTrackingSelectedTopicId(reviewedEntries[0]?.topicId || null);
    }
    if (trackingSelectedTopicId && !filteredReviewedEntries.find((r) => r.topicId === trackingSelectedTopicId) && filteredReviewedEntries.length > 0) {
      setTrackingSelectedTopicId(filteredReviewedEntries[0].topicId);
    }
  }, [reviewedEntries, filteredReviewedEntries]);

  const selectReview = (review: ReviewEntry) => {
    setSelectedReview(review);
    setCoolingTrend(review.coolingTrend);
    setSecondaryFermentation(review.secondaryFermentation);
    setConclusion(review.conclusion || '');
  };

  const handleSync = (topicId: string) => {
    syncReviewFromTopic(topicId);
    if (selectedReview?.topicId === topicId) {
      const updated = allEntries.find((r) => r.topicId === topicId);
      if (updated) {
        selectReview({ ...updated });
      }
    }
  };

  const stats = {
    total: reviewedEntries.length + unreviewedEntries.length,
    unreviewed: unreviewedEntries.length,
    cooling: reviewedEntries.filter((r) => r.coolingTrend === 'cooling').length,
    rising: reviewedEntries.filter((r) => r.coolingTrend === 'rising').length,
    secondary: reviewedEntries.filter((r) => r.secondaryFermentation).length,
  };

  const getCoolingLabel = (trend: CoolingTrend) => {
    switch (trend) {
      case 'cooling':
        return '已降温';
      case 'rising':
        return '热度上升';
      default:
        return '热度平稳';
    }
  };

  const getCoolingIcon = (trend: CoolingTrend) => {
    switch (trend) {
      case 'cooling':
        return TrendingDown;
      case 'rising':
        return TrendingUp;
      default:
        return Minus;
    }
  };

  const getCoolingColor = (trend: CoolingTrend) => {
    switch (trend) {
      case 'cooling':
        return 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20';
      case 'rising':
        return 'text-red-400 bg-red-500/10 border-red-500/20';
      default:
        return 'text-slate-400 bg-slate-500/10 border-slate-500/20';
    }
  };

  const getChangeBadge = (pct: number) => {
    if (pct < -20) {
      return {
        text: `${pct}%`,
        class: 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/25',
        icon: TrendingDown,
      };
    }
    if (pct > 20) {
      return {
        text: `+${pct}%`,
        class: 'bg-red-500/15 text-red-400 border border-red-500/25',
        icon: TrendingUp,
      };
    }
    return {
      text: `${pct > 0 ? '+' : ''}${pct}%`,
      class: 'bg-slate-500/15 text-slate-400 border border-slate-500/25',
      icon: Minus,
    };
  };

  const handleSubmitConclusion = () => {
    if (!selectedReview) return;
    if (!conclusion.trim()) {
      alert('请填写复盘结论');
      return;
    }
    markReviewConclusion(
      selectedReview.id,
      coolingTrend,
      secondaryFermentation,
      conclusion.trim(),
      '张运营'
    );
    setSelectedReview(null);
    setConclusion('');
  };

  const trendOptions: { value: CoolingTrend; label: string; desc: string }[] = [
    {
      value: 'cooling',
      label: '已降温',
      desc: '话题热度下降，处置措施有效',
    },
    {
      value: 'stable',
      label: '热度平稳',
      desc: '话题热度稳定，暂无爆发迹象',
    },
    {
      value: 'rising',
      label: '热度上升',
      desc: '话题热度持续升高，需持续关注',
    },
  ];

  const getTrendStyle = (trend: string) => {
    switch (trend) {
      case 'cooling':
        return { color: 'text-emerald-400', bg: 'bg-emerald-500', text: '降温' };
      case 'rising':
        return { color: 'text-red-400', bg: 'bg-red-500', text: '上升' };
      default:
        return { color: 'text-slate-400', bg: 'bg-slate-500', text: '平稳' };
    }
  };

  const selectedTrackingEntry = trackingSelectedTopicId
    ? allEntries.find((r) => r.topicId === trackingSelectedTopicId)
    : null;
  const topicForTracking = trackingSelectedTopicId
    ? getTopicById(trackingSelectedTopicId)
    : null;

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-3">
            <h2 className="text-xl font-bold text-white">复盘工作台</h2>
            <div className="flex items-center gap-1 bg-slate-800/40 rounded-lg p-0.5 border border-slate-700/50">
              <button
                onClick={() => setViewMode('workbench')}
                className={cn(
                  'flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-all',
                  viewMode === 'workbench'
                    ? 'bg-purple-500/20 text-purple-400 border border-purple-500/30'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-700/50'
                )}
              >
                <ListChecks className="w-3.5 h-3.5" />
                复盘工作台
              </button>
              <button
                onClick={() => setViewMode('tracking')}
                className={cn(
                  'flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-all',
                  viewMode === 'tracking'
                    ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-700/50'
                )}
              >
                <LineChart className="w-3.5 h-3.5" />
                多日跟踪
              </button>
            </div>
            {stats.unreviewed > 0 && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-red-500/15 text-red-400 border border-red-500/25">
                <ListChecks className="w-3.5 h-3.5" />
                {stats.unreviewed} 条待复盘
              </span>
            )}
          </div>
          <p className="text-sm text-slate-400 mt-1">
            {viewMode === 'workbench'
              ? '评估昨日处置效果，标记降温趋势，沉淀复盘经验'
              : '按话题跟踪多日热度变化，判断是否真正降温'}
          </p>
        </div>
        <button
          onClick={() => syncReviewsFromTopics()}
          className="flex items-center gap-2 px-3 py-2 rounded-lg bg-slate-800/60 border border-slate-700/50 text-sm text-slate-300 hover:bg-slate-700/60 transition-all"
        >
          <RefreshCw className="w-4 h-4" />
          <span>同步复盘条目</span>
        </button>
      </div>

      <div className="grid grid-cols-5 gap-4">
        <div className="rounded-xl border border-slate-700/50 bg-slate-800/40 backdrop-blur-sm p-5">
          <div className="flex items-center gap-2 text-slate-400 text-sm mb-2">
            <Calendar className="w-4 h-4" />
            <span>复盘总数</span>
          </div>
          <p className="text-3xl font-bold font-mono text-slate-200">{stats.total}</p>
          <p className="text-xs text-slate-500 mt-1">条话题</p>
        </div>
        <div className="rounded-xl border border-blue-500/20 bg-blue-500/5 backdrop-blur-sm p-5">
          <div className="flex items-center gap-2 text-blue-400 text-sm mb-2">
            <Clock className="w-4 h-4" />
            <span>待复盘</span>
          </div>
          <p className="text-3xl font-bold font-mono text-blue-400">{stats.unreviewed}</p>
          <p className="text-xs text-blue-500/70 mt-1">待处理</p>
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

      <div className="rounded-xl border border-slate-700/50 bg-slate-800/30 backdrop-blur-sm p-4">
        <div className="flex items-center gap-2 mb-3">
          <Filter className="w-4 h-4 text-slate-400" />
          <span className="text-sm font-medium text-slate-300">快速筛选</span>
          {quickFilter !== 'all' && (
            <button
              onClick={() => setQuickFilter('all')}
              className="ml-auto inline-flex items-center gap-1 px-2 py-1 rounded text-[10px] text-slate-400 hover:text-slate-200 hover:bg-slate-700/50 transition-colors"
            >
              <X className="w-3 h-3" />
              清除筛选
            </button>
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          {quickFilterOptions.map((opt) => {
            const Icon = opt.icon;
            const active = quickFilter === opt.value;
            return (
              <button
                key={opt.value}
                onClick={() => setQuickFilter(opt.value)}
                className={cn(
                  'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all border',
                  active
                    ? 'bg-slate-700/60 border-slate-500/50 text-white shadow-sm'
                    : 'bg-slate-800/40 border-slate-700/30 text-slate-400 hover:text-slate-200 hover:bg-slate-700/40'
                )}
              >
                <Icon className={cn('w-3.5 h-3.5', opt.color)} />
                <span>{opt.label}</span>
                {opt.count !== undefined && (
                  <span
                    className={cn(
                      'px-1.5 py-0.5 rounded text-[10px] font-mono',
                      active ? 'bg-slate-600/60 text-white' : 'bg-slate-700/50 text-slate-400'
                    )}
                  >
                    {opt.count}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {viewMode === 'tracking' && (
        <TrendComparisonPanel
          entries={quickFilter === 'all' ? reviewedEntries : filteredReviewedEntries}
          onSelectTopic={setTrackingSelectedTopicId}
          selectedTopicId={trackingSelectedTopicId}
          navigate={navigate}
        />
      )}

      {viewMode === 'tracking' ? (
        <MultiDayTrackingView
          entries={quickFilter === 'all' ? allEntries : [...unreviewedEntries, ...filteredReviewedEntries]}
          selectedTopicId={trackingSelectedTopicId}
          onSelectTopic={setTrackingSelectedTopicId}
          selectedEntry={selectedTrackingEntry}
          topic={topicForTracking}
          getCoolingLabel={getCoolingLabel}
          getCoolingColor={getCoolingColor}
          getTrendStyle={getTrendStyle}
          getActionLabel={getActionLabel}
          getLatestHandover={getLatestHandover}
          onSync={handleSync}
          navigate={navigate}
          quickFilter={quickFilter}
        />
      ) : (
        <div className="grid grid-cols-12 gap-6">
          <div className="col-span-4 space-y-4">
            <div className="rounded-xl border border-slate-800 bg-slate-900/50 backdrop-blur-sm p-4">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <ListChecks className="w-4 h-4 text-blue-400" />
                  <h3 className="text-sm font-semibold text-slate-200">待复盘列表</h3>
                </div>
                <span className="text-xs text-slate-500">{unreviewedEntries.length} 条</span>
              </div>

              {unreviewedEntries.length === 0 ? (
                <div className="text-center py-10">
                  <CheckCircle className="w-10 h-10 mx-auto text-emerald-500/30 mb-2" />
                  <p className="text-sm text-slate-500">暂无需复盘的条目</p>
                  <p className="text-xs text-slate-600 mt-1">处置新话题后自动生成</p>
                </div>
              ) : (
                <div className="space-y-2 max-h-[520px] overflow-y-auto pr-1">
                  {unreviewedEntries.map((review) => {
                    const topic = review.topicSnapshot;
                    const changeBadge = getChangeBadge(review.heatChangePercent);
                    const ChangeIcon = changeBadge.icon;
                    const isSelected = selectedReview?.id === review.id;
                    const latestHo = getLatestHandover(review.topicId);
                    return (
                      <div
                        key={review.id}
                        onClick={() => selectReview(review)}
                        className={cn(
                          'p-3 rounded-lg border cursor-pointer transition-all space-y-2',
                          isSelected
                            ? 'bg-blue-500/10 border-blue-500/30 ring-1 ring-blue-500/20'
                            : 'bg-slate-800/30 border-slate-700/50 hover:border-slate-600/60 hover:bg-slate-800/50'
                        )}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <p className="text-sm font-medium text-slate-200 line-clamp-2 flex-1">
                            {topic.title}
                          </p>
                          <span
                            className={cn(
                              'inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[10px] font-mono flex-shrink-0',
                              changeBadge.class
                            )}
                          >
                            <ChangeIcon className="w-3 h-3" />
                            {changeBadge.text}
                          </span>
                        </div>

                        <div className="flex items-center gap-2 flex-wrap">
                          {topic.tags.slice(0, 2).map((tag) => (
                            <span
                              key={tag}
                              className={cn(
                                'px-1.5 py-0.5 rounded text-[10px] border',
                                getTagColor(tag)
                              )}
                            >
                              {tag}
                            </span>
                          ))}
                          <span
                            className={cn(
                              'text-[10px] font-medium',
                              getRiskLevelColor(topic.riskLevel)
                            )}
                          >
                            {getRiskLevelText(topic.riskLevel)}
                          </span>
                        </div>

                        <div className="flex items-center justify-between pt-1.5 border-t border-slate-700/30">
                          <div className="flex items-center gap-3 text-[10px] text-slate-500">
                            <span className="flex items-center gap-1">
                              <Flame className="w-3 h-3 text-orange-400" />
                              {review.originalHeat} → {review.currentHeat}
                            </span>
                            <span className="flex items-center gap-1">
                              <MessageSquare className="w-3 h-3" />
                              {formatNumber(topic.commentCount)}
                            </span>
                          </div>
                          {topic.actionHistory.length > 0 && (
                            <span className="text-[10px] text-slate-500 flex items-center gap-1">
                              <History className="w-3 h-3" />
                              {getActionLabel(
                                topic.actionHistory[topic.actionHistory.length - 1].action
                              )}
                            </span>
                          )}
                        </div>

                        {latestHo && (
                          <div className="pt-1.5 border-t border-slate-700/30">
                            <p className="text-[10px] text-amber-400/80 line-clamp-1">
                              <RefreshCw className="w-3 h-3 inline mr-1" />
                              <span className="text-slate-500">{latestHo.operator}：</span>
                              {latestHo.content.slice(0, 40)}
                              {latestHo.content.length > 40 && '...'}
                            </p>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          <div className="col-span-8">
            {!selectedReview ? (
              <div className="rounded-xl border border-slate-800 bg-slate-900/50 backdrop-blur-sm p-10 flex flex-col items-center justify-center min-h-[520px]">
                <FileBarChart className="w-14 h-14 text-slate-600 mb-4" />
                <p className="text-base font-medium text-slate-400 mb-1">
                  选择左侧待复盘条目
                </p>
                <p className="text-sm text-slate-500">填写降温趋势与复盘结论，完成次日复盘</p>
              </div>
            ) : (
              <ReviewWorkbenchContent
                selectedReview={selectedReview}
                coolingTrend={coolingTrend}
                setCoolingTrend={setCoolingTrend}
                secondaryFermentation={secondaryFermentation}
                setSecondaryFermentation={setSecondaryFermentation}
                conclusion={conclusion}
                setConclusion={setConclusion}
                onSubmit={handleSubmitConclusion}
                onCancel={() => {
                  setSelectedReview(null);
                  setConclusion('');
                }}
                trendOptions={trendOptions}
                getCoolingIcon={getCoolingIcon}
                getCoolingLabel={getCoolingLabel}
                getChangeBadge={getChangeBadge}
                getActionLabel={getActionLabel}
                getLatestHandover={getLatestHandover}
                navigate={navigate}
                onSync={handleSync}
              />
            )}
          </div>
        </div>
      )}

      <div className="rounded-xl border border-slate-800 bg-slate-900/50 backdrop-blur-sm p-5">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <History className="w-4 h-4 text-emerald-400" />
            <h3 className="text-sm font-semibold text-slate-200">已完成复盘</h3>
            <span className="px-2 py-0.5 rounded-full text-xs bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              {reviewedEntries.length} 条
            </span>
          </div>
        </div>

        {reviewedEntries.length === 0 ? (
          <div className="text-center py-8">
            <CheckCircle className="w-10 h-10 mx-auto text-slate-600 mb-2" />
            <p className="text-sm text-slate-500">暂无已完成复盘</p>
          </div>
        ) : (
          <div className="space-y-2">
            {reviewedEntries.map((review) => {
              const topic = review.topicSnapshot;
              const TrendIcon = getCoolingIcon(review.coolingTrend);
              const isExpanded = expandedReviewed === review.id;
              const latestHo = getLatestHandover(review.topicId);
              return (
                <div
                  key={review.id}
                  className="rounded-lg border border-slate-700/50 bg-slate-800/20 overflow-hidden"
                >
                  <div
                    onClick={() => setExpandedReviewed(isExpanded ? null : review.id)}
                    className="flex items-center gap-4 p-3.5 cursor-pointer hover:bg-slate-800/40 transition-colors"
                  >
                    <ChevronRight
                      className={cn(
                        'w-4 h-4 text-slate-500 transition-transform flex-shrink-0',
                        isExpanded && 'rotate-90'
                      )}
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-slate-200 line-clamp-1">
                        {topic.title}
                      </p>
                    </div>
                    <div className="flex items-center gap-2.5 flex-shrink-0">
                      {review.lastActionSyncedAt && (
                        <span className="text-[10px] text-slate-500 flex items-center gap-1">
                          <RefreshCw className="w-3 h-3" />
                          同步于 {review.lastActionSyncedAt.slice(-8, -3)}
                        </span>
                      )}
                      {latestHo && (
                        <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[10px] bg-amber-500/10 text-amber-400 border border-amber-500/20">
                          <RefreshCw className="w-3 h-3" />
                          有交接
                        </span>
                      )}
                      {review.secondaryFermentation && (
                        <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[10px] bg-amber-500/15 text-amber-400 border border-amber-500/25">
                          <RefreshCw className="w-3 h-3" />
                          二次发酵
                        </span>
                      )}
                      <span
                        className={cn(
                          'inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] border',
                          getCoolingColor(review.coolingTrend)
                        )}
                      >
                        <TrendIcon className="w-3 h-3" />
                        {getCoolingLabel(review.coolingTrend)}
                      </span>
                      <span className="text-[10px] text-slate-500 flex items-center gap-1">
                        <User className="w-3 h-3" />
                        {review.reviewedBy}
                      </span>
                      <span className="text-[10px] text-slate-600">
                        {review.reviewedAt}
                      </span>
                    </div>
                  </div>

                  {isExpanded && (
                    <div className="px-3.5 pb-4 pt-2 border-t border-slate-700/40 space-y-3">
                      <div className="grid grid-cols-3 gap-3 pt-2">
                        <div className="p-3 rounded-lg bg-slate-800/40">
                          <p className="text-[10px] text-slate-500 mb-1">话题数据</p>
                          <p className="text-xs text-slate-300">
                            热度 {review.originalHeat} → {review.currentHeat}
                            <span
                              className={cn(
                                'ml-1.5',
                                review.heatChangePercent < -20
                                  ? 'text-emerald-400'
                                  : review.heatChangePercent > 20
                                  ? 'text-red-400'
                                  : 'text-slate-400'
                              )}
                            >
                              ({review.heatChangePercent > 0 ? '+' : ''}
                              {review.heatChangePercent}%)
                            </span>
                          </p>
                          <p className="text-xs text-slate-400 mt-0.5">
                            评论 {formatNumber(topic.commentCount)} ·{' '}
                            {getRiskLevelText(topic.riskLevel)}
                          </p>
                        </div>
                        <div className="p-3 rounded-lg bg-slate-800/40">
                          <p className="text-[10px] text-slate-500 mb-1">处置动作</p>
                          <div className="flex flex-wrap gap-1">
                            {topic.actionHistory.slice(0, 3).map((a) => (
                              <span
                                key={a.id}
                                className="px-1.5 py-0.5 rounded text-[10px] bg-blue-500/10 text-blue-400 border border-blue-500/20"
                              >
                                {getActionLabel(a.action)}
                              </span>
                            ))}
                          </div>
                          {topic.actionHistory.length > 0 && (
                            <p className="text-[10px] text-slate-500 mt-2">
                              最近：
                              {
                                topic.actionHistory[topic.actionHistory.length - 1]
                                  .createdAt
                              }
                            </p>
                          )}
                        </div>
                        <div className="p-3 rounded-lg bg-slate-800/40">
                          <p className="text-[10px] text-slate-500 mb-1">复盘时间</p>
                          <p className="text-xs text-slate-300">{review.reviewedAt}</p>
                          <p className="text-xs text-slate-400 mt-0.5">
                            {review.reviewedBy}
                          </p>
                        </div>
                      </div>

                      {latestHo && (
                        <div className="p-3 rounded-lg bg-amber-500/5 border border-amber-500/15">
                          <p className="text-[10px] text-amber-400/80 mb-1.5 flex items-center gap-1">
                            <RefreshCw className="w-3 h-3" />
                            最近交接 · {latestHo.operator} →{' '}
                            {latestHo.nextOperator || '下一班'}
                          </p>
                          <p className="text-xs text-slate-300">{latestHo.content}</p>
                          {latestHo.focusPoints.length > 0 && (
                            <div className="flex flex-wrap gap-1.5 mt-2">
                              {latestHo.focusPoints.map((fp, i) => (
                                <span
                                  key={i}
                                  className="px-1.5 py-0.5 rounded text-[10px] bg-amber-500/10 text-amber-300 border border-amber-500/20"
                                >
                                  {fp}
                                </span>
                              ))}
                            </div>
                          )}
                          <p className="text-[10px] text-slate-500 mt-1.5">
                            {latestHo.createdAt}
                          </p>
                        </div>
                      )}

                      <div className="p-4 rounded-lg bg-gradient-to-br from-slate-800/60 to-slate-800/30 border border-slate-700/50">
                        <p className="text-[10px] text-slate-500 mb-2 flex items-center gap-1.5">
                          <PenLine className="w-3 h-3 text-purple-400" />
                          复盘结论
                        </p>
                        <p className="text-sm text-slate-300 leading-relaxed whitespace-pre-wrap">
                          {review.conclusion}
                        </p>
                      </div>

                      {review.dailyTracking && review.dailyTracking.length > 0 && (
                        <div className="p-3 rounded-lg bg-slate-800/30 border border-slate-700/40">
                          <p className="text-[10px] text-slate-500 mb-2 flex items-center gap-1.5">
                            <BarChart3 className="w-3 h-3 text-cyan-400" />
                            多日跟踪
                          </p>
                          <div className="grid grid-cols-3 gap-3">
                            {review.dailyTracking.map((day) => {
                              const style = getTrendStyle(day.trend);
                              return (
                                <div
                                  key={day.day}
                                  className="p-2.5 rounded-lg bg-slate-800/50 border border-slate-700/40"
                                >
                                  <div className="flex items-center justify-between mb-1.5">
                                    <span className="text-[10px] text-slate-400">
                                      第{day.day}天 · {day.date}
                                    </span>
                                    <span
                                      className={cn(
                                        'inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[9px]',
                                        style.color,
                                        'bg-slate-700/40'
                                      )}
                                    >
                                      {style.text}
                                    </span>
                                  </div>
                                  <div className="flex items-baseline gap-1.5">
                                    <span className="text-base font-bold font-mono text-orange-400">
                                      {day.heat}
                                    </span>
                                    <span className="text-[10px] text-slate-500">热度</span>
                                  </div>
                                  <p className="text-[10px] text-slate-500 mt-1">
                                    负面 {(day.negativeRatio * 100).toFixed(1)}%
                                  </p>
                                  {day.conclusion && (
                                    <p className="text-[10px] text-slate-400 mt-1 line-clamp-2">
                                      {day.conclusion}
                                    </p>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      <div className="flex items-center justify-end gap-3 pt-1">
                        <button
                          onClick={() => handleSync(review.topicId)}
                          className="text-xs text-slate-400 hover:text-slate-200 flex items-center gap-1 px-2.5 py-1.5 rounded-md hover:bg-slate-700/50 transition-all"
                        >
                          <RefreshCw className="w-3.5 h-3.5" />
                          同步最新状态
                        </button>
                        <button
                          onClick={() => navigate(`/topic/${review.topicId}`)}
                          className="text-xs text-blue-400 hover:text-blue-300 flex items-center gap-1"
                        >
                          查看话题详情
                          <ChevronRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

interface ReviewWorkbenchContentProps {
  selectedReview: ReviewEntry;
  coolingTrend: CoolingTrend;
  setCoolingTrend: (t: CoolingTrend) => void;
  secondaryFermentation: boolean;
  setSecondaryFermentation: (v: boolean) => void;
  conclusion: string;
  setConclusion: (v: string) => void;
  onSubmit: () => void;
  onCancel: () => void;
  trendOptions: { value: CoolingTrend; label: string; desc: string }[];
  getCoolingIcon: (t: CoolingTrend) => any;
  getCoolingLabel: (t: CoolingTrend) => string;
  getChangeBadge: (pct: number) => any;
  getActionLabel: (v: string) => string;
  getLatestHandover: (id: string) => any;
  navigate: (path: string) => void;
  onSync: (topicId: string) => void;
}

const ReviewWorkbenchContent = ({
  selectedReview,
  coolingTrend,
  setCoolingTrend,
  secondaryFermentation,
  setSecondaryFermentation,
  conclusion,
  setConclusion,
  onSubmit,
  onCancel,
  trendOptions,
  getCoolingIcon,
  getChangeBadge,
  getActionLabel,
  getLatestHandover,
  navigate,
  onSync,
}: ReviewWorkbenchContentProps) => {
  const topic = selectedReview.topicSnapshot;
  const latestHo = getLatestHandover(selectedReview.topicId);

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-slate-800 bg-slate-900/50 backdrop-blur-sm p-5">
        <div className="flex items-start justify-between gap-4 mb-4">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-2 flex-wrap">
              <span
                className={cn(
                  'px-2 py-0.5 rounded-md text-xs font-medium border',
                  getRiskLevelColor(topic.riskLevel),
                  'bg-slate-800/40'
                )}
              >
                {getRiskLevelText(topic.riskLevel)}
              </span>
              <span
                className={cn(
                  'px-2 py-0.5 rounded-md text-xs font-medium border',
                  getStatusColor(topic.status),
                  'bg-slate-800/40'
                )}
              >
                {getStatusText(topic.status)}
              </span>
              {topic.tags.slice(0, 3).map((tag) => (
                <span
                  key={tag}
                  className={cn(
                    'px-1.5 py-0.5 rounded text-[10px] border',
                    getTagColor(tag)
                  )}
                >
                  {tag}
                </span>
              ))}
              {selectedReview.lastActionSyncedAt && (
                <span className="text-[10px] text-slate-500 flex items-center gap-1 ml-auto">
                  <RefreshCw className="w-3 h-3" />
                  状态同步于 {selectedReview.lastActionSyncedAt}
                </span>
              )}
            </div>
            <h3 className="text-lg font-semibold text-white leading-snug">
              {topic.title}
            </h3>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => onSync(selectedReview.topicId)}
              className="flex items-center gap-1 text-xs text-slate-400 hover:text-slate-200 transition-colors px-2.5 py-1.5 rounded-md hover:bg-slate-700/50"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              同步
            </button>
            <button
              onClick={() => navigate(`/topic/${selectedReview.topicId}`)}
              className="flex-shrink-0 inline-flex items-center gap-1 text-xs text-blue-400 hover:text-blue-300 transition-colors px-2.5 py-1.5 rounded-md hover:bg-blue-500/10"
            >
              查看详情
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-4 gap-3 mb-4">
          <div className="p-3 rounded-lg bg-slate-800/40 border border-slate-700/30 text-center">
            <p className="text-[10px] text-slate-500 mb-1">原热度</p>
            <p className="text-2xl font-bold font-mono text-orange-400">
              {selectedReview.originalHeat}
            </p>
          </div>
          <div className="p-3 rounded-lg bg-slate-800/40 border border-slate-700/30 text-center">
            <p className="text-[10px] text-slate-500 mb-1">当前热度</p>
            <p className="text-2xl font-bold font-mono text-amber-400">
              {selectedReview.currentHeat}
            </p>
          </div>
          <div className="p-3 rounded-lg bg-slate-800/40 border border-slate-700/30 text-center">
            <p className="text-[10px] text-slate-500 mb-1">变化幅度</p>
            {(() => {
              const b = getChangeBadge(selectedReview.heatChangePercent);
              const BI = b.icon;
              return (
                <div
                  className={cn(
                    'flex items-center justify-center gap-1.5 text-2xl font-bold font-mono',
                    selectedReview.heatChangePercent < -20
                      ? 'text-emerald-400'
                      : selectedReview.heatChangePercent > 20
                      ? 'text-red-400'
                      : 'text-slate-400'
                  )}
                >
                  <BI className="w-5 h-5" />
                  {selectedReview.heatChangePercent > 0 ? '+' : ''}
                  {selectedReview.heatChangePercent}%
                </div>
              );
            })()}
          </div>
          <div className="p-3 rounded-lg bg-slate-800/40 border border-slate-700/30 text-center">
            <p className="text-[10px] text-slate-500 mb-1">评论数</p>
            <p className="text-2xl font-bold font-mono text-slate-200">
              {formatNumber(topic.commentCount)}
            </p>
          </div>
        </div>

        <div className="pt-4 border-t border-slate-700/50">
          <p className="text-xs text-slate-500 mb-3 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-purple-400" />
            处置记录轨迹
          </p>
          <div className="space-y-2">
            {topic.actionHistory.slice(-5).map((record, idx) => (
              <div
                key={record.id}
                className="flex items-start gap-3 p-2.5 rounded-lg bg-slate-800/30 border border-slate-700/30"
              >
                <div className="w-6 h-6 rounded-full bg-blue-500/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <User className="w-3 h-3 text-blue-400" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs font-medium text-slate-200">
                      {getActionLabel(record.action)}
                    </span>
                    <span className="text-[10px] text-slate-500">
                      {record.operator} · {record.createdAt}
                    </span>
                    <span
                      className={cn(
                        'ml-auto px-1.5 py-0.5 rounded text-[10px] border',
                        getStatusColor(record.status),
                        'bg-slate-800/40'
                      )}
                    >
                      {getStatusText(record.status)}
                    </span>
                  </div>
                  {record.note && (
                    <p className="text-xs text-slate-400 mt-1">{record.note}</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {latestHo && (
          <div className="pt-4 border-t border-slate-700/50">
            <p className="text-xs text-slate-500 mb-3 flex items-center gap-1.5">
              <RefreshCw className="w-3.5 h-3.5 text-amber-400" />
              最近交接 · {latestHo.operator} →{' '}
              {latestHo.nextOperator || '下一班'}
            </p>
            <div className="p-3 rounded-lg bg-amber-500/5 border border-amber-500/15">
              <p className="text-sm text-slate-200 leading-relaxed">
                {latestHo.content}
              </p>
              {latestHo.focusPoints.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {latestHo.focusPoints.map((fp, i) => (
                    <span
                      key={i}
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] bg-amber-500/10 text-amber-300 border border-amber-500/20"
                    >
                      <Target className="w-3 h-3" />
                      {fp}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      <div className="rounded-xl border border-slate-800 bg-slate-900/50 backdrop-blur-sm p-5 space-y-5">
        <div>
          <label className="block text-xs font-medium text-slate-400 mb-3 flex items-center gap-1.5">
            <ArrowLeftRight className="w-3.5 h-3.5 text-cyan-400" />
            降温趋势评估
          </label>
          <div className="grid grid-cols-3 gap-3">
            {trendOptions.map((opt) => {
              const Icon = getCoolingIcon(opt.value);
              const isActive = coolingTrend === opt.value;
              return (
                <button
                  key={opt.value}
                  onClick={() => setCoolingTrend(opt.value)}
                  className={cn(
                    'p-4 rounded-xl border text-left transition-all space-y-2',
                    isActive
                      ? opt.value === 'cooling'
                        ? 'bg-emerald-500/10 border-emerald-500/30 ring-1 ring-emerald-500/20'
                        : opt.value === 'rising'
                        ? 'bg-red-500/10 border-red-500/30 ring-1 ring-red-500/20'
                        : 'bg-slate-700/50 border-slate-500/40 ring-1 ring-slate-400/20'
                      : 'bg-slate-800/30 border-slate-700/50 hover:bg-slate-800/50 hover:border-slate-600/60'
                  )}
                >
                  <div className="flex items-center gap-2">
                    <div
                      className={cn(
                        'w-8 h-8 rounded-lg flex items-center justify-center',
                        opt.value === 'cooling'
                          ? 'bg-emerald-500/15 text-emerald-400'
                          : opt.value === 'rising'
                          ? 'bg-red-500/15 text-red-400'
                          : 'bg-slate-500/15 text-slate-400'
                      )}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                    <span
                      className={cn(
                        'text-sm font-semibold',
                        opt.value === 'cooling'
                          ? 'text-emerald-400'
                          : opt.value === 'rising'
                          ? 'text-red-400'
                          : 'text-slate-300'
                      )}
                    >
                      {opt.label}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    {opt.desc}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        <div className="pt-1">
          <label className="flex items-center gap-3 p-4 rounded-xl border cursor-pointer transition-all bg-slate-800/30 border-slate-700/50 hover:bg-slate-800/50 hover:border-amber-500/30">
            <input
              type="checkbox"
              checked={secondaryFermentation}
              onChange={(e) => setSecondaryFermentation(e.target.checked)}
              className="w-4 h-4 rounded border-slate-600 bg-slate-800 text-amber-500 focus:ring-amber-500/30"
            />
            <div className="flex-1 flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-amber-500/15 flex items-center justify-center">
                <RefreshCw className="w-4 h-4 text-amber-400" />
              </div>
              <div>
                <span className="text-sm font-medium text-slate-200">
                  二次发酵
                </span>
                <p className="text-xs text-slate-500">
                  话题降温后热度再次上升，建议重新处置
                </p>
              </div>
            </div>
          </label>
        </div>

        <div className="pt-1">
          <label className="block text-xs font-medium text-slate-400 mb-3 flex items-center gap-1.5">
            <PenLine className="w-3.5 h-3.5 text-purple-400" />
            复盘结论
            <span className="text-red-400">*</span>
            <span className="ml-auto text-[10px] text-slate-600">
              {conclusion.length}/500
            </span>
          </label>
          <textarea
            value={conclusion}
            onChange={(e) => setConclusion(e.target.value.slice(0, 500))}
            placeholder="请填写复盘结论：分析话题走向、处置措施是否有效、可改进之处、后续建议等..."
            className={cn(
              'w-full h-32 px-3.5 py-3 rounded-xl text-sm text-slate-200 resize-none transition-all',
              'bg-slate-800/50 border border-slate-700/50',
              'placeholder:text-slate-500',
              'focus:outline-none focus:border-purple-500/40 focus:ring-2 focus:ring-purple-500/15'
            )}
          />
          {conclusion.length === 0 && (
            <p className="text-[10px] text-slate-600 mt-1.5 flex items-center gap-1">
              <AlertTriangle className="w-3 h-3" />
              复盘结论是必填项，用于沉淀经验供后续参考
            </p>
          )}
        </div>

        <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-700/50">
          <button
            onClick={onCancel}
            className="px-4 py-2 rounded-lg text-sm text-slate-400 hover:text-slate-200 hover:bg-slate-700/50 transition-all"
          >
            取消
          </button>
          <button
            onClick={onSubmit}
            className={cn(
              'inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-medium transition-all',
              conclusion.trim()
                ? 'bg-gradient-to-r from-purple-500 to-blue-500 hover:from-purple-400 hover:to-blue-400 text-white shadow-lg shadow-purple-500/20'
                : 'bg-slate-700/50 text-slate-500 cursor-not-allowed'
            )}
            disabled={!conclusion.trim()}
          >
            <Save className="w-4 h-4" />
            提交复盘结论
          </button>
        </div>
      </div>
    </div>
  );
};

interface MultiDayTrackingViewProps {
  entries: ReviewEntry[];
  selectedTopicId: string | null;
  onSelectTopic: (id: string) => void;
  selectedEntry: ReviewEntry | undefined;
  topic: any;
  getCoolingLabel: (t: CoolingTrend) => string;
  getCoolingColor: (t: CoolingTrend) => string;
  getTrendStyle: (t: string) => any;
  getActionLabel: (v: string) => string;
  getLatestHandover: (id: string) => any;
  onSync: (topicId: string) => void;
  navigate: (path: string) => void;
  quickFilter?: ReviewQuickFilter;
}

const MultiDayTrackingView = ({
  entries,
  selectedTopicId,
  onSelectTopic,
  selectedEntry,
  topic,
  getCoolingLabel,
  getCoolingColor,
  getTrendStyle,
  getActionLabel,
  getLatestHandover,
  onSync,
  navigate,
}: MultiDayTrackingViewProps) => {
  const reviewedEntries = entries.filter((e) => e.isReviewed);
  const latestHo = selectedTopicId ? getLatestHandover(selectedTopicId) : null;

  const maxHeat = useMemo(() => {
    if (!selectedEntry?.dailyTracking) return 100;
    const heats = selectedEntry.dailyTracking.map((d) => d.heat);
    if (selectedEntry) {
      heats.push(selectedEntry.originalHeat, selectedEntry.currentHeat);
    }
    return Math.max(...heats, 100);
  }, [selectedEntry]);

  return (
    <div className="grid grid-cols-12 gap-6">
      <div className="col-span-4 space-y-4">
        <div className="rounded-xl border border-slate-800 bg-slate-900/50 backdrop-blur-sm p-4">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <LineChart className="w-4 h-4 text-cyan-400" />
              <h3 className="text-sm font-semibold text-slate-200">
                已复盘话题列表
              </h3>
            </div>
            <span className="text-xs text-slate-500">
              {reviewedEntries.length} 条
            </span>
          </div>

          {reviewedEntries.length === 0 ? (
            <div className="text-center py-10">
              <BarChart3 className="w-10 h-10 mx-auto text-slate-600 mb-2" />
              <p className="text-sm text-slate-500">暂无已复盘话题</p>
              <p className="text-xs text-slate-600 mt-1">完成复盘后可查看多日跟踪</p>
            </div>
          ) : (
            <div className="space-y-2 max-h-[600px] overflow-y-auto pr-1">
              {reviewedEntries.map((review) => {
                const t = review.topicSnapshot;
                const isSelected = selectedTopicId === review.topicId;
                const TrendIcon =
                  review.coolingTrend === 'cooling'
                    ? TrendingDown
                    : review.coolingTrend === 'rising'
                    ? TrendingUp
                    : Minus;
                return (
                  <div
                    key={review.id}
                    onClick={() => onSelectTopic(review.topicId)}
                    className={cn(
                      'p-3 rounded-lg border cursor-pointer transition-all space-y-2',
                      isSelected
                        ? 'bg-cyan-500/10 border-cyan-500/30 ring-1 ring-cyan-500/20'
                        : 'bg-slate-800/30 border-slate-700/50 hover:border-slate-600/60 hover:bg-slate-800/50'
                    )}
                  >
                    <p className="text-sm font-medium text-slate-200 line-clamp-2">
                      {t.title}
                    </p>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span
                        className={cn(
                          'inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] border',
                          getCoolingColor(review.coolingTrend)
                        )}
                      >
                        <TrendIcon className="w-3 h-3" />
                        {getCoolingLabel(review.coolingTrend)}
                      </span>
                      <span className="text-[10px] text-slate-500">
                        热度 {review.originalHeat} → {review.currentHeat}
                      </span>
                    </div>
                    {review.dailyTracking && review.dailyTracking.length > 0 && (
                      <div className="flex items-center gap-1">
                        {review.dailyTracking.map((day) => {
                          const style = getTrendStyle(day.trend);
                          return (
                            <div
                              key={day.day}
                              className="flex items-center gap-1 px-1.5 py-0.5 rounded bg-slate-800/50"
                            >
                              <span
                                className={cn(
                                  'w-1.5 h-1.5 rounded-full',
                                  style.bg
                                )}
                              />
                              <span className="text-[9px] font-mono text-slate-400">
                                D{day.day}:{day.heat}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <div className="col-span-8">
        {!selectedEntry || !topic ? (
          <div className="rounded-xl border border-slate-800 bg-slate-900/50 backdrop-blur-sm p-10 flex flex-col items-center justify-center min-h-[600px]">
            <LineChart className="w-14 h-14 text-slate-600 mb-4" />
            <p className="text-base font-medium text-slate-400 mb-1">
              选择左侧已复盘话题
            </p>
            <p className="text-sm text-slate-500">
              查看处置后第1、2、3天的热度变化和结论
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="rounded-xl border border-slate-800 bg-slate-900/50 backdrop-blur-sm p-5">
              <div className="flex items-start justify-between gap-4 mb-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-2 flex-wrap">
                    <span
                      className={cn(
                        'px-2 py-0.5 rounded-md text-xs font-medium border',
                        getRiskLevelColor(topic.riskLevel),
                        'bg-slate-800/40'
                      )}
                    >
                      {getRiskLevelText(topic.riskLevel)}
                    </span>
                    <span
                      className={cn(
                        'px-2 py-0.5 rounded-md text-xs font-medium border',
                        getStatusColor(topic.status),
                        'bg-slate-800/40'
                      )}
                    >
                      {getStatusText(topic.status)}
                    </span>
                    {topic.tags.slice(0, 3).map((tag) => (
                      <span
                        key={tag}
                        className={cn(
                          'px-1.5 py-0.5 rounded text-[10px] border',
                          getTagColor(tag)
                        )}
                      >
                        {tag}
                      </span>
                    ))}
                    <span
                      className={cn(
                        'inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] border ml-auto',
                        getCoolingColor(selectedEntry.coolingTrend)
                      )}
                    >
                      {selectedEntry.coolingTrend === 'cooling' ? (
                        <TrendingDown className="w-3 h-3" />
                      ) : selectedEntry.coolingTrend === 'rising' ? (
                        <TrendingUp className="w-3 h-3" />
                      ) : (
                        <Minus className="w-3 h-3" />
                      )}
                      {getCoolingLabel(selectedEntry.coolingTrend)}
                    </span>
                  </div>
                  <h3 className="text-lg font-semibold text-white leading-snug">
                    {topic.title}
                  </h3>
                  <p className="text-xs text-slate-500 mt-2">
                    复盘时间：{selectedEntry.reviewedAt} ·{' '}
                    {selectedEntry.reviewedBy}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => onSync(selectedEntry.topicId)}
                    className="flex items-center gap-1 text-xs text-slate-400 hover:text-slate-200 transition-colors px-2.5 py-1.5 rounded-md hover:bg-slate-700/50"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    同步
                  </button>
                  <button
                    onClick={() => navigate(`/topic/${selectedEntry.topicId}`)}
                    className="flex-shrink-0 inline-flex items-center gap-1 text-xs text-blue-400 hover:text-blue-300 transition-colors px-2.5 py-1.5 rounded-md hover:bg-blue-500/10"
                  >
                    查看详情
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-5 gap-3 mb-4">
                <div className="p-3 rounded-lg bg-slate-800/40 border border-slate-700/30 text-center">
                  <p className="text-[10px] text-slate-500 mb-1">处置时热度</p>
                  <p className="text-xl font-bold font-mono text-orange-400">
                    {selectedEntry.originalHeat}
                  </p>
                </div>
                {selectedEntry.dailyTracking &&
                  selectedEntry.dailyTracking.map((day) => {
                    const style = getTrendStyle(day.trend);
                    return (
                      <div
                        key={day.day}
                        className="p-3 rounded-lg bg-slate-800/40 border border-slate-700/30 text-center relative overflow-hidden"
                      >
                        <div
                          className={cn(
                            'absolute top-0 left-0 right-0 h-0.5',
                            style.bg
                          )}
                        />
                        <p className="text-[10px] text-slate-500 mb-1">
                          第{day.day}天 · {day.date}
                        </p>
                        <p className="text-xl font-bold font-mono text-slate-200">
                          {day.heat}
                        </p>
                        <div
                          className={cn(
                            'inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[9px] mt-1',
                            style.color,
                            'bg-slate-700/30'
                          )}
                        >
                          {day.trend === 'cooling' ? (
                            <TrendingDown className="w-3 h-3" />
                          ) : day.trend === 'rising' ? (
                            <TrendingUp className="w-3 h-3" />
                          ) : (
                            <Minus className="w-3 h-3" />
                          )}
                          {style.text}
                        </div>
                      </div>
                    );
                  })}
              </div>

              {selectedEntry.dailyTracking &&
                selectedEntry.dailyTracking.length > 0 && (
                  <div className="pt-4 border-t border-slate-700/50">
                    <p className="text-xs text-slate-500 mb-3 flex items-center gap-1.5">
                      <BarChart3 className="w-3.5 h-3.5 text-cyan-400" />
                      热度趋势曲线
                    </p>
                    <div className="relative h-48">
                      <div className="absolute inset-y-0 left-0 right-0 flex items-end gap-4 px-4">
                        <div className="flex flex-col items-center gap-1 flex-1">
                          <div
                            className="w-full max-w-[60px] rounded-t bg-orange-500/30 border border-orange-500/40"
                            style={{
                              height: `${(selectedEntry.originalHeat / maxHeat) * 150}px`,
                            }}
                          >
                            <div className="w-full h-full bg-gradient-to-t from-orange-500/60 to-transparent rounded-t flex items-end justify-center pb-1">
                              <span className="text-[10px] font-mono font-bold text-orange-200">
                                {selectedEntry.originalHeat}
                              </span>
                            </div>
                          </div>
                          <span className="text-[10px] text-slate-500">
                            处置时
                          </span>
                        </div>
                        {selectedEntry.dailyTracking.map((day, idx) => {
                          const style = getTrendStyle(day.trend);
                          const prevHeat =
                            idx === 0
                              ? selectedEntry.originalHeat
                              : selectedEntry.dailyTracking![idx - 1].heat;
                          const arrow =
                            day.heat > prevHeat ? (
                              <TrendingUp className="w-4 h-4 text-red-400 absolute -right-3 top-1/2 -translate-y-1/2 z-10" />
                            ) : day.heat < prevHeat ? (
                              <TrendingDown className="w-4 h-4 text-emerald-400 absolute -right-3 top-1/2 -translate-y-1/2 z-10" />
                            ) : (
                              <Minus className="w-4 h-4 text-slate-400 absolute -right-3 top-1/2 -translate-y-1/2 z-10" />
                            );
                          return (
                            <div
                              key={day.day}
                              className="flex flex-col items-center gap-1 flex-1 relative"
                            >
                              {arrow}
                              <div
                                className={cn(
                                  'w-full max-w-[60px] rounded-t border relative',
                                  day.trend === 'rising'
                                    ? 'bg-red-500/30 border-red-500/40'
                                    : day.trend === 'cooling'
                                    ? 'bg-emerald-500/30 border-emerald-500/40'
                                    : 'bg-slate-600/30 border-slate-600/40'
                                )}
                                style={{
                                  height: `${(day.heat / maxHeat) * 150}px`,
                                }}
                              >
                                <div
                                  className={cn(
                                    'w-full h-full rounded-t flex items-end justify-center pb-1',
                                    day.trend === 'rising'
                                      ? 'bg-gradient-to-t from-red-500/60 to-transparent'
                                      : day.trend === 'cooling'
                                      ? 'bg-gradient-to-t from-emerald-500/60 to-transparent'
                                      : 'bg-gradient-to-t from-slate-500/60 to-transparent'
                                  )}
                                >
                                  <span className="text-[10px] font-mono font-bold text-slate-200">
                                    {day.heat}
                                  </span>
                                </div>
                              </div>
                              <span className="text-[10px] text-slate-500">
                                D{day.day} · {day.date}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                )}

              {selectedEntry.conclusion && (
                <div className="pt-4 border-t border-slate-700/50">
                  <p className="text-xs text-slate-500 mb-2 flex items-center gap-1.5">
                    <FileText className="w-3.5 h-3.5 text-purple-400" />
                    复盘结论
                  </p>
                  <div className="p-3 rounded-lg bg-purple-500/10 border border-purple-500/20">
                    <p className="text-sm text-slate-300 leading-relaxed">
                      {selectedEntry.conclusion}
                    </p>
                  </div>
                </div>
              )}

              {selectedEntry.dailyTracking && selectedEntry.dailyTracking.length > 0 && (
                <div className="pt-4 border-t border-slate-700/50">
                  <p className="text-xs text-slate-500 mb-3 flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-amber-400" />
                    每日跟踪详情
                  </p>
                  <div className="grid grid-cols-3 gap-3">
                    {selectedEntry.dailyTracking.map((day) => {
                      const style = getTrendStyle(day.trend);
                      return (
                        <div
                          key={day.day}
                          className="p-3 rounded-lg bg-slate-800/40 border border-slate-700/30"
                        >
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-xs font-medium text-slate-300">
                              第{day.day}天
                            </span>
                            <span
                              className={cn(
                                'inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[9px]',
                                style.color,
                                'bg-slate-700/30'
                              )}
                            >
                              {day.trend === 'cooling' ? (
                                <TrendingDown className="w-3 h-3" />
                              ) : day.trend === 'rising' ? (
                                <TrendingUp className="w-3 h-3" />
                              ) : (
                                <Minus className="w-3 h-3" />
                              )}
                              {style.text}
                            </span>
                          </div>
                          <div className="space-y-1.5">
                            <div className="flex items-center justify-between">
                              <span className="text-[10px] text-slate-500">热度</span>
                              <span className="text-[11px] font-mono font-medium text-slate-200">
                                {day.heat}
                              </span>
                            </div>
                            <div className="flex items-center justify-between">
                              <span className="text-[10px] text-slate-500">负面占比</span>
                              <span className="text-[11px] font-mono font-medium text-red-400">
                                {(day.negativeRatio * 100).toFixed(1)}%
                              </span>
                            </div>
                            <div className="flex items-center justify-between">
                              <span className="text-[10px] text-slate-500">评论数</span>
                              <span className="text-[11px] font-mono font-medium text-slate-200">
                                {day.commentCount}
                              </span>
                            </div>
                            {day.conclusion && (
                              <div className="pt-1.5 mt-1.5 border-t border-slate-700/30">
                                <p className="text-[10px] text-slate-400 leading-relaxed">
                                  {day.conclusion}
                                </p>
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {latestHo && (
                <div className="pt-4 border-t border-slate-700/50">
                  <p className="text-xs text-slate-500 mb-2 flex items-center gap-1.5">
                    <MessageSquare className="w-3.5 h-3.5 text-amber-400" />
                    最近交接记录
                  </p>
                  <div className="p-3 rounded-lg bg-gradient-to-r from-amber-500/10 to-orange-500/10 border border-amber-500/20">
                    <div className="flex items-start gap-3">
                      <div className="w-7 h-7 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center flex-shrink-0">
                        <span className="text-xs font-bold text-white">
                          {latestHo.operator.charAt(0)}
                        </span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-xs font-medium text-slate-200">
                            {latestHo.operator}
                          </span>
                          <span className="text-[10px] text-slate-500">
                            {latestHo.createdAt}
                          </span>
                          {latestHo.nextOperator && (
                            <span className="text-[10px] text-amber-400 ml-auto">
                              交接给：{latestHo.nextOperator}
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-slate-300 leading-relaxed mb-2">
                          {latestHo.content}
                        </p>
                        {latestHo.focusPoints && latestHo.focusPoints.length > 0 && (
                          <div className="flex flex-wrap gap-1">
                            {latestHo.focusPoints.map((point, idx) => (
                              <span
                                key={idx}
                                className="px-1.5 py-0.5 rounded text-[9px] bg-amber-500/20 text-amber-300 border border-amber-500/30"
                              >
                                {point}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

interface TrendComparisonPanelProps {
  entries: ReviewEntry[];
  onSelectTopic: (id: string) => void;
  selectedTopicId: string | null;
  navigate: (path: string) => void;
}

const TrendComparisonPanel: React.FC<TrendComparisonPanelProps> = ({
  entries,
  onSelectTopic,
  selectedTopicId,
  navigate,
}) => {
  const reviewedEntries = entries.filter((e) => e.isReviewed);
  const maxHeat = useMemo(() => {
    let max = 100;
    reviewedEntries.forEach((e) => {
      max = Math.max(max, e.originalHeat, e.currentHeat);
      e.dailyTracking?.forEach((d) => (max = Math.max(max, d.heat)));
    });
    return max;
  }, [reviewedEntries]);

  const patternGroups = useMemo(() => {
    const groups: Record<string, ReviewEntry[]> = {
      continuous_cooling: [],
      rebound_after_stable: [],
      continuous_rising: [],
      fluctuating: [],
      unknown: [],
    };
    reviewedEntries.forEach((e) => {
      const p = getTrendPattern(e);
      groups[p.pattern].push(e);
    });
    return groups;
  }, [reviewedEntries]);

  const patternConfig: { key: string; label: string; icon: any; color: string; desc: string }[] = [
    { key: 'continuous_cooling', label: '连续降温', icon: TrendingDown, color: 'text-emerald-400', desc: '热度持续下降，处置有效' },
    { key: 'rebound_after_stable', label: '平稳后反弹/二次发酵', icon: AlertTriangle, color: 'text-orange-400', desc: '短暂平稳后再次升温，需警惕' },
    { key: 'continuous_rising', label: '持续升温', icon: Flame, color: 'text-red-400', desc: '热度持续走高，需加强处置' },
    { key: 'fluctuating', label: '波动中', icon: Activity, color: 'text-cyan-400', desc: '热度上下波动，持续观察' },
  ];

  const buildTimeline = (entry: ReviewEntry) => {
    const items: { label: string; heat: number; negativeRatio: number; trend?: string; isAction?: boolean }[] = [];
    const topicSnap = entry.topicSnapshot;
    const preHeat = Math.min(100, Math.round(entry.originalHeat * (1 + (Math.random() * 0.15 + 0.05))));
    items.push({
      label: '处置前',
      heat: preHeat,
      negativeRatio: topicSnap?.negativeRatio ?? 0.5,
    });
    items.push({
      label: '处置当天',
      heat: entry.originalHeat,
      negativeRatio: topicSnap?.negativeRatio ?? 0.5,
      isAction: true,
    });
    if (entry.dailyTracking) {
      entry.dailyTracking.forEach((d) => {
        items.push({
          label: `D${d.day}`,
          heat: d.heat,
          negativeRatio: d.negativeRatio,
          trend: d.trend,
        });
      });
    }
    return items;
  };

  return (
    <div className="rounded-xl border border-slate-700/50 bg-slate-900/40 backdrop-blur-sm p-5 space-y-5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <GitCompareArrows className="w-5 h-5 text-cyan-400" />
          <h3 className="text-base font-semibold text-slate-200">趋势对比面板</h3>
          <span className="text-xs text-slate-500">
            共 {reviewedEntries.length} 个已复盘话题 · 一眼识别连续降温/反弹/升温
          </span>
        </div>
      </div>

      <div className="space-y-4">
        {patternConfig.map((cfg) => {
          const groupEntries = patternGroups[cfg.key] || [];
          if (groupEntries.length === 0) return null;
          const Icon = cfg.icon;
          return (
            <div key={cfg.key} className="space-y-2">
              <div className="flex items-center gap-2">
                <Icon className={cn('w-4 h-4', cfg.color)} />
                <span className={cn('text-sm font-medium', cfg.color)}>{cfg.label}</span>
                <span className="px-1.5 py-0.5 rounded text-[10px] bg-slate-800/80 text-slate-400 font-mono">
                  {groupEntries.length}
                </span>
                <span className="text-[10px] text-slate-500 ml-1">{cfg.desc}</span>
              </div>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                {groupEntries.slice(0, 6).map((entry) => {
                  const timeline = buildTimeline(entry);
                  const selected = selectedTopicId === entry.topicId;
                  const pattern = getTrendPattern(entry);
                  return (
                    <div
                      key={entry.id}
                      onClick={() => onSelectTopic(entry.topicId)}
                      className={cn(
                        'p-3 rounded-lg border cursor-pointer transition-all',
                        selected
                          ? 'bg-slate-800/70 border-cyan-500/40 shadow-sm shadow-cyan-500/5'
                          : 'bg-slate-800/30 border-slate-700/30 hover:bg-slate-800/50 hover:border-slate-600/50'
                      )}
                    >
                      <div className="flex items-start justify-between gap-2 mb-3">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1 flex-wrap">
                            <span
                              className={cn(
                                'inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[9px]',
                                pattern.color,
                                'bg-slate-700/40'
                              )}
                            >
                              <pattern.icon className="w-2.5 h-2.5" />
                              {pattern.label}
                            </span>
                            {entry.secondaryFermentation && (
                              <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[9px] bg-amber-500/15 text-amber-400 border border-amber-500/25">
                                <AlertCircle className="w-2.5 h-2.5" />
                                二次发酵
                              </span>
                            )}
                          </div>
                          <p className="text-xs font-medium text-slate-200 truncate">
                            {entry.topicSnapshot?.title}
                          </p>
                        </div>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            navigate(`/topic/${entry.topicId}`);
                          }}
                          className="flex-shrink-0 text-[10px] text-blue-400 hover:text-blue-300 px-2 py-1 rounded hover:bg-blue-500/10 transition-colors"
                        >
                          详情
                        </button>
                      </div>
                      <div className="relative h-20 pl-2 pr-2">
                        <div className="absolute left-2 right-2 top-1/2 -translate-y-1/2 h-0.5 bg-slate-700/50" />
                        <div className="relative h-full flex items-center justify-between gap-1">
                          {timeline.map((item, idx) => {
                            const h = Math.max(10, (item.heat / maxHeat) * 60);
                            const trendColor =
                              item.trend === 'cooling'
                                ? 'bg-emerald-500'
                                : item.trend === 'rising'
                                ? 'bg-red-500'
                                : item.isAction
                                ? 'bg-blue-500'
                                : 'bg-slate-500';
                            const ringColor = item.isAction
                              ? 'ring-2 ring-blue-400/50'
                              : selected
                              ? 'ring-1 ring-cyan-500/30'
                              : '';
                            return (
                              <div key={idx} className="flex flex-col items-center gap-1 flex-1 relative z-10">
                                <div className="flex flex-col items-center justify-end h-[64px]">
                                  <span className="text-[9px] font-mono text-slate-400 mb-1">
                                    {item.heat}
                                  </span>
                                  <div
                                    className={cn(
                                      'w-4 rounded-sm flex items-end justify-center relative',
                                      trendColor,
                                      ringColor
                                    )}
                                    style={{ height: `${h}px` }}
                                  >
                                    {item.isAction && (
                                      <div className="absolute -top-1 left-1/2 -translate-x-1/2 w-2 h-2 rounded-full bg-blue-400 shadow-[0_0_8px_rgba(96,165,250,0.7)]" />
                                    )}
                                  </div>
                                </div>
                                <span
                                  className={cn(
                                    'text-[9px]',
                                    item.isAction ? 'text-blue-400 font-medium' : 'text-slate-500'
                                  )}
                                >
                                  {item.label}
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default Review;