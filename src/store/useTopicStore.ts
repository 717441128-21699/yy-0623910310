import { create } from 'zustand';
import type {
  Topic,
  FilterOptions,
  ActionRecord,
  TopicStatus,
  ReviewEntry,
  CoolingTrend,
  PriorityReason,
} from '@/types';
import { mockTopics, mockReviewEntries, actionOptions } from '@/data/mockData';

const STORAGE_KEY_TOPICS = 'opinion_monitor_topics_v1';
const STORAGE_KEY_REVIEWS = 'opinion_monitor_reviews_v1';
const STORAGE_KEY_FILTERS = 'opinion_monitor_filters_v1';

const loadFromStorage = <T>(key: string, fallback: T): T => {
  try {
    const raw = localStorage.getItem(key);
    if (raw) return JSON.parse(raw);
  } catch (e) {
    console.warn('Load storage failed:', key, e);
  }
  return fallback;
};

const saveToStorage = <T>(key: string, value: T) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    console.warn('Save storage failed:', key, e);
  }
};

type PriorityResult = { score: number; reasons: PriorityReason[] };

const computePriority = (topic: Topic): PriorityResult => {
  const reasons: PriorityReason[] = [];
  let score = 0;

  if (topic.heat >= 80) {
    score += topic.heat * 0.4;
    reasons.push({
      type: 'heat',
      label: '热度极高',
      value: `${topic.heat}`,
      score: Math.round(topic.heat * 0.4),
    });
  } else if (topic.heat >= 60) {
    score += topic.heat * 0.3;
    reasons.push({
      type: 'heat',
      label: '热度较高',
      value: `${topic.heat}`,
      score: Math.round(topic.heat * 0.3),
    });
  }

  if (topic.negativeRatio >= 70) {
    score += topic.negativeRatio * 0.35;
    reasons.push({
      type: 'negative',
      label: '负面占比高',
      value: `${topic.negativeRatio}%`,
      score: Math.round(topic.negativeRatio * 0.35),
    });
  } else if (topic.negativeRatio >= 50) {
    score += topic.negativeRatio * 0.25;
    reasons.push({
      type: 'negative',
      label: '负面占比偏高',
      value: `${topic.negativeRatio}%`,
      score: Math.round(topic.negativeRatio * 0.25),
    });
  }

  if (topic.spreadSpeed >= 70) {
    score += topic.spreadSpeed * 0.25;
    reasons.push({
      type: 'spread',
      label: '传播速度快',
      value: `${topic.spreadSpeed}`,
      score: Math.round(topic.spreadSpeed * 0.25),
    });
  }

  if (topic.status === 'pending') {
    score += 15;
    reasons.push({
      type: 'status',
      label: '尚未处置',
      value: '待处理',
      score: 15,
    });
  } else if (topic.status === 'processing') {
    score += 5;
    reasons.push({
      type: 'status',
      label: '处置中',
      value: '处理中',
      score: 5,
    });
  }

  return { score, reasons };
};

const enrichTopic = (t: Topic): Topic => {
  const { score, reasons } = computePriority(t);
  return {
    ...t,
    priorityScore: score,
    priorityReasons: reasons,
  };
};

const initialTopics = loadFromStorage<Topic[]>(STORAGE_KEY_TOPICS, mockTopics.map(enrichTopic));
const initialReviews = loadFromStorage<ReviewEntry[]>(STORAGE_KEY_REVIEWS, mockReviewEntries);
const initialFilters: FilterOptions = loadFromStorage<FilterOptions>(STORAGE_KEY_FILTERS, {
  game: '全部游戏',
  server: '全部区服',
  version: '全部版本',
  keyword: '',
  riskLevel: 'all',
  status: 'all',
  viewMode: 'group',
});

interface TopicState {
  topics: Topic[];
  reviewEntries: ReviewEntry[];
  selectedTopic: Topic | null;
  filters: FilterOptions;
  setTopics: (topics: Topic[]) => void;
  setSelectedTopic: (topic: Topic | null) => void;
  setFilters: (filters: Partial<FilterOptions>) => void;
  addActionRecord: (
    topicId: string,
    record: Omit<ActionRecord, 'id' | 'topicId' | 'createdAt'>
  ) => void;
  updateTopicStatus: (topicId: string, status: TopicStatus) => void;
  getFilteredTopics: () => Topic[];
  getPrioritySortedTopics: () => Topic[];
  getTopicById: (id: string) => Topic | undefined;
  createReviewEntry: (topicId: string) => ReviewEntry | null;
  updateReviewEntry: (
    reviewId: string,
    patch: Partial<Omit<ReviewEntry, 'id'>>
  ) => void;
  markReviewConclusion: (
    reviewId: string,
    coolingTrend: CoolingTrend,
    secondaryFermentation: boolean,
    conclusion: string,
    operator: string
  ) => void;
  getUnreviewedEntries: () => ReviewEntry[];
  getReviewedEntries: () => ReviewEntry[];
  syncReviewsFromTopics: () => void;
  getActionLabel: (actionValue: string) => string;
}

export const useTopicStore = create<TopicState>((set, get) => ({
  topics: initialTopics,
  reviewEntries: initialReviews,
  selectedTopic: null,
  filters: initialFilters,

  setTopics: (topics) =>
    set((state) => {
      const enriched = topics.map(enrichTopic);
      saveToStorage(STORAGE_KEY_TOPICS, enriched);
      return { ...state, topics: enriched };
    }),

  setSelectedTopic: (topic) => set({ selectedTopic: topic }),

  setFilters: (newFilters) =>
    set((state) => {
      const merged = { ...state.filters, ...newFilters };
      saveToStorage(STORAGE_KEY_FILTERS, merged);
      return { filters: merged };
    }),

  addActionRecord: (topicId, record) =>
    set((state) => {
      const actionLabel = actionOptions.find((o) => o.value === record.action)?.label || record.action;
      const newTopics = state.topics.map((topic) =>
        topic.id === topicId
          ? enrichTopic({
              ...topic,
              status: record.status,
              actionHistory: [
                ...topic.actionHistory,
                {
                  ...record,
                  actionLabel,
                  id: `action-${Date.now()}`,
                  topicId,
                  createdAt: new Date().toLocaleString('zh-CN'),
                },
              ],
            })
          : topic
      );
      saveToStorage(STORAGE_KEY_TOPICS, newTopics);
      return { ...state, topics: newTopics };
    }),

  updateTopicStatus: (topicId, status) =>
    set((state) => {
      const newTopics = state.topics.map((topic) =>
        topic.id === topicId ? enrichTopic({ ...topic, status }) : topic
      );
      saveToStorage(STORAGE_KEY_TOPICS, newTopics);
      return { ...state, topics: newTopics };
    }),

  getFilteredTopics: () => {
    const { topics, filters } = get();
    const filtered = topics.filter((topic) => {
      if (filters.game !== '全部游戏' && !topic.game.includes(filters.game)) return false;
      if (filters.server !== '全部区服' && topic.server !== filters.server) return false;
      if (filters.version !== '全部版本' && !topic.version.includes(filters.version)) return false;
      if (filters.keyword && !topic.title.toLowerCase().includes(filters.keyword.toLowerCase())) return false;
      if (filters.riskLevel !== 'all' && topic.riskLevel !== filters.riskLevel) return false;
      if (filters.status !== 'all' && topic.status !== filters.status) return false;
      return true;
    });
    return filtered.sort((a, b) => {
      const riskOrder = { high: 0, medium: 1, low: 2 };
      if (riskOrder[a.riskLevel] !== riskOrder[b.riskLevel]) {
        return riskOrder[a.riskLevel] - riskOrder[b.riskLevel];
      }
      return b.heat - a.heat;
    });
  },

  getPrioritySortedTopics: () => {
    const { topics, filters } = get();
    return topics
      .filter((topic) => {
        if (filters.game !== '全部游戏' && !topic.game.includes(filters.game)) return false;
        if (filters.server !== '全部区服' && topic.server !== filters.server) return false;
        if (filters.version !== '全部版本' && !topic.version.includes(filters.version)) return false;
        if (filters.keyword && !topic.title.toLowerCase().includes(filters.keyword.toLowerCase())) return false;
        if (filters.riskLevel !== 'all' && topic.riskLevel !== filters.riskLevel) return false;
        if (filters.status !== 'all' && topic.status !== filters.status) return false;
        return true;
      })
      .sort((a, b) => {
        const sa = a.priorityScore || 0;
        const sb = b.priorityScore || 0;
        if (sb !== sa) return sb - sa;
        return b.heat - a.heat;
      });
  },

  getTopicById: (id) => {
    const { topics } = get();
    return topics.find((t) => t.id === id);
  },

  createReviewEntry: (topicId) => {
    const { topics, reviewEntries } = get();
    const topic = topics.find((t) => t.id === topicId);
    if (!topic) return null;
    const existing = reviewEntries.find((r) => r.topicId === topicId);
    if (existing) return existing;
    const trend = topic.trend || [];
    const firstHeat = trend[0]?.count || 0;
    const lastHeat = trend[trend.length - 1]?.count || 0;
    const changePercent = firstHeat > 0 ? Math.round(((lastHeat - firstHeat) / firstHeat) * 100) : 0;
    let coolingTrend: CoolingTrend = 'stable';
    if (changePercent < -20) coolingTrend = 'cooling';
    else if (changePercent > 20) coolingTrend = 'rising';
    const currentHeat = Math.max(10, topic.heat + (changePercent > 0 ? 5 : -15));
    const newEntry: ReviewEntry = {
      id: `review-${topicId}-${Date.now()}`,
      topicId,
      topicSnapshot: JSON.parse(JSON.stringify(topic)),
      coolingTrend,
      secondaryFermentation: coolingTrend === 'rising' && topic.heat > 70,
      conclusion: '',
      reviewedBy: '',
      reviewedAt: '',
      createdAt: new Date().toLocaleString('zh-CN'),
      isReviewed: false,
      originalHeat: topic.heat,
      currentHeat,
      heatChangePercent: changePercent,
    };
    set((state) => {
      const newList = [...state.reviewEntries, newEntry];
      saveToStorage(STORAGE_KEY_REVIEWS, newList);
      return { reviewEntries: newList };
    });
    return newEntry;
  },

  updateReviewEntry: (reviewId, patch) =>
    set((state) => {
      const newList = state.reviewEntries.map((r) =>
        r.id === reviewId ? { ...r, ...patch } : r
      );
      saveToStorage(STORAGE_KEY_REVIEWS, newList);
      return { reviewEntries: newList };
    }),

  markReviewConclusion: (reviewId, coolingTrend, secondaryFermentation, conclusion, operator) =>
    set((state) => {
      const newList = state.reviewEntries.map((r) =>
        r.id === reviewId
          ? {
              ...r,
              coolingTrend,
              secondaryFermentation,
              conclusion,
              reviewedBy: operator,
              reviewedAt: new Date().toLocaleString('zh-CN'),
              isReviewed: true,
            }
          : r
      );
      saveToStorage(STORAGE_KEY_REVIEWS, newList);
      return { reviewEntries: newList };
    }),

  getUnreviewedEntries: () => {
    const { reviewEntries } = get();
    return reviewEntries
      .filter((r) => !r.isReviewed)
      .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
  },

  getReviewedEntries: () => {
    const { reviewEntries } = get();
    return reviewEntries
      .filter((r) => r.isReviewed)
      .sort((a, b) => (a.reviewedAt < b.reviewedAt ? 1 : -1));
  },

  syncReviewsFromTopics: () => {
    const { topics, reviewEntries } = get();
    const processedTopics = topics.filter((t) => t.actionHistory.length > 0);
    const existingIds = new Set(reviewEntries.map((r) => r.topicId));
    const missing = processedTopics.filter((t) => !existingIds.has(t.id));
    if (missing.length === 0) return;
    const newEntries = missing.map((t) => {
      const trend = t.trend || [];
      const firstHeat = trend[0]?.count || 0;
      const lastHeat = trend[trend.length - 1]?.count || 0;
      const changePercent = firstHeat > 0 ? Math.round(((lastHeat - firstHeat) / firstHeat) * 100) : 0;
      let coolingTrend: CoolingTrend = 'stable';
      if (changePercent < -20) coolingTrend = 'cooling';
      else if (changePercent > 20) coolingTrend = 'rising';
      const currentHeat = Math.max(10, t.heat + (changePercent > 0 ? 5 : -15));
      return {
        id: `review-${t.id}-${Date.now()}`,
        topicId: t.id,
        topicSnapshot: JSON.parse(JSON.stringify(t)),
        coolingTrend,
        secondaryFermentation: coolingTrend === 'rising' && t.heat > 70,
        conclusion: '',
        reviewedBy: '',
        reviewedAt: '',
        createdAt: new Date().toLocaleString('zh-CN'),
        isReviewed: false,
        originalHeat: t.heat,
        currentHeat,
        heatChangePercent: changePercent,
      } as ReviewEntry;
    });
    set((state) => {
      const merged = [...newEntries, ...state.reviewEntries];
      saveToStorage(STORAGE_KEY_REVIEWS, merged);
      return { reviewEntries: merged };
    });
  },

  getActionLabel: (actionValue: string) => {
    return actionOptions.find((o) => o.value === actionValue)?.label || actionValue;
  },
}));
