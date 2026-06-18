import { useState } from 'react';
import {
  Headphones,
  Users,
  Megaphone,
  Eye,
  Send,
  Clock,
  User,
  CheckCircle,
} from 'lucide-react';
import type { ActionRecord, TopicStatus } from '@/types';
import { getStatusText, getStatusColor, cn } from '@/utils/format';

interface ActionPanelProps {
  topicId: string;
  currentStatus: TopicStatus;
  actionHistory: ActionRecord[];
  onSubmitAction: (action: string, note: string, status: TopicStatus) => void;
}

const actionOptions = [
  { value: 'transfer_cs', label: '转给客服', icon: Headphones, color: 'text-blue-400 bg-blue-500/10 hover:bg-blue-500/20 border-blue-500/30' },
  { value: 'sync_planner', label: '同步策划', icon: Users, color: 'text-purple-400 bg-purple-500/10 hover:bg-purple-500/20 border-purple-500/30' },
  { value: 'publish_notice', label: '发布公告', icon: Megaphone, color: 'text-amber-400 bg-amber-500/10 hover:bg-amber-500/20 border-amber-500/30' },
  { value: 'keep_watching', label: '继续观察', icon: Eye, color: 'text-emerald-400 bg-emerald-500/10 hover:bg-emerald-500/20 border-emerald-500/30' },
];

const statusMap: Record<string, TopicStatus> = {
  transfer_cs: 'processing',
  sync_planner: 'processing',
  publish_notice: 'resolved',
  keep_watching: 'pending',
};

export const ActionPanel = ({
  topicId,
  currentStatus,
  actionHistory,
  onSubmitAction,
}: ActionPanelProps) => {
  const [selectedAction, setSelectedAction] = useState<string | null>(null);
  const [note, setNote] = useState('');

  const handleSubmit = () => {
    if (!selectedAction) return;
    const newStatus = statusMap[selectedAction] || 'processing';
    onSubmitAction(selectedAction, note, newStatus);
    setSelectedAction(null);
    setNote('');
  };

  const getActionLabel = (action: string) => {
    return actionOptions.find((o) => o.value === action)?.label || action;
  };

  const getActionIcon = (action: string) => {
    const Option = actionOptions.find((o) => o.value === action);
    return Option?.icon || Eye;
  };

  return (
    <div className="space-y-5">
      <div>
        <h4 className="text-sm font-medium text-slate-200 mb-3">处置动作</h4>
        <div className="grid grid-cols-2 gap-2">
          {actionOptions.map((option) => {
            const Icon = option.icon;
            return (
              <button
                key={option.value}
                onClick={() => setSelectedAction(option.value)}
                className={cn(
                  'flex items-center gap-2 px-3 py-2.5 rounded-lg border text-sm font-medium transition-all',
                  option.color,
                  selectedAction === option.value
                    ? 'ring-2 ring-offset-2 ring-offset-slate-800 ring-blue-500/50 scale-[1.02]'
                    : ''
                )}
              >
                <Icon className="w-4 h-4" />
                <span>{option.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <h4 className="text-sm font-medium text-slate-200 mb-2">处置备注</h4>
        <textarea
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="请填写处置备注..."
          className="w-full h-24 px-3 py-2.5 rounded-lg bg-slate-800/60 border border-slate-700/50 text-sm text-slate-200 placeholder:text-slate-500 focus:outline-none focus:border-blue-500/50 focus:ring-1 focus:ring-blue-500/30 resize-none transition-all"
        />
      </div>

      <button
        onClick={handleSubmit}
        disabled={!selectedAction}
        className={cn(
          'w-full flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-medium transition-all',
          selectedAction
            ? 'bg-blue-500 hover:bg-blue-400 text-white shadow-lg shadow-blue-500/25'
            : 'bg-slate-700/50 text-slate-500 cursor-not-allowed'
        )}
      >
        <Send className="w-4 h-4" />
        <span>提交处置</span>
      </button>

      <div>
        <h4 className="text-sm font-medium text-slate-200 mb-3">处置历史</h4>
        {actionHistory.length === 0 ? (
          <div className="text-center py-6 text-sm text-slate-500">
            <Clock className="w-8 h-8 mx-auto mb-2 opacity-50" />
            <p>暂无处置记录</p>
          </div>
        ) : (
          <div className="space-y-3">
            {actionHistory.map((record, index) => {
              const IconComp = getActionIcon(record.action);
              return (
                <div
                  key={record.id}
                  className="relative pl-6 pb-3 border-l border-slate-700/50 last:border-0 last:pb-0"
                >
                  <div className="absolute -left-[7px] top-0 w-3.5 h-3.5 rounded-full bg-slate-800 border-2 border-blue-500/50" />
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2">
                      <span
                        className={cn(
                          'flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-md',
                          'bg-blue-500/10 text-blue-400'
                        )}
                      >
                        <IconComp className="w-3 h-3" />
                        {getActionLabel(record.action)}
                      </span>
                      <span
                        className={cn(
                          'text-xs px-2 py-0.5 rounded-md border',
                          'bg-slate-700/30 border-slate-600/30',
                          getStatusColor(record.status)
                        )}
                      >
                        {getStatusText(record.status)}
                      </span>
                    </div>
                    {record.note && (
                      <p className="text-sm text-slate-300">{record.note}</p>
                    )}
                    <div className="flex items-center gap-3 text-xs text-slate-500">
                      <span className="flex items-center gap-1">
                        <User className="w-3 h-3" />
                        {record.operator}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {record.createdAt}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
