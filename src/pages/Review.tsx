import { useState, useEffect } from 'react';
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
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useTopicStore } from '@/store/useTopicStore';
import { TrendChart } from '@/components/TrendChart';
import type { ReviewEntry, CoolingTrend } from '@/types';
import {
  getRiskLevelText,
  getRiskLevelColor,
  getStatusText,
  getStatusColor,
  getTagColor,
  formatNumber,
  cn,
} from '@/utils/format';

export const Review = () => {
  const navigate = useNavigate();
  const {
    syncReviewsFromTopics,
    getUnreviewedEntries,
    getReviewedEntries,
    markReviewConclusion,
    getActionLabel,
  } = useTopicStore();

  const [selectedReview, setSelectedReview] = useState<ReviewEntry | null>(null);
  const [coolingTrend, setCoolingTrend] = useState<CoolingTrend>('stable');
  const [secondaryFermentation, setSecondaryFermentation] = useState(false);
  const [conclusion, setConclusion] = useState('');
  const [expandedReviewed, setExpandedReviewed] = useState<string | null>(null);

  useEffect(() => {
    syncReviewsFromTopics();
  }, [syncReviewsFromTopics]);

  const unreviewedEntries = getUnreviewedEntries();
  const reviewedEntries = getReviewedEntries();

  useEffect(() => {
    if (!selectedReview && unreviewedEntries.length > 0) {
      selectReview(unreviewedEntries[0]);
    }
  }, [unreviewedEntries]);

  const selectReview = (review: ReviewEntry) => {
    setSelectedReview(review);
    setCoolingTrend(review.coolingTrend);
    setSecondaryFermentation(review.secondaryFermentation);
    setConclusion(review.conclusion || '');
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

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-3">
            <h2 className="text-xl font-bold text-white">复盘工作台</h2>
            {stats.unreviewed > 0 && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-red-500/15 text-red-400 border border-red-500/25">
                <ListChecks className="w-3.5 h-3.5" />
                {stats.unreviewed} 条待复盘
              </span>
            )}
          </div>
          <p className="text-sm text-slate-400 mt-1">
            评估昨日处置效果，标记降温趋势，沉淀复盘经验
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
                        <span className={cn('text-[10px] font-medium', getRiskLevelColor(topic.riskLevel))}>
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
                            {getActionLabel(topic.actionHistory[topic.actionHistory.length - 1].action)}
                          </span>
                        )}
                      </div>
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
              <p className="text-base font-medium text-slate-400 mb-1">选择左侧待复盘条目</p>
              <p className="text-sm text-slate-500">填写降温趋势与复盘结论，完成次日复盘</p>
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
                          getRiskLevelColor(selectedReview.topicSnapshot.riskLevel),
                          'bg-slate-800/40'
                        )}
                      >
                        {getRiskLevelText(selectedReview.topicSnapshot.riskLevel)}
                      </span>
                      <span
                        className={cn(
                          'px-2 py-0.5 rounded-md text-xs font-medium border',
                          getStatusColor(selectedReview.topicSnapshot.status),
                          'bg-slate-800/40'
                        )}
                      >
                        {getStatusText(selectedReview.topicSnapshot.status)}
                      </span>
                      {selectedReview.topicSnapshot.tags.slice(0, 3).map((tag) => (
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
                    </div>
                    <h3 className="text-lg font-semibold text-white leading-snug">
                      {selectedReview.topicSnapshot.title}
                    </h3>
                  </div>
                  <button
                    onClick={() => navigate(`/topic/${selectedReview.topicId}`)}
                    className="flex-shrink-0 inline-flex items-center gap-1 text-xs text-blue-400 hover:text-blue-300 transition-colors px-2.5 py-1.5 rounded-md hover:bg-blue-500/10"
                  >
                    查看详情
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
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
                        <div className={cn(
                          'flex items-center justify-center gap-1.5 text-2xl font-bold font-mono',
                          selectedReview.heatChangePercent < -20
                            ? 'text-emerald-400'
                            : selectedReview.heatChangePercent > 20
                            ? 'text-red-400'
                            : 'text-slate-400'
                        )}>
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
                      {formatNumber(selectedReview.topicSnapshot.commentCount)}
                    </p>
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-700/50">
                  <p className="text-xs text-slate-500 mb-3 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-purple-400" />
                    最近处置记录
                  </p>
                  <div className="space-y-2">
                    {selectedReview.topicSnapshot.actionHistory.slice(-3).map((record, idx) => (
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
                          </div>
                          {record.note && (
                            <p className="text-xs text-slate-400 mt-1">{record.note}</p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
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
                          <p className="text-xs text-slate-500 leading-relaxed">{opt.desc}</p>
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
                        <span className="text-sm font-medium text-slate-200">二次发酵</span>
                        <p className="text-xs text-slate-500">话题降温后热度再次上升，建议重新处置</p>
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
                    onClick={() => {
                      setSelectedReview(null);
                      setConclusion('');
                    }}
                    className="px-4 py-2 rounded-lg text-sm text-slate-400 hover:text-slate-200 hover:bg-slate-700/50 transition-all"
                  >
                    取消
                  </button>
                  <button
                    onClick={handleSubmitConclusion}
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
          )}
        </div>
      </div>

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
                      <span className="text-[10px] text-slate-600">{review.reviewedAt}</span>
                    </div>
                  </div>

                  {isExpanded && (
                    <div className="px-3.5 pb-4 pt-2 border-t border-slate-700/40 space-y-3">
                      <div className="grid grid-cols-3 gap-3 pt-2">
                        <div className="p-3 rounded-lg bg-slate-800/40">
                          <p className="text-[10px] text-slate-500 mb-1">话题数据</p>
                          <p className="text-xs text-slate-300">
                            热度 {review.originalHeat} → {review.currentHeat}
                            <span className={cn(
                              'ml-1.5',
                              review.heatChangePercent < -20
                                ? 'text-emerald-400'
                                : review.heatChangePercent > 20
                                ? 'text-red-400'
                                : 'text-slate-400'
                            )}>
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
                        </div>
                        <div className="p-3 rounded-lg bg-slate-800/40">
                          <p className="text-[10px] text-slate-500 mb-1">复盘时间</p>
                          <p className="text-xs text-slate-300">
                            {review.reviewedAt}
                          </p>
                          <p className="text-xs text-slate-400 mt-0.5">
                            {review.reviewedBy}
                          </p>
                        </div>
                      </div>

                      <div className="p-4 rounded-lg bg-gradient-to-br from-slate-800/60 to-slate-800/30 border border-slate-700/50">
                        <p className="text-[10px] text-slate-500 mb-2 flex items-center gap-1.5">
                          <PenLine className="w-3 h-3 text-purple-400" />
                          复盘结论
                        </p>
                        <p className="text-sm text-slate-300 leading-relaxed whitespace-pre-wrap">
                          {review.conclusion}
                        </p>
                      </div>

                      <div className="flex items-center justify-end pt-1">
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
