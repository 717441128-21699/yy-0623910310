import { cn } from '@/utils/format';

interface TagCloudProps {
  tags: { keyword: string; count: number }[];
  maxTags?: number;
  onTagClick?: (keyword: string) => void;
  className?: string;
}

export const TagCloud = ({
  tags,
  maxTags = 20,
  onTagClick,
  className,
}: TagCloudProps) => {
  const displayTags = tags.slice(0, maxTags);
  const maxCount = Math.max(...displayTags.map((t) => t.count));
  const minCount = Math.min(...displayTags.map((t) => t.count));

  const getSize = (count: number) => {
    if (maxCount === minCount) return 'text-base';
    const ratio = (count - minCount) / (maxCount - minCount);
    if (ratio > 0.8) return 'text-xl font-bold';
    if (ratio > 0.6) return 'text-lg font-semibold';
    if (ratio > 0.4) return 'text-base font-medium';
    if (ratio > 0.2) return 'text-sm';
    return 'text-xs';
  };

  const getColor = (index: number) => {
    const colors = [
      'text-red-400 hover:text-red-300 hover:bg-red-500/20',
      'text-amber-400 hover:text-amber-300 hover:bg-amber-500/20',
      'text-emerald-400 hover:text-emerald-300 hover:bg-emerald-500/20',
      'text-blue-400 hover:text-blue-300 hover:bg-blue-500/20',
      'text-purple-400 hover:text-purple-300 hover:bg-purple-500/20',
      'text-cyan-400 hover:text-cyan-300 hover:bg-cyan-500/20',
      'text-pink-400 hover:text-pink-300 hover:bg-pink-500/20',
      'text-indigo-400 hover:text-indigo-300 hover:bg-indigo-500/20',
    ];
    return colors[index % colors.length];
  };

  return (
    <div className={cn('flex flex-wrap gap-2 items-center', className)}>
      {displayTags.map((tag, index) => (
        <button
          key={tag.keyword}
          onClick={() => onTagClick?.(tag.keyword)}
          className={cn(
            'px-3 py-1.5 rounded-lg border border-slate-700/50',
            'transition-all duration-200',
            getSize(index),
            getColor(index),
            onTagClick && 'cursor-pointer',
            !onTagClick && 'cursor-default'
          )}
        >
          {tag.keyword}
          <span className="ml-1 text-xs opacity-70 font-mono">{tag.count}</span>
        </button>
      ))}
    </div>
  );
};
