import { Search, Filter, ChevronDown, X, Layers, Gauge } from 'lucide-react';
import { useState } from 'react';
import { useTopicStore } from '@/store/useTopicStore';
import { gameOptions } from '@/data/mockData';
import { cn } from '@/utils/format';

export const FilterBar = () => {
  const { filters, setFilters } = useTopicStore();
  const [showGameDropdown, setShowGameDropdown] = useState(false);
  const [showServerDropdown, setShowServerDropdown] = useState(false);
  const [showVersionDropdown, setShowVersionDropdown] = useState(false);
  const [showRiskDropdown, setShowRiskDropdown] = useState(false);
  const [showStatusDropdown, setShowStatusDropdown] = useState(false);

  const selectedGame = gameOptions.find((g) => g.name === filters.game) || gameOptions[0];
  const servers = selectedGame?.servers || ['全部区服'];
  const versions = selectedGame?.versions || ['全部版本'];

  const riskOptions = [
    { value: 'all', label: '全部风险' },
    { value: 'high', label: '高风险' },
    { value: 'medium', label: '中风险' },
    { value: 'low', label: '低风险' },
  ];

  const statusOptions = [
    { value: 'all', label: '全部状态' },
    { value: 'pending', label: '待处理' },
    { value: 'processing', label: '处理中' },
    { value: 'resolved', label: '已解决' },
    { value: 'closed', label: '已关闭' },
  ];

  const DropdownButton = ({
    label,
    value,
    isOpen,
    onClick,
    colorClass = 'text-slate-200',
  }: {
    label: string;
    value: string;
    isOpen: boolean;
    onClick: () => void;
    colorClass?: string;
  }) => (
    <button
      type="button"
      onClick={onClick}
      className="flex items-center gap-2 px-3 py-2 rounded-lg bg-slate-800/60 border border-slate-700/50 hover:border-slate-600/70 transition-all text-sm"
    >
      <span className="text-slate-400">{label}</span>
      <span className={cn('font-medium', colorClass)}>{value}</span>
      <ChevronDown
        className={cn('w-4 h-4 text-slate-400 transition-transform', isOpen && 'rotate-180')}
      />
    </button>
  );

  const DropdownMenu = ({
    isOpen,
    children,
    onClose,
  }: {
    isOpen: boolean;
    children: React.ReactNode;
    onClose: () => void;
  }) => (
    <>
      {isOpen && (
        <div className="fixed inset-0 z-10" onClick={onClose} />
      )}
      {isOpen && (
        <div className="absolute top-full left-0 mt-1 w-48 rounded-lg bg-slate-800 border border-slate-700 shadow-xl z-20 py-1 overflow-hidden">
          {children}
        </div>
      )}
    </>
  );

  const DropdownItem = ({
    label,
    isSelected,
    onClick,
  }: {
    label: string;
    isSelected: boolean;
    onClick: () => void;
  }) => (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'w-full px-3 py-2 text-left text-sm transition-colors',
        isSelected
          ? 'bg-blue-500/20 text-blue-400'
          : 'text-slate-300 hover:bg-slate-700/50'
      )}
    >
      {label}
    </button>
  );

  const viewModes = [
    { value: 'group', label: '风险分组', icon: Layers },
    { value: 'priority', label: '值班优先级', icon: Gauge },
  ] as const;

  return (
    <div className="flex flex-wrap items-center gap-3 p-4 rounded-xl bg-slate-800/30 border border-slate-700/50 backdrop-blur-sm">
      <div className="flex items-center gap-2 text-slate-400">
        <Filter className="w-4 h-4" />
        <span className="text-sm font-medium">筛选</span>
      </div>

      <div className="relative">
        <DropdownButton
          label="游戏"
          value={filters.game}
          isOpen={showGameDropdown}
          onClick={() => setShowGameDropdown(!showGameDropdown)}
          colorClass="text-blue-400"
        />
        <DropdownMenu isOpen={showGameDropdown} onClose={() => setShowGameDropdown(false)}>
          <DropdownItem
            label="全部游戏"
            isSelected={filters.game === '全部游戏'}
            onClick={() => {
              setFilters({ game: '全部游戏', server: '全部区服', version: '全部版本' });
              setShowGameDropdown(false);
            }}
          />
          {gameOptions.map((game) => (
            <DropdownItem
              key={game.id}
              label={game.name}
              isSelected={filters.game === game.name}
              onClick={() => {
                setFilters({ game: game.name, server: game.servers[0], version: game.versions[0] });
                setShowGameDropdown(false);
              }}
            />
          ))}
        </DropdownMenu>
      </div>

      <div className="relative">
        <DropdownButton
          label="区服"
          value={filters.server}
          isOpen={showServerDropdown}
          onClick={() => setShowServerDropdown(!showServerDropdown)}
        />
        <DropdownMenu isOpen={showServerDropdown} onClose={() => setShowServerDropdown(false)}>
          {servers.map((server) => (
            <DropdownItem
              key={server}
              label={server}
              isSelected={filters.server === server}
              onClick={() => {
                setFilters({ server });
                setShowServerDropdown(false);
              }}
            />
          ))}
        </DropdownMenu>
      </div>

      <div className="relative">
        <DropdownButton
          label="版本"
          value={filters.version}
          isOpen={showVersionDropdown}
          onClick={() => setShowVersionDropdown(!showVersionDropdown)}
        />
        <DropdownMenu isOpen={showVersionDropdown} onClose={() => setShowVersionDropdown(false)}>
          {versions.map((version) => (
            <DropdownItem
              key={version}
              label={version}
              isSelected={filters.version === version}
              onClick={() => {
                setFilters({ version });
                setShowVersionDropdown(false);
              }}
            />
          ))}
        </DropdownMenu>
      </div>

      <div className="relative">
        <DropdownButton
          label="风险"
          value={riskOptions.find((o) => o.value === filters.riskLevel)?.label || '全部风险'}
          isOpen={showRiskDropdown}
          onClick={() => setShowRiskDropdown(!showRiskDropdown)}
          colorClass={
            filters.riskLevel === 'high'
              ? 'text-red-400'
              : filters.riskLevel === 'medium'
              ? 'text-amber-400'
              : filters.riskLevel === 'low'
              ? 'text-emerald-400'
              : 'text-slate-200'
          }
        />
        <DropdownMenu isOpen={showRiskDropdown} onClose={() => setShowRiskDropdown(false)}>
          {riskOptions.map((option) => (
            <DropdownItem
              key={option.value}
              label={option.label}
              isSelected={filters.riskLevel === option.value}
              onClick={() => {
                setFilters({ riskLevel: option.value as any });
                setShowRiskDropdown(false);
              }}
            />
          ))}
        </DropdownMenu>
      </div>

      <div className="relative">
        <DropdownButton
          label="状态"
          value={statusOptions.find((o) => o.value === filters.status)?.label || '全部状态'}
          isOpen={showStatusDropdown}
          onClick={() => setShowStatusDropdown(!showStatusDropdown)}
        />
        <DropdownMenu isOpen={showStatusDropdown} onClose={() => setShowStatusDropdown(false)}>
          {statusOptions.map((option) => (
            <DropdownItem
              key={option.value}
              label={option.label}
              isSelected={filters.status === option.value}
              onClick={() => {
                setFilters({ status: option.value as any });
                setShowStatusDropdown(false);
              }}
            />
          ))}
        </DropdownMenu>
      </div>

      <div className="flex-1 min-w-[200px]">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
          <input
            type="text"
            placeholder="搜索关键词..."
            value={filters.keyword}
            onChange={(e) => setFilters({ keyword: e.target.value })}
            className="w-full pl-9 pr-9 py-2 rounded-lg bg-slate-800/60 border border-slate-700/50 text-sm text-slate-200 placeholder:text-slate-500 focus:outline-none focus:border-blue-500/50 focus:ring-1 focus:ring-blue-500/30 transition-all"
          />
          {filters.keyword && (
            <button
              onClick={() => setFilters({ keyword: '' })}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      <div className="flex items-center p-1 rounded-lg bg-slate-800/60 border border-slate-700/50">
        {viewModes.map((mode) => {
          const Icon = mode.icon;
          const isActive = filters.viewMode === mode.value;
          return (
            <button
              key={mode.value}
              onClick={() => setFilters({ viewMode: mode.value })}
              className={cn(
                'flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-all',
                isActive
                  ? 'bg-blue-500/20 text-blue-400 shadow-inner'
                  : 'text-slate-400 hover:text-slate-200'
              )}
            >
              <Icon className="w-3.5 h-3.5" />
              {mode.label}
            </button>
          );
        })}
      </div>
    </div>
  );
};
