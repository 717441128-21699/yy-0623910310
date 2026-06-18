import type { Topic, GameOption, CommentTrend, ReviewEntry, DailyTrackingData, HandoverRecord } from '@/types';

export const gameOptions: GameOption[] = [
  {
    id: 'game1',
    name: '幻世奇缘',
    servers: ['全部区服', '一区-星辰之海', '二区-月光森林', '三区-烈焰峡谷', '四区-风暴峭壁'],
    versions: ['全部版本', 'v2.5.0 仲夏狂欢季', 'v2.4.0 星海探秘', 'v2.3.0 遗迹觉醒'],
  },
  {
    id: 'game2',
    name: '战火纪元',
    servers: ['全部区服', 'S1-巅峰荣耀', 'S2-铁血战歌', 'S3-王者归来'],
    versions: ['全部版本', 'v1.8.0 跨服争霸', 'v1.7.0 军团崛起'],
  },
  {
    id: 'game3',
    name: '萌宠大冒险',
    servers: ['全部区服', '苹果服', '安卓服'],
    versions: ['全部版本', 'v3.2.0 萌宠进化季'],
  },
];

export const actionOptions = [
  { value: 'transfer_cs', label: '转给客服', icon: 'Headphones' },
  { value: 'sync_planner', label: '同步策划', icon: 'Users' },
  { value: 'publish_notice', label: '发布公告', icon: 'Megaphone' },
  { value: 'keep_watching', label: '继续观察', icon: 'Eye' },
];

const markAbnormalPoints = (data: CommentTrend[]): CommentTrend[] => {
  if (data.length < 3) return data;
  return data.map((d, i) => {
    const result = { ...d };
    if (i >= 2) {
      const prev1 = data[i - 1].count;
      const prev2 = data[i - 2].count;
      const avg = (prev1 + prev2) / 2;
      if (d.count > avg * 2 && d.count > 30) {
        result.isAbnormal = true;
      }
    }
    if (i >= 1) {
      const prevNeg = data[i - 1].negative;
      if (prevNeg > 0 && d.negative > prevNeg * 1.8) {
        result.isTurningPoint = true;
      }
    }
    return result;
  });
};

const generateTrendData = (hours: number = 24): CommentTrend[] => {
  const data: CommentTrend[] = [];
  const now = new Date();
  for (let i = hours - 1; i >= 0; i--) {
    const time = new Date(now.getTime() - i * 60 * 60 * 1000);
    const baseCount = Math.floor(Math.random() * 50) + 20;
    let negativeRatio = Math.random() * 0.5 + 0.2;
    if (hours - i < 4) negativeRatio = Math.min(0.85, negativeRatio + 0.15);
    const negativeCount = Math.floor(baseCount * negativeRatio);
    const positiveCount = Math.floor(baseCount * (Math.random() * 0.3 + 0.1));
    const neutralCount = Math.max(0, baseCount - negativeCount - positiveCount);
    data.push({
      time: `${time.getHours().toString().padStart(2, '0')}:00`,
      timeLabel: `${time.getHours().toString().padStart(2, '0')}:00`,
      count: baseCount,
      positive: Math.max(0, positiveCount),
      neutral: Math.max(0, neutralCount),
      negative: Math.max(0, negativeCount),
    });
  }
  return markAbnormalPoints(data);
};

const generate7dTrendData = (): CommentTrend[] => {
  const data: CommentTrend[] = [];
  const now = new Date();
  for (let i = 6; i >= 0; i--) {
    for (let h = 0; h < 24; h += 6) {
      const time = new Date(now.getTime() - i * 24 * 60 * 60 * 1000 - (24 - h) * 60 * 60 * 1000);
      const isWeekend = time.getDay() === 0 || time.getDay() === 6;
      const baseCount = Math.floor(Math.random() * 80) + 30 + (isWeekend ? 30 : 0);
      const negativeRatio = Math.random() * 0.5 + 0.15;
      const negativeCount = Math.floor(baseCount * negativeRatio);
      const positiveCount = Math.floor(baseCount * (Math.random() * 0.35 + 0.15));
      const neutralCount = Math.max(0, baseCount - negativeCount - positiveCount);
      data.push({
        time: `${time.getMonth() + 1}/${time.getDate()} ${time.getHours().toString().padStart(2, '0')}:00`,
        timeLabel: `${time.getMonth() + 1}/${time.getDate()} ${time.getHours().toString().padStart(2, '0')}:00`,
        count: baseCount,
        positive: Math.max(0, positiveCount),
        neutral: Math.max(0, neutralCount),
        negative: Math.max(0, negativeCount),
      });
    }
  }
  return markAbnormalPoints(data);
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
      '话题热度反弹，需持续关注',
      '出现新的负面讨论点，建议跟进',
      '跨平台传播加速，热度上升',
      '热度再次攀升，存在二次发酵风险',
    ],
    stable: [
      '热度保持平稳，无明显波动',
      '讨论趋于理性，暂无爆发迹象',
      '舆情进入长尾阶段，稳定观察',
      '话题进入平稳期，持续观察即可',
    ],
  };
  for (let day = 1; day <= 3; day++) {
    const date = new Date(now.getTime() + day * 24 * 60 * 60 * 1000);
    const heatChange = (Math.random() - 0.6) * 20;
    currentHeat = Math.max(10, Math.min(100, currentHeat + heatChange));
    const negChange = (Math.random() - 0.55) * 12;
    currentNegativeRatio = Math.max(10, Math.min(90, Math.round(currentNegativeRatio + negChange)));
    const trend = heatChange < -8 ? 'cooling' : heatChange > 8 ? 'rising' : 'stable';
    data.push({
      day,
      date: `${date.getMonth() + 1}/${date.getDate()}`,
      heat: Math.round(currentHeat),
      negativeRatio: currentNegativeRatio / 100,
      commentCount: Math.floor(Math.random() * 500) + 100,
      trend,
      conclusion: conclusions[trend][Math.floor(Math.random() * conclusions[trend].length)],
      recordedAt: date.toLocaleString('zh-CN'),
      recordedBy: ['张运营', '李运营', '王运营'][Math.floor(Math.random() * 3)],
    });
  }
  return data;
};

const generateHandoverHistory = (topicId: string): HandoverRecord[] => {
  if (Math.random() > 0.4) return [];
  const now = new Date();
  return [
    {
      id: `handover-${topicId}-1`,
      topicId,
      content: '该话题目前热度较高，玩家对抽卡概率不满情绪明显，已同步策划核查，下一班请重点关注策划的反馈结果，并准备好官方回应模板。',
      focusPoints: ['等待策划核查结果', '准备公告模板', '监控贴吧/微博讨论'],
      operator: '张运营',
      nextOperator: '李运营',
      createdAt: new Date(now.getTime() - 8 * 60 * 60 * 1000).toLocaleString('zh-CN'),
    },
  ];
};

export const mockTopics: Topic[] = [
  {
    id: 'topic-001',
    title: '新版本抽卡概率暗改？玩家实测百连无SSR',
    game: '幻世奇缘',
    server: '一区-星辰之海',
    version: 'v2.5.0 仲夏狂欢季',
    tags: ['充值争议', '抽卡概率', '版本活动'],
    heat: 92,
    negativeRatio: 78,
    spreadSpeed: 85,
    postCount: 156,
    commentCount: 3241,
    riskLevel: 'high',
    status: 'processing',
    firstPostAt: '2026-06-19 08:30:00',
    lastActiveAt: '2026-06-19 15:45:00',
    representativePost: {
      id: 'post-001',
      title: '百连抽全是R卡？这概率绝对有问题！',
      content: '今天新版本上线，我氪了648抽了100连，结果全是R和少量SR，连SSR的影子都没见着！之前版本好歹还有个保底，这版本是把概率暗改了吗？有没有同样情况的兄弟？',
      author: '氪金大佬007',
      platform: '贴吧',
      createdAt: '2026-06-19 09:15:00',
      likes: 2341,
      comments: 567,
      sentiment: 'negative',
    },
    trend: generateTrendData(24),
    trend7d: generate7dTrendData(),
    topDemands: [
      { keyword: '概率公示', count: 892 },
      { keyword: '补偿发放', count: 756 },
      { keyword: '保底机制', count: 634 },
      { keyword: '回档重抽', count: 421 },
      { keyword: '客服回应', count: 387 },
    ],
    actionHistory: [
      {
        id: 'action-001',
        topicId: 'topic-001',
        action: 'sync_planner',
        actionLabel: '同步策划',
        note: '已同步抽卡系统策划，正在核查概率配置',
        operator: '张运营',
        createdAt: '2026-06-19 10:30:00',
        status: 'processing',
      },
    ],
    handoverHistory: generateHandoverHistory('topic-001'),
  },
  {
    id: 'topic-002',
    title: '新职业太强了，竞技场完全没法打',
    game: '幻世奇缘',
    server: '全部区服',
    version: 'v2.5.0 仲夏狂欢季',
    tags: ['平衡性抱怨', '职业平衡', 'PVP'],
    heat: 87,
    negativeRatio: 65,
    spreadSpeed: 72,
    postCount: 89,
    commentCount: 1823,
    riskLevel: 'high',
    status: 'pending',
    firstPostAt: '2026-06-19 10:00:00',
    lastActiveAt: '2026-06-19 15:30:00',
    representativePost: {
      id: 'post-002',
      title: '新职业「炎术士」伤害爆炸，竞技场无敌了？',
      content: '新职业这伤害也太离谱了吧？一套技能直接秒人，其他职业根本没法玩。我玩了三年的老玩家，今天在竞技场被一个刚满级的新职业按在地上摩擦。强烈要求削弱！',
      author: '老玩家不服',
      platform: '官方论坛',
      createdAt: '2026-06-19 11:20:00',
      likes: 1567,
      comments: 342,
      sentiment: 'negative',
    },
    trend: generateTrendData(24),
    trend7d: generate7dTrendData(),
    topDemands: [
      { keyword: '削弱新职业', count: 567 },
      { keyword: '加强老职业', count: 432 },
      { keyword: '竞技场平衡', count: 389 },
      { keyword: '职业调整', count: 321 },
      { keyword: '官方回应', count: 278 },
    ],
    actionHistory: [],
    handoverHistory: generateHandoverHistory('topic-002'),
  },
  {
    id: 'topic-003',
    title: '举报！有人在交易平台卖外挂',
    game: '战火纪元',
    server: 'S1-巅峰荣耀',
    version: 'v1.8.0 跨服争霸',
    tags: ['外挂举报', '违规行为', '账号安全'],
    heat: 75,
    negativeRatio: 55,
    spreadSpeed: 68,
    postCount: 45,
    commentCount: 876,
    riskLevel: 'medium',
    status: 'processing',
    firstPostAt: '2026-06-19 07:00:00',
    lastActiveAt: '2026-06-19 14:20:00',
    representativePost: {
      id: 'post-003',
      title: '举报一个卖挂的，ID已经截图了',
      content: '今天在跨服战场碰到一个明显是挂的，无限技能+全图透视。查了下他的ID，竟然还在某交易平台公开卖挂。官方管不管？再不管这游戏没法玩了。',
      author: '正义人士',
      platform: 'TapTap',
      createdAt: '2026-06-19 09:45:00',
      likes: 892,
      comments: 234,
      sentiment: 'negative',
    },
    trend: generateTrendData(24),
    trend7d: generate7dTrendData(),
    topDemands: [
      { keyword: '封停账号', count: 456 },
      { keyword: '加强反外挂', count: 378 },
      { keyword: '举报奖励', count: 267 },
      { keyword: '安全更新', count: 234 },
    ],
    actionHistory: [
      {
        id: 'action-002',
        topicId: 'topic-003',
        action: 'transfer_cs',
        actionLabel: '转给客服',
        note: '已转交安全运营团队核查，预计24小时内反馈',
        operator: '李运营',
        createdAt: '2026-06-19 11:00:00',
        status: 'processing',
      },
    ],
    handoverHistory: generateHandoverHistory('topic-003'),
  },
  {
    id: 'topic-004',
    title: '服务器天天炸，能不能换个好点的服务器',
    game: '幻世奇缘',
    server: '二区-月光森林',
    version: 'v2.5.0 仲夏狂欢季',
    tags: ['服务器问题', '登录异常', '技术故障'],
    heat: 68,
    negativeRatio: 72,
    spreadSpeed: 55,
    postCount: 67,
    commentCount: 1234,
    riskLevel: 'medium',
    status: 'resolved',
    firstPostAt: '2026-06-19 06:30:00',
    lastActiveAt: '2026-06-19 12:00:00',
    representativePost: {
      id: 'post-004',
      title: '又掉线了！三天两头维护有完没完？',
      content: '今天活动刚开就掉线，连着掉了三次了。每次维护都说优化，优化完了还是卡成PPT。能不能花点钱换个好点的服务器？',
      author: '暴躁老哥',
      platform: 'B站评论区',
      createdAt: '2026-06-19 08:00:00',
      likes: 678,
      comments: 156,
      sentiment: 'negative',
    },
    trend: generateTrendData(24),
    trend7d: generate7dTrendData(),
    topDemands: [
      { keyword: '服务器扩容', count: 345 },
      { keyword: '补偿发放', count: 567 },
      { keyword: '优化卡顿', count: 289 },
      { keyword: '稳定运行', count: 234 },
    ],
    actionHistory: [
      {
        id: 'action-003',
        topicId: 'topic-004',
        action: 'publish_notice',
        actionLabel: '发布公告',
        note: '已发布服务器扩容公告，并发放全服补偿',
        operator: '张运营',
        createdAt: '2026-06-19 11:30:00',
        status: 'resolved',
      },
    ],
    handoverHistory: generateHandoverHistory('topic-004'),
  },
  {
    id: 'topic-005',
    title: '新活动好评！画质和剧情都很赞',
    game: '幻世奇缘',
    server: '全部区服',
    version: 'v2.5.0 仲夏狂欢季',
    tags: ['好评反馈', '版本活动', '剧情'],
    heat: 82,
    negativeRatio: 12,
    spreadSpeed: 45,
    postCount: 234,
    commentCount: 4521,
    riskLevel: 'low',
    status: 'pending',
    firstPostAt: '2026-06-19 05:00:00',
    lastActiveAt: '2026-06-19 16:00:00',
    representativePost: {
      id: 'post-005',
      title: '这次新版本的CG太帅了！有被惊艳到',
      content: '刚上线看完开场CG，这画质这特效，吊打前几个版本。剧情也很有代入感，仲夏海边的设定太浪漫了。美术组这次加鸡腿！',
      author: '颜控玩家',
      platform: '微博',
      createdAt: '2026-06-19 06:30:00',
      likes: 3456,
      comments: 678,
      sentiment: 'positive',
    },
    trend: generateTrendData(24),
    trend7d: generate7dTrendData(),
    topDemands: [
      { keyword: '更多剧情', count: 456 },
      { keyword: 'CG收藏', count: 345 },
      { keyword: '周边制作', count: 234 },
    ],
    actionHistory: [],
    handoverHistory: generateHandoverHistory('topic-005'),
  },
  {
    id: 'topic-006',
    title: '充值不到账怎么办？客服也没人理',
    game: '萌宠大冒险',
    server: '苹果服',
    version: 'v3.2.0 萌宠进化季',
    tags: ['充值争议', '客服问题', '支付异常'],
    heat: 55,
    negativeRatio: 80,
    spreadSpeed: 40,
    postCount: 23,
    commentCount: 456,
    riskLevel: 'medium',
    status: 'processing',
    firstPostAt: '2026-06-19 10:00:00',
    lastActiveAt: '2026-06-19 15:00:00',
    representativePost: {
      id: 'post-006',
      title: '充了个月卡，钱扣了但钻石没到账',
      content: '今天早上充的月卡，苹果显示支付成功了，但游戏里什么都没有。找客服也没人回，这是要吞钱吗？',
      author: '小萌新',
      platform: 'App Store评论',
      createdAt: '2026-06-19 10:30:00',
      likes: 234,
      comments: 89,
      sentiment: 'negative',
    },
    trend: generateTrendData(24),
    trend7d: generate7dTrendData(),
    topDemands: [
      { keyword: '快速到账', count: 234 },
      { keyword: '客服回应', count: 189 },
      { keyword: '退款通道', count: 156 },
    ],
    actionHistory: [
      {
        id: 'action-004',
        topicId: 'topic-006',
        action: 'transfer_cs',
        actionLabel: '转给客服',
        note: '已转交给支付客服团队优先处理',
        operator: '王运营',
        createdAt: '2026-06-19 14:00:00',
        status: 'processing',
      },
    ],
    handoverHistory: generateHandoverHistory('topic-006'),
  },
  {
    id: 'topic-007',
    title: '建议增加好友互动功能',
    game: '萌宠大冒险',
    server: '全部区服',
    version: 'v3.2.0 萌宠进化季',
    tags: ['功能建议', '社交系统', '玩家反馈'],
    heat: 42,
    negativeRatio: 15,
    spreadSpeed: 25,
    postCount: 34,
    commentCount: 567,
    riskLevel: 'low',
    status: 'pending',
    firstPostAt: '2026-06-18 14:00:00',
    lastActiveAt: '2026-06-19 13:00:00',
    representativePost: {
      id: 'post-007',
      title: '希望能出个好友互赠体力的功能',
      content: '现在好友系统太简陋了，只能聊聊天。建议增加好友互赠体力、互相拜访家园之类的互动功能，增加社交性。',
      author: '社交达人',
      platform: '官方论坛',
      createdAt: '2026-06-18 16:00:00',
      likes: 345,
      comments: 78,
      sentiment: 'positive',
    },
    trend: generateTrendData(24),
    trend7d: generate7dTrendData(),
    topDemands: [
      { keyword: '好友互动', count: 234 },
      { keyword: '体力赠送', count: 189 },
      { keyword: '家园系统', count: 156 },
    ],
    actionHistory: [],
    handoverHistory: generateHandoverHistory('topic-007'),
  },
  {
    id: 'topic-008',
    title: '赛季结算奖励太抠了吧',
    game: '战火纪元',
    server: 'S2-铁血战歌',
    version: 'v1.8.0 跨服争霸',
    tags: ['奖励争议', '赛季结算', '玩家诉求'],
    heat: 60,
    negativeRatio: 58,
    spreadSpeed: 45,
    postCount: 56,
    commentCount: 987,
    riskLevel: 'medium',
    status: 'pending',
    firstPostAt: '2026-06-19 09:00:00',
    lastActiveAt: '2026-06-19 14:30:00',
    representativePost: {
      id: 'post-008',
      title: '打了一个月赛季，就给这点奖励？',
      content: '辛辛苦苦打了一个月，打到王者段位，结果结算奖励就几件破装备加一点点钻石。付出和回报完全不成正比，下个赛季没动力了。',
      author: '肝帝玩家',
      platform: '贴吧',
      createdAt: '2026-06-19 10:30:00',
      likes: 567,
      comments: 123,
      sentiment: 'negative',
    },
    trend: generateTrendData(24),
    trend7d: generate7dTrendData(),
    topDemands: [
      { keyword: '增加奖励', count: 456 },
      { keyword: '稀有道具', count: 345 },
      { keyword: '段位奖励', count: 289 },
      { keyword: '专属外观', count: 234 },
    ],
    actionHistory: [],
    handoverHistory: generateHandoverHistory('topic-008'),
  },
];

export const generateReviewEntries = (topics: Topic[]): ReviewEntry[] => {
  const processedTopics = topics.filter((t) => t.actionHistory.length > 0);
  return processedTopics.map((t, index) => {
    const trend = t.trend || [];
    const firstHeat = trend[0]?.count || 0;
    const lastHeat = trend[trend.length - 1]?.count || 0;
    const changePercent = firstHeat > 0 ? Math.round(((lastHeat - firstHeat) / firstHeat) * 100) : 0;
    let coolingTrend: 'cooling' | 'rising' | 'stable' = 'stable';
    if (changePercent < -20) coolingTrend = 'cooling';
    else if (changePercent > 20) coolingTrend = 'rising';
    const currentHeat = Math.max(10, t.heat + (changePercent > 0 ? 5 : -15));
    return {
      id: `review-${t.id}-${index}`,
      topicId: t.id,
      topicSnapshot: JSON.parse(JSON.stringify(t)),
      coolingTrend,
      secondaryFermentation: coolingTrend === 'rising' && t.heat > 70,
      conclusion: '',
      reviewedBy: '',
      reviewedAt: '',
      createdAt: new Date(Date.now() - index * 3600 * 1000).toLocaleString('zh-CN'),
      isReviewed: false,
      originalHeat: t.heat,
      currentHeat,
      heatChangePercent: changePercent,
      dailyTracking: generateDailyTracking(t.heat, t.negativeRatio * 100),
      lastActionSyncedAt: new Date().toLocaleString('zh-CN'),
    };
  });
};

export const mockReviewEntries: ReviewEntry[] = (() => {
  const entries = generateReviewEntries(mockTopics);
  if (entries.length > 0) {
    entries[0].conclusion = '抽卡概率话题仍在发酵，策划尚未发布公告，建议持续跟进并准备官方回应稿件。';
    entries[0].isReviewed = true;
    entries[0].reviewedBy = '张运营';
    entries[0].reviewedAt = '2026-06-19 09:30:00';
  }
  return entries;
})();
