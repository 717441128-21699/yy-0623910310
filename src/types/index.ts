export type RiskLevel = 'high' | 'medium' | 'low';

export type TopicStatus = 'pending' | 'processing' | 'resolved' | 'closed';

export type SentimentType = 'positive' | 'neutral' | 'negative';

export type CoolingTrend = 'cooling' | 'rising' | 'stable';

export interface PriorityReason {
  type: 'heat' | 'negative' | 'spread' | 'status';
  label: string;
  value: string;
  score: number;
}

export interface Post {
  id: string;
  title: string;
  content: string;
  author: string;
  platform: string;
  createdAt: string;
  likes: number;
  comments: number;
  sentiment: SentimentType;
}

export interface CommentTrend {
  time: string;
  timeLabel?: string;
  count: number;
  positive: number;
  neutral: number;
  negative: number;
  isAbnormal?: boolean;
  isTurningPoint?: boolean;
}

export interface ActionRecord {
  id: string;
  topicId: string;
  action: string;
  actionLabel?: string;
  note: string;
  operator: string;
  createdAt: string;
  status: TopicStatus;
}

export interface HandoverRecord {
  id: string;
  topicId: string;
  content: string;
  focusPoints: string[];
  operator: string;
  nextOperator?: string;
  createdAt: string;
}

export interface DailyTrackingData {
  day: number;
  date: string;
  heat: number;
  negativeRatio: number;
  commentCount: number;
  trend: 'cooling' | 'rising' | 'stable';
  conclusion?: string;
  recordedAt: string;
  recordedBy: string;
}

export type TodoSource = 'high_priority' | 'unhandled' | 'review_rising';

export interface TodoQueueItem {
  id: string;
  topicId: string;
  topic: Topic;
  source: TodoSource;
  sourceLabel: string;
  priority: number;
  addedAt: string;
}

export interface Topic {
  id: string;
  title: string;
  game: string;
  server: string;
  version: string;
  tags: string[];
  heat: number;
  negativeRatio: number;
  spreadSpeed: number;
  postCount: number;
  commentCount: number;
  riskLevel: RiskLevel;
  status: TopicStatus;
  firstPostAt: string;
  lastActiveAt: string;
  representativePost: Post;
  trend: CommentTrend[];
  trend7d: CommentTrend[];
  topDemands: { keyword: string; count: number }[];
  actionHistory: ActionRecord[];
  handoverHistory: HandoverRecord[];
  priorityScore?: number;
  priorityReasons?: PriorityReason[];
}

export interface FilterOptions {
  game: string;
  server: string;
  version: string;
  keyword: string;
  riskLevel: RiskLevel | 'all';
  status: TopicStatus | 'all';
  viewMode: 'group' | 'priority';
}

export interface GameOption {
  id: string;
  name: string;
  servers: string[];
  versions: string[];
}

export interface ReviewEntry {
  id: string;
  topicId: string;
  topicSnapshot: Topic;
  coolingTrend: CoolingTrend;
  secondaryFermentation: boolean;
  conclusion: string;
  reviewedBy: string;
  reviewedAt: string;
  createdAt: string;
  isReviewed: boolean;
  originalHeat: number;
  currentHeat: number;
  heatChangePercent: number;
  dailyTracking: DailyTrackingData[];
  lastActionSyncedAt?: string;
}
