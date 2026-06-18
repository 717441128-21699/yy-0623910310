import type { RiskLevel, TopicStatus } from '@/types';

export const formatNumber = (num: number): string => {
  if (num >= 10000) {
    return (num / 10000).toFixed(1) + 'w';
  }
  if (num >= 1000) {
    return (num / 1000).toFixed(1) + 'k';
  }
  return num.toString();
};

export const formatTime = (timeStr: string): string => {
  const date = new Date(timeStr);
  const now = new Date();
  const diff = now.getTime() - date.getTime();
  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);

  if (minutes < 1) return '刚刚';
  if (minutes < 60) return `${minutes}分钟前`;
  if (hours < 24) return `${hours}小时前`;
  if (days < 7) return `${days}天前`;
  return timeStr.slice(5, 16);
};

export const getRiskLevelText = (level: RiskLevel): string => {
  const map: Record<RiskLevel, string> = {
    high: '高风险',
    medium: '中风险',
    low: '低风险',
  };
  return map[level];
};

export const getRiskLevelColor = (level: RiskLevel): string => {
  const map: Record<RiskLevel, string> = {
    high: 'text-red-400',
    medium: 'text-amber-400',
    low: 'text-emerald-400',
  };
  return map[level];
};

export const getRiskLevelBgColor = (level: RiskLevel): string => {
  const map: Record<RiskLevel, string> = {
    high: 'bg-red-500/10 border-red-500/30',
    medium: 'bg-amber-500/10 border-amber-500/30',
    low: 'bg-emerald-500/10 border-emerald-500/30',
  };
  return map[level];
};

export const getStatusText = (status: TopicStatus): string => {
  const map: Record<TopicStatus, string> = {
    pending: '待处理',
    processing: '处理中',
    resolved: '已解决',
    closed: '已关闭',
  };
  return map[status];
};

export const getStatusColor = (status: TopicStatus): string => {
  const map: Record<TopicStatus, string> = {
    pending: 'text-slate-400',
    processing: 'text-blue-400',
    resolved: 'text-emerald-400',
    closed: 'text-slate-500',
  };
  return map[status];
};

export const getStatusBgColor = (status: TopicStatus): string => {
  const map: Record<TopicStatus, string> = {
    pending: 'bg-slate-500/10 border-slate-500/30',
    processing: 'bg-blue-500/10 border-blue-500/30',
    resolved: 'bg-emerald-500/10 border-emerald-500/30',
    closed: 'bg-slate-600/10 border-slate-600/30',
  };
  return map[status];
};

export const getTagColor = (tag: string): string => {
  const tagColors: Record<string, string> = {
    '充值争议': 'bg-red-500/15 text-red-400 border-red-500/20',
    '平衡性抱怨': 'bg-amber-500/15 text-amber-400 border-amber-500/20',
    '外挂举报': 'bg-purple-500/15 text-purple-400 border-purple-500/20',
    '服务器问题': 'bg-orange-500/15 text-orange-400 border-orange-500/20',
    '版本活动': 'bg-blue-500/15 text-blue-400 border-blue-500/20',
    '好评反馈': 'bg-emerald-500/15 text-emerald-400 border-emerald-500/20',
    '功能建议': 'bg-cyan-500/15 text-cyan-400 border-cyan-500/20',
    '客服问题': 'bg-pink-500/15 text-pink-400 border-pink-500/20',
    '奖励争议': 'bg-yellow-500/15 text-yellow-400 border-yellow-500/20',
    '抽卡概率': 'bg-red-400/15 text-red-300 border-red-400/20',
    '职业平衡': 'bg-amber-400/15 text-amber-300 border-amber-400/20',
    'PVP': 'bg-indigo-500/15 text-indigo-400 border-indigo-500/20',
    '剧情': 'bg-teal-500/15 text-teal-400 border-teal-500/20',
    '社交系统': 'bg-sky-500/15 text-sky-400 border-sky-500/20',
    '赛季结算': 'bg-violet-500/15 text-violet-400 border-violet-500/20',
    '违规行为': 'bg-rose-500/15 text-rose-400 border-rose-500/20',
    '账号安全': 'bg-fuchsia-500/15 text-fuchsia-400 border-fuchsia-500/20',
    '技术故障': 'bg-orange-400/15 text-orange-300 border-orange-400/20',
    '登录异常': 'bg-red-300/15 text-red-200 border-red-300/20',
    '玩家反馈': 'bg-emerald-400/15 text-emerald-300 border-emerald-400/20',
    '玩家诉求': 'bg-blue-400/15 text-blue-300 border-blue-400/20',
  };
  return tagColors[tag] || 'bg-slate-500/15 text-slate-400 border-slate-500/20';
};

export const cn = (...classes: (string | false | undefined | null)[]): string => {
  return classes.filter(Boolean).join(' ');
};
