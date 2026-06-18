import { useState } from 'react';
import {
  RefreshCw,
  User,
  Clock,
  Plus,
  Send,
  Target,
  MessageSquare,
  CheckCircle,
  AlertCircle,
  ArrowRight,
  History,
} from 'lucide-react';
import { useTopicStore } from '@/store/useTopicStore';
import { cn } from '@/utils/format';
import type { HandoverRecord } from '@/types';

interface HandoverPanelProps {
  topicId: string;
  className?: string;
}

const focusSuggestions = [
  '监控热度变化',
  '等待官方回应',
  '准备公告模板',
  '跨平台追踪',
  '联系策划跟进',
  '检查补偿发放',
  '收集玩家反馈',
  '评估负面影响',
];

export const HandoverPanel = ({ topicId, className }: HandoverPanelProps) => {
  const { getTopicById, addHandoverRecord, getLatestHandover } = useTopicStore();
  const topic = getTopicById(topicId);
  const latestHandover = getLatestHandover(topicId);

  const [content, setContent] = useState('');
  const [selectedFocus, setSelectedFocus] = useState<string[]>([]);
  const [nextOperator, setNextOperator] = useState('');
  const [showForm, setShowForm] = useState(false);

  if (!topic) return null;

  const toggleFocus = (f: string) => {
    if (selectedFocus.includes(f)) {
      setSelectedFocus(selectedFocus.filter((x) => x !== f));
    } else if (selectedFocus.length < 5) {
      setSelectedFocus([...selectedFocus, f]);
    }
  };

  const handleSubmit = () => {
    if (!content.trim()) return;
    addHandoverRecord(topicId, {
      content: content.trim(),
      focusPoints: selectedFocus,
      operator: '张运营',
      nextOperator: nextOperator.trim() || undefined,
    });
    setContent('');
    setSelectedFocus([]);
    setNextOperator('');
    setShowForm(false);
  };

  const formatTime = (timeStr: string) => {
    const parts = timeStr.split(' ');
    return parts.length >= 2 ? `${parts[0].slice(5)} ${parts[1].slice(0, 5)}` : timeStr;
  };

  const handoverHistory = topic.handoverHistory || [];
  const recentHandovers = [...handoverHistory].reverse().slice(0, 5);

  return (
    <div className={cn('space-y-4', className)}>
      {latestHandover && (
        <div className="relative overflow-hidden rounded-xl border border-amber-500/20 bg-gradient-to-br from-amber-500/5 to-orange-500/5 p-4">
          <div className="absolute top-0 right-0 w-20 h-20 opacity-5">
            <RefreshCw className="w-full h-full text-amber-400" />
          </div>
          <div className="flex items-center gap-2 mb-3">
            <div className="w-7 h-7 rounded-lg bg-amber-500/15 flex items-center justify-center">
              <RefreshCw className="w-4 h-4 text-amber-400" />
            </div>
            <span className="text-xs font-semibold text-amber-400">最近交接</span>
            <span className="text-[10px] text-amber-500/60 ml-auto flex items-center gap-1">
              <Clock className="w-3 h-3" />
              {formatTime(latestHandover.createdAt)}
            </span>
          </div>
          <p className="text-sm text-slate-200 leading-relaxed mb-3">
            {latestHandover.content}
          </p>
          {latestHandover.focusPoints.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mb-3">
              {latestHandover.focusPoints.map((fp, idx) => (
                <span
                  key={idx}
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] bg-amber-500/10 text-amber-300 border border-amber-500/20"
                >
                  <Target className="w-3 h-3" />
                  {fp}
                </span>
              ))}
            </div>
          )}
          <div className="flex items-center justify-between text-[10px] text-slate-500">
            <span className="flex items-center gap-1">
              <User className="w-3 h-3" />
              交接人：{latestHandover.operator}
            </span>
            {latestHandover.nextOperator && (
              <span className="flex items-center gap-1 text-amber-400">
                <ArrowRight className="w-3 h-3" />
                接班：{latestHandover.nextOperator}
              </span>
            )}
          </div>
        </div>
      )}

      {!showForm ? (
        <button
          onClick={() => setShowForm(true)}
          className="w-full flex items-center justify-center gap-2 p-3 rounded-xl border border-dashed border-slate-600/50 text-sm text-slate-400 hover:border-blue-500/40 hover:text-blue-400 hover:bg-blue-500/5 transition-all"
        >
          <Plus className="w-4 h-4" />
          写交接备注
        </button>
      ) : (
        <div className="space-y-3 p-4 rounded-xl border border-blue-500/20 bg-blue-500/5">
          <div className="flex items-center gap-2">
            <MessageSquare className="w-4 h-4 text-blue-400" />
            <span className="text-xs font-semibold text-blue-400">填写交接备注</span>
          </div>

          <div>
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value.slice(0, 300))}
              placeholder="描述当前状态、关键信息、需要下一班关注的事项..."
              className="w-full h-20 px-3 py-2 rounded-lg text-sm text-slate-200 resize-none bg-slate-800/50 border border-slate-700/50 placeholder:text-slate-500 focus:outline-none focus:border-blue-500/40 focus:ring-2 focus:ring-blue-500/10"
            />
            <div className="text-right text-[10px] text-slate-500 mt-1">
              {content.length}/300
            </div>
          </div>

          <div>
            <p className="text-[10px] text-slate-500 mb-2 flex items-center gap-1">
              <Target className="w-3 h-3" />
              下一班关注点（最多5个）
            </p>
            <div className="flex flex-wrap gap-1.5">
              {focusSuggestions.map((f) => (
                <button
                  key={f}
                  onClick={() => toggleFocus(f)}
                  className={cn(
                    'px-2 py-0.5 rounded-md text-[10px] border transition-all',
                    selectedFocus.includes(f)
                      ? 'bg-blue-500/15 text-blue-400 border-blue-500/30'
                      : 'bg-slate-800/50 text-slate-500 border-slate-700/50 hover:border-slate-600/60 hover:text-slate-300'
                  )}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="text-[10px] text-slate-500 mb-1.5">指定接班（可选）</p>
            <input
              type="text"
              value={nextOperator}
              onChange={(e) => setNextOperator(e.target.value.slice(0, 10))}
              placeholder="如：李运营"
              className="w-full px-3 py-1.5 rounded-lg text-sm text-slate-200 bg-slate-800/50 border border-slate-700/50 placeholder:text-slate-500 focus:outline-none focus:border-blue-500/40 focus:ring-2 focus:ring-blue-500/10"
            />
          </div>

          <div className="flex items-center gap-2 pt-2">
            <button
              onClick={handleSubmit}
              disabled={!content.trim()}
              className={cn(
                'flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-all',
                content.trim()
                  ? 'bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-400 hover:to-cyan-400 text-white shadow-lg shadow-blue-500/20'
                  : 'bg-slate-700/50 text-slate-500 cursor-not-allowed'
              )}
            >
              <Send className="w-4 h-4" />
              提交交接
            </button>
            <button
              onClick={() => {
                setShowForm(false);
                setContent('');
                setSelectedFocus([]);
              }}
              className="px-3 py-2 rounded-lg text-sm text-slate-400 hover:text-slate-200 hover:bg-slate-700/50 transition-all"
            >
              取消
            </button>
          </div>
        </div>
      )}

      {recentHandovers.length > 1 && (
        <div className="pt-3 border-t border-slate-700/50">
          <p className="text-[10px] text-slate-500 mb-2 flex items-center gap-1">
            <History className="w-3 h-3" />
            历史交接
          </p>
          <div className="space-y-2">
            {recentHandovers.slice(1).map((ho, idx) => (
              <HandoverItem key={ho.id} record={ho} index={idx} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

const HandoverItem = ({ record, index }: { record: HandoverRecord; index: number }) => {
  const [expanded, setExpanded] = useState(false);
  return (
    <div
      onClick={() => setExpanded(!expanded)}
      className="p-2.5 rounded-lg bg-slate-800/30 border border-slate-700/30 cursor-pointer hover:bg-slate-800/50 transition-all"
    >
      <div className="flex items-center justify-between text-[10px] text-slate-500 mb-1">
        <span className="flex items-center gap-1">
          <User className="w-3 h-3" />
          {record.operator}
        </span>
        <span>{record.createdAt}</span>
      </div>
      <p
        className={cn(
          'text-xs text-slate-400 transition-all',
          !expanded && 'line-clamp-2'
        )}
      >
        {record.content}
      </p>
      {expanded && record.focusPoints.length > 0 && (
        <div className="flex flex-wrap gap-1 mt-2">
          {record.focusPoints.map((fp, i) => (
            <span
              key={i}
              className="px-1.5 py-0.5 rounded text-[9px] bg-slate-700/50 text-slate-400"
            >
              {fp}
            </span>
          ))}
        </div>
      )}
    </div>
  );
};
