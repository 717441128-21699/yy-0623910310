import { create } from 'zustand';
import type { Topic, FilterOptions, ActionRecord, TopicStatus } from '@/types';
import { mockTopics } from '@/data/mockData';

interface TopicState {
  topics: Topic[];
  selectedTopic: Topic | null;
  filters: FilterOptions;
  setTopics: (topics: Topic[]) => void;
  setSelectedTopic: (topic: Topic | null) => void;
  setFilters: (filters: Partial<FilterOptions>) => void;
  addActionRecord: (topicId: string, record: Omit<ActionRecord, 'id' | 'topicId' | 'createdAt'>) => void;
  updateTopicStatus: (topicId: string, status: TopicStatus) => void;
  getFilteredTopics: () => Topic[];
  getTopicById: (id: string) => Topic | undefined;
}

const initialFilters: FilterOptions = {
  game: '全部游戏',
  server: '全部区服',
  version: '全部版本',
  keyword: '',
  riskLevel: 'all',
  status: 'all',
};

export const useTopicStore = create<TopicState>((set, get) => ({
  topics: mockTopics,
  selectedTopic: null,
  filters: initialFilters,

  setTopics: (topics) => set({ topics }),

  setSelectedTopic: (topic) => set({ selectedTopic: topic }),

  setFilters: (newFilters) =>
    set((state) => ({
      filters: { ...state.filters, ...newFilters },
    })),

  addActionRecord: (topicId, record) =>
    set((state) => ({
      topics: state.topics.map((topic) =>
        topic.id === topicId
          ? {
              ...topic,
              status: record.status,
              actionHistory: [
                ...topic.actionHistory,
                {
                  ...record,
                  id: `action-${Date.now()}`,
                  topicId,
                  createdAt: new Date().toLocaleString('zh-CN'),
                },
              ],
            }
          : topic
      ),
    })),

  updateTopicStatus: (topicId, status) =>
    set((state) => ({
      topics: state.topics.map((topic) =>
        topic.id === topicId ? { ...topic, status } : topic
      ),
    })),

  getFilteredTopics: () => {
    const { topics, filters } = get();
    return topics.filter((topic) => {
      if (filters.game !== '全部游戏' && !topic.game.includes(filters.game)) return false;
      if (filters.server !== '全部区服' && topic.server !== filters.server) return false;
      if (filters.version !== '全部版本' && !topic.version.includes(filters.version)) return false;
      if (filters.keyword && !topic.title.toLowerCase().includes(filters.keyword.toLowerCase())) return false;
      if (filters.riskLevel !== 'all' && topic.riskLevel !== filters.riskLevel) return false;
      if (filters.status !== 'all' && topic.status !== filters.status) return false;
      return true;
    }).sort((a, b) => {
      const riskOrder = { high: 0, medium: 1, low: 2 };
      if (riskOrder[a.riskLevel] !== riskOrder[b.riskLevel]) {
        return riskOrder[a.riskLevel] - riskOrder[b.riskLevel];
      }
      return b.heat - a.heat;
    });
  },

  getTopicById: (id) => {
    const { topics } = get();
    return topics.find((t) => t.id === id);
  },
}));
