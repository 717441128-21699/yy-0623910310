export type RiskLevel = 'high' | 'medium' | 'low';

export type TopicStatus = 'pending' | 'processing' | 'resolved' | 'closed';

export type SentimentType = 'positive' | 'neutral' | 'negative';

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
  count: number;
  positive: number;
  neutral: number;
  negative: number;
}

export interface ActionRecord {
  id: string;
  topicId: string;
  action: string;
  note: string;
  operator: string;
  createdAt: string;
  status: TopicStatus;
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
  topDemands: { keyword: string; count: number }[];
  actionHistory: ActionRecord[];
}

export interface FilterOptions {
  game: string;
  server: string;
  version: string;
  keyword: string;
  riskLevel: RiskLevel | 'all';
  status: TopicStatus | 'all';
}

export interface GameOption {
  id: string;
  name: string;
  servers: string[];
  versions: string[];
}
