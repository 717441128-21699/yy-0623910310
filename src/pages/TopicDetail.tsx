import { useParams, useNavigate } from 'react-router-dom';
import { useState, useMemo } from 'react';
import {
  ArrowLeft,
  AlertTriangle,
  Flame,
  MessageSquare,
  Clock,
  Share2,
  Bookmark,
  ThumbsUp,
  User,
  Globe,
  TrendingUp,
  Sparkles,
  BarChart3,
  CalendarRange,
} from 'lucide-react';
import { useTopicStore } from '@/store/useTopicStore';
import { TrendChart } from '@/components/TrendChart';
import { SentimentRing } from '@/components/SentimentRing';
import { HeatBar } from '@/components/HeatBar';
import { TagCloud } from '@/components/TagCloud';
import { ActionPanel } from '@/components/ActionPanel';
import { HandoverPanel } from '@/components/HandoverPanel';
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
import type { TopicStatus } from '@/types';

type TrendRange = '24h' | '7d';

export const TopicDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { getTopicById, addActionRecord, createReviewEntry } = useTopicStore();
  const [trendRange, setTrendRange] = useState<TrendRange>('24h');

  const topic = getTopicById(id || '');

  if (!topic) {
    return (
      <div className="text-center py-16">
        <p className="text-slate-400">话题不存在</p>
        <button
          onClick={() => navigate('/')}
          className="mt-4 px-4 py-2 text-sm text-blue-400 hover:text-blue-300"
        >
          返回首页
        </button>
      </div>
    );
  }

  const positiveCount = Math.round(
    topic.commentCount * (1 - topic.negativeRatio / 100) * 0.4
  );
  const neutralCount = Math.round(
    topic.commentCount * (1 - topic.negativeRatio / 100) * 0.6
  );
  const negativeCount = Math.round(topic.commentCount * (topic.negativeRatio / 100));

  const trendData = useMemo(() => {
    const data = trendRange === '24h' ? topic.trend : topic.trend7d || topic.trend;
    return data.map((d) => ({
      ...d,
      timeLabel: d.timeLabel || d.time,
    }));
  }, [topic, trendRange]);

  const abnormalCount = useMemo(() => {
    return trendData.filter((d) => d.isAbnormal || d.isTurningPoint).length;
  }, [trendData]);

  const handleSubmitAction = (
    action: string,
    note: string,
    status: TopicStatus
  ) => {
    addActionRecord(topic.id, {
      action,
      note,
      operator: '张运营',
      status,
    });
    createReviewEntry(topic.id);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate('/')}
            className="flex items-center gap-1 text-sm text-slate-400 hover:text-slate-200 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>返回</span>
          </button>
          <div className="h-4 w-px bg-slate-700" />
          <div className="flex items-center gap-2">
            <span className="text-sm text-slate-500">{topic.game}</span>
            <span className="text-slate-600">/</span>
            <span className="text-sm text-slate-500">{topic.server}</span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm text-slate-400 hover:text-slate-200 hover:bg-slate-800/50 transition-all">
            <Share2 className="w-4 h-4" />
            <span>分享</span>
          </button>
          <button className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm text-slate-400 hover:text-slate-200 hover:bg-slate-800/50 transition-all">
            <Bookmark className="w-4 h-4" />
            <span>收藏</span>
          </button>
        </div>
      </div>

      <div className="relative overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/50 backdrop-blur-sm p-6">
        {topic.riskLevel === 'high' && (
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-red-600 via-red-400 to-red-600" />
        )}
        {topic.riskLevel === 'medium' && (
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-amber-600 via-amber-400 to-amber-600" />
        )}

        <div className="flex items-start justify-between gap-6">
          <div className="flex-1 space-y-4">
            <div className="flex items-center gap-3 flex-wrap">
              <span
                className={cn(
                  'px-3 py-1 rounded-full text-xs font-medium border',
                  getRiskLevelBgColor(topic.riskLevel),
                  getRiskLevelColor(topic.riskLevel)
                )}
              >
                <span className="flex items-center gap-1.5">
                  <AlertTriangle className="w-3.5 h-3.5" />
                  {getRiskLevelText(topic.riskLevel)}
                </span>
              </span>
              <span
                className={cn(
                  'px-3 py-1 rounded-full text-xs font-medium border',
                  getStatusBgColor(topic.status),
                  getStatusColor(topic.status)
                )}
              >
                {getStatusText(topic.status)}
              </span>
              {topic.tags.map((tag) => (
                <span
                  key={tag}
                  className={cn(
                    'px-2.5 py-1 rounded-full text-xs border',
                    getTagColor(tag)
                  )}
                >
                  {tag}
                </span>
              ))}
            </div>

            <h1 className="text-2xl font-bold text-white leading-tight">
              {topic.title}
            </h1>

            <div className="flex items-center gap-6 text-sm text-slate-400">
              <span className="flex items-center gap-1.5">
                <Flame className="w-4 h-4 text-orange-400" />
                热度
                <span className="font-mono font-bold text-orange-400">
                  {topic.heat}
                </span>
              </span>
              <span className="flex items-center gap-1.5">
                <MessageSquare className="w-4 h-4" />
                评论
                <span className="font-mono font-bold text-slate-200">
                  {formatNumber(topic.commentCount)}
                </span>
              </span>
              <span className="flex items-center gap-1.5">
                <TrendingUp className="w-4 h-4 text-blue-400" />
                传播速度
                <span className="font-mono font-bold text-blue-400">
                  {topic.spreadSpeed}
                </span>
              </span>
              <span className="flex items-center gap-1.5">
                <Clock className="w-4 h-4" />
                {formatTime(topic.lastActiveAt)}
              </span>
            </div>
          </div>

          <SentimentRing
            positive={positiveCount}
            neutral={neutralCount}
            negative={negativeCount}
            size={100}
            strokeWidth={10}
          />
        </div>
      </div>

      <div className="grid grid-cols-3 gap-6">
        <div className="col-span-2 space-y-6">
          <div className="rounded-xl border border-slate-800 bg-slate-900/50 backdrop-blur-sm p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-semibold text-slate-200">代表性原帖</h3>
              <span className="text-xs text-slate-500">
                来自 {topic.representativePost.platform}
              </span>
            </div>

            <div className="bg-slate-800/40 rounded-lg p-4 border border-slate-700/50">
              <div className="flex items-start gap-3 mb-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center flex-shrink-0">
                  <User className="w-5 h-5 text-white" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-slate-200">
                      {topic.representativePost.author}
                    </span>
                    <span
                      className={cn(
                        'px-1.5 py-0.5 rounded text-[10px]',
                        topic.representativePost.sentiment === 'negative'
                          ? 'bg-red-500/20 text-red-400'
                          : topic.representativePost.sentiment === 'positive'
                          ? 'bg-emerald-500/20 text-emerald-400'
                          : 'bg-slate-500/20 text-slate-400'
                      )}
                    >
                      {topic.representativePost.sentiment === 'negative'
                        ? '负面'
                        : topic.representativePost.sentiment === 'positive'
                        ? '正面'
                        : '中性'}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 mt-0.5 text-xs text-slate-500">
                    <span className="flex items-center gap-1">
                      <Globe className="w-3 h-3" />
                      {topic.representativePost.platform}
                    </span>
                    <span>·</span>
                    <span>{topic.representativePost.createdAt}</span>
                  </div>
                </div>
              </div>

              <h4 className="font-medium text-slate-100 mb-2">
                {topic.representativePost.title}
              </h4>
              <p className="text-sm text-slate-300 leading-relaxed">
                {topic.representativePost.content}
              </p>

              <div className="flex items-center gap-4 mt-4 pt-3 border-t border-slate-700/50 text-xs text-slate-500">
                <span className="flex items-center gap-1">
                  <ThumbsUp className="w-3.5 h-3.5" />
                  {formatNumber(topic.representativePost.likes)}
                </span>
                <span className="flex items-center gap-1">
                  <MessageSquare className="w-3.5 h-3.5" />
                  {formatNumber(topic.representativePost.comments)}
                </span>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-900/50 backdrop-blur-sm p-5">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-semibold text-slate-200">评论走向</h3>
                {abnormalCount > 0 && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium bg-orange-500/15 text-orange-400 border border-orange-500/25">
                    <AlertTriangle className="w-3 h-3" />
                    {abnormalCount} 个异常时段
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2 bg-slate-800/40 rounded-lg p-0.5 border border-slate-700/50">
                <button
                  onClick={() => setTrendRange('24h')}
                  className={cn(
                    'flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-all',
                    trendRange === '24h'
                      ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-700/50'
                  )}
                >
                  <BarChart3 className="w-3.5 h-3.5" />
                  24小时
                </button>
                <button
                  onClick={() => setTrendRange('7d')}
                  className={cn(
                    'flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-all',
                    trendRange === '7d'
                      ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-700/50'
                  )}
                >
                  <CalendarRange className="w-3.5 h-3.5" />
                  7天
                </button>
              </div>
            </div>
            <TrendChart
              data={trendData}
              variant="sentiment"
              height={280}
              showAbnormalMarkers={true}
              showAbnormalList={true}
            />
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-900/50 backdrop-blur-sm p-5">
            <div className="flex items-center gap-2 mb-4">
              <Sparkles className="w-4 h-4 text-purple-400" />
              <h3 className="text-sm font-semibold text-slate-200">高频玩家诉求</h3>
            </div>

            <div className="grid grid-cols-2 gap-6">
              <div>
                <p className="text-xs text-slate-500 mb-3">关键词云</p>
                <TagCloud tags={topic.topDemands} />
              </div>
              <div>
                <p className="text-xs text-slate-500 mb-3">诉求排行</p>
                <div className="space-y-2">
                  {topic.topDemands.slice(0, 5).map((demand, index) => (
                    <div
                      key={demand.keyword}
                      className="flex items-center gap-3"
                    >
                      <span
                        className={cn(
                          'w-5 h-5 rounded flex items-center justify-center text-xs font-bold',
                          index === 0
                            ? 'bg-amber-500/20 text-amber-400'
                            : index === 1
                            ? 'bg-slate-500/20 text-slate-300'
                            : index === 2
                            ? 'bg-orange-500/20 text-orange-400'
                            : 'bg-slate-700/50 text-slate-500'
                        )}
                      >
                        {index + 1}
                      </span>
                      <span className="text-sm text-slate-300 flex-1">
                        {demand.keyword}
                      </span>
                      <span className="text-xs font-mono text-slate-500">
                        {demand.count}次
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="rounded-xl border border-slate-800 bg-slate-900/50 backdrop-blur-sm p-5">
            <h3 className="text-sm font-semibold text-slate-200 mb-4">话题数据</h3>
            <div className="space-y-4">
              <HeatBar value={topic.heat} label="热度指数" size="md" color="red" />
              <HeatBar
                value={topic.negativeRatio}
                label="负面占比"
                size="md"
                color="amber"
              />
              <HeatBar
                value={topic.spreadSpeed}
                label="传播速度"
                size="md"
                color="blue"
              />
            </div>

            <div className="grid grid-cols-2 gap-3 mt-5 pt-4 border-t border-slate-700/50">
              <div className="text-center p-3 rounded-lg bg-slate-800/40">
                <p className="text-xl font-bold font-mono text-slate-200">
                  {formatNumber(topic.postCount)}
                </p>
                <p className="text-xs text-slate-500 mt-1">相关帖子</p>
              </div>
              <div className="text-center p-3 rounded-lg bg-slate-800/40">
                <p className="text-xl font-bold font-mono text-slate-200">
                  {formatNumber(topic.commentCount)}
                </p>
                <p className="text-xs text-slate-500 mt-1">评论总数</p>
              </div>
            </div>

            <div className="mt-4 pt-4 border-t border-slate-700/50 text-xs text-slate-500 space-y-1.5">
              <div className="flex justify-between">
                <span>首帖时间</span>
                <span>{topic.firstPostAt}</span>
              </div>
              <div className="flex justify-between">
                <span>最后活跃</span>
                <span>{topic.lastActiveAt}</span>
              </div>
              <div className="flex justify-between">
                <span>相关版本</span>
                <span className="text-slate-400">{topic.version}</span>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-900/50 backdrop-blur-sm p-5">
            <h3 className="text-sm font-semibold text-slate-200 mb-4">处置操作</h3>
            <ActionPanel
              topicId={topic.id}
              currentStatus={topic.status}
              actionHistory={topic.actionHistory}
              onSubmitAction={handleSubmitAction}
            />
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-900/50 backdrop-blur-sm p-5">
            <h3 className="text-sm font-semibold text-slate-200 mb-4">协作交接</h3>
            <HandoverPanel topicId={topic.id} />
          </div>
        </div>
      </div>
    </div>
  );
};
