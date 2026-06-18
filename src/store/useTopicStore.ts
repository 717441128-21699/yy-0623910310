import { create } from 'zustand';
import type {
  Topic,
  FilterOptions,
  ActionRecord,
  TopicStatus,
  ReviewEntry,
  CoolingTrend,
  PriorityReason,
  HandoverRecord,
  TodoQueueItem,
  TodoSource,
  DailyTrackingData,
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

const generateDailyTracking = (baseHeat: number, baseNegativeRatio?: number): DailyTrackingData[] => {
  const now = new Date();
  const data: DailyTrackingData[] = [];
  let currentHeat = baseHeat;
  let currentNegativeRatio = baseNegativeRatio ?? 50;
  const conclusions: Record<string, string[]> = {
    cooling: [
      '话题热度持续下降，处置措施有效',
      '玩家讨论热情降低，已无明显负面情绪',
      '官方回应后舆情趋于平稳',
      '负面讨论明显减少，话题进入尾声',
    ],
    rising: [
      '热度再次攀升，存在二次发酵风险',
      '负面情绪有扩散趋势，需加强监控',
      '讨论量持续增加，建议准备预案',
      '话题热度走高，需关注后续发展',
    ],
    stable: [
      '热度保持平稳，暂无明显波动',
      '话题进入平稳期，持续观察即可',
      '讨论量稳定，暂无需额外处置',
      '舆情态势平稳，保持常规监控',
    ],
  };
  for (let day = 1; day <= 3; day++) {
    const date = new Date(now.getTime() + day * 24 * 60 * 60 * 1000);
    const heatChange = (Math.random() - 0.6) * 20;
    currentHeat = Math.max(10, Math.min(100, currentHeat + heatChange));
    const negChange = (Math.random() - 0.55) * 12;
    currentNegativeRatio = Math.max(10, Math.min(90, Math.round(currentNegativeRatio + negChange)));
    const trend = heatChange < -8 ? 'cooling' : heatChange > 8 ? 'rising' : 'stable';
    const conclList = conclusions[trend];
    const conclusion = conclList[Math.floor(Math.random() * conclList.length)];
    data.push({
      day,
      date: `${date.getMonth() + 1}/${date.getDate()}`,
      heat: Math.round(currentHeat),
      negativeRatio: currentNegativeRatio / 100,
      commentCount: Math.floor(Math.random() * 500) + 100,
      trend,
      conclusion,
      recordedAt: date.toLocaleString('zh-CN'),
      recordedBy: ['张运营', '李运营', '王运营'][Math.floor(Math.random() * 3)],
    });
  }
  return data;
};

const ensureHandoverHistory = (t: Topic): Topic => {
  if (!t.handoverHistory) {
    return { ...t, handoverHistory: [] };
  }
  return t;
};

const initialTopics = loadFromStorage<Topic[]>(
  STORAGE_KEY_TOPICS,
  mockTopics.map(ensureHandoverHistory).map(enrichTopic)
);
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
  addHandoverRecord: (
    topicId: string,
    record: Omit<HandoverRecord, 'id' | 'topicId' | 'createdAt'>
  ) => void;
  getLatestHandover: (topicId: string) => HandoverRecord | null;
  getTodoQueue: () => TodoQueueItem[];
  getReviewByTopicId: (topicId: string) => ReviewEntry | undefined;
  syncReviewFromTopic: (topicId: string) => void;
}

export const useTopicStore = create<TopicState>((set, get) => ({
  topics: initialTopics,
  reviewEntries: initialReviews,
  selectedTopic: null,
  filters: initialFilters,

  setTopics: (topics) =>
    set((state) => {
      const enriched = topics.map(ensureHandoverHistory).map(enrichTopic);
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
      const now = new Date().toLocaleString('zh-CN');
      const newTopics = state.topics.map((topic) =>
        topic.id === topicId
          ? enrichTopic({
              ...ensureHandoverHistory(topic),
              status: record.status,
              actionHistory: [
                ...topic.actionHistory,
                {
                  ...record,
                  actionLabel,
                  id: `action-${Date.now()}`,
                  topicId,
                  createdAt: now,
                },
              ],
            })
          : topic
      );
      saveToStorage(STORAGE_KEY_TOPICS, newTopics);

      const newReviews = state.reviewEntries.map((r) =>
        r.topicId === topicId
          ? {
              ...r,
              topicSnapshot: JSON.parse(
                JSON.stringify(newTopics.find((t) => t.id === topicId))
              ),
              currentHeat: newTopics.find((t) => t.id === topicId)?.heat || r.currentHeat,
              lastActionSyncedAt: now,
            }
          : r
      );
      saveToStorage(STORAGE_KEY_REVIEWS, newReviews);

      return { ...state, topics: newTopics, reviewEntries: newReviews };
    }),

  updateTopicStatus: (topicId, status) =>
    set((state) => {
      const newTopics = state.topics.map((topic) =>
        topic.id === topicId ? enrichTopic({ ...topic, status }) : topic
      );
      saveToStorage(STORAGE_KEY_TOPICS, newTopics);

      const newReviews = state.reviewEntries.map((r) =>
        r.topicId === topicId
          ? {
              ...r,
              topicSnapshot: JSON.parse(
                JSON.stringify(newTopics.find((t) => t.id === topicId))
              ),
              lastActionSyncedAt: new Date().toLocaleString('zh-CN'),
            }
          : r
      );
      saveToStorage(STORAGE_KEY_REVIEWS, newReviews);

      return { ...state, topics: newTopics, reviewEntries: newReviews };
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
    if (existing) {
      get().syncReviewFromTopic(topicId);
      return existing;
    }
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
      dailyTracking: generateDailyTracking(topic.heat, topic.negativeRatio * 100),
      lastActionSyncedAt: new Date().toLocaleString('zh-CN'),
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
        dailyTracking: generateDailyTracking(t.heat),
        lastActionSyncedAt: new Date().toLocaleString('zh-CN'),
      } as ReviewEntry;
    });
    set((state) => {
      const merged = [...newEntries, ...state.reviewEntries];
      saveToStorage(STORAGE_KEY_REVIEWS, merged);
      return { reviewEntries: merged };
    });
  },

  syncReviewFromTopic: (topicId) => {
    const { topics, reviewEntries } = get();
    const topic = topics.find((t) => t.id === topicId);
    if (!topic) return;
    const now = new Date().toLocaleString('zh-CN');
    const newReviews = reviewEntries.map((r) =>
      r.topicId === topicId
        ? {
            ...r,
            topicSnapshot: JSON.parse(JSON.stringify(topic)),
            currentHeat: topic.heat,
            lastActionSyncedAt: now,
          }
        : r
    );
    saveToStorage(STORAGE_KEY_REVIEWS, newReviews);
    set({ reviewEntries: newReviews });
  },

  getActionLabel: (actionValue) => {
    return actionOptions.find((o) => o.value === actionValue)?.label || actionValue;
  },

  addHandoverRecord: (topicId, record) =>
    set((state) => {
      const now = new Date().toLocaleString('zh-CN');
      const newTopics = state.topics.map((topic) =>
        topic.id === topicId
          ? enrichTopic({
              ...ensureHandoverHistory(topic),
              handoverHistory: [
                ...(topic.handoverHistory || []),
                {
                  ...record,
                  id: `handover-${Date.now()}`,
                  topicId,
                  createdAt: now,
                },
              ],
            })
          : topic
      );
      saveToStorage(STORAGE_KEY_TOPICS, newTopics);

      const newReviews = state.reviewEntries.map((r) =>
        r.topicId === topicId
          ? {
              ...r,
              topicSnapshot: JSON.parse(
                JSON.stringify(newTopics.find((t) => t.id === topicId))
              ),
              lastActionSyncedAt: now,
            }
          : r
      );
      saveToStorage(STORAGE_KEY_REVIEWS, newReviews);

      return { ...state, topics: newTopics, reviewEntries: newReviews };
    }),

  getLatestHandover: (topicId) => {
    const { topics } = get();
    const topic = topics.find((t) => t.id === topicId);
    if (!topic || !topic.handoverHistory || topic.handoverHistory.length === 0) return null;
    return topic.handoverHistory[topic.handoverHistory.length - 1];
  },

  getReviewByTopicId: (topicId) => {
    const { reviewEntries } = get();
    return reviewEntries.find((r) => r.topicId === topicId);
  },

  getTodoQueue: () => {
    const { topics, reviewEntries } = get();
    const items: TodoQueueItem[] = [];
    const added = new Set<string>();

    const sourceConfig: Record<TodoSource, { label: string; priority: number }> = {
      high_priority: { label: '高优先级话题', priority: 100 },
      unhandled: { label: '尚未处置', priority: 80 },
      review_rising: { label: '复盘后热度上升', priority: 90 },
    };

    topics
      .filter((t) => (t.priorityScore || 0) >= 70)
      .forEach((topic) => {
        if (!added.has(topic.id)) {
          added.add(topic.id);
          items.push({
            id: `todo-${topic.id}-hp`,
            topicId: topic.id,
            topic,
            source: 'high_priority',
            sourceLabel: sourceConfig.high_priority.label,
            priority: sourceConfig.high_priority.priority + (topic.priorityScore || 0),
            addedAt: new Date().toLocaleString('zh-CN'),
          });
        }
      });

    topics
      .filter((t) => t.status === 'pending' && (t.riskLevel === 'high' || t.heat > 60))
      .forEach((topic) => {
        if (!added.has(topic.id)) {
          added.add(topic.id);
          items.push({
            id: `todo-${topic.id}-uh`,
            topicId: topic.id,
            topic,
            source: 'unhandled',
            sourceLabel: sourceConfig.unhandled.label,
            priority: sourceConfig.unhandled.priority + (topic.priorityScore || 0),
            addedAt: new Date().toLocaleString('zh-CN'),
          });
        }
      });

    reviewEntries
      .filter((r) => r.isReviewed && r.coolingTrend === 'rising')
      .forEach((review) => {
        const topic = topics.find((t) => t.id === review.topicId);
        if (topic && !added.has(topic.id)) {
          added.add(topic.id);
          items.push({
            id: `todo-${topic.id}-rr`,
            topicId: topic.id,
            topic,
            source: 'review_rising',
            sourceLabel: sourceConfig.review_rising.label,
            priority: sourceConfig.review_rising.priority + (topic.priorityScore || 0),
            addedAt: review.reviewedAt,
          });
        }
      });

    return items.sort((a, b) => b.priority - a.priority);
  },
}));
