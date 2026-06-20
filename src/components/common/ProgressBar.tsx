import { getProgressColor } from '@/utils/helpers';

interface ProgressBarProps {
  value: number;
  max?: number;
  showLabel?: boolean;
  size?: 'sm' | 'md';
  thresholds?: { good: number; warn: number };
}

export default function ProgressBar({
  value,
  max = 100,
  showLabel = true,
  size = 'md',
  thresholds = { good: 85, warn: 70 },
}: ProgressBarProps) {
  const percentage = Math.min(100, (value / max) * 100);
  const colorClass = getProgressColor(percentage, thresholds);
  const heightClass = size === 'sm' ? 'h-1.5' : 'h-2';

  return (
    <div className="w-full">
      <div className="flex items-center justify-between mb-1">
        {showLabel && (
          <span className="text-xs text-gray-500">{percentage.toFixed(1)}%</span>
        )}
      </div>
      <div className={`w-full bg-gray-100 rounded-full overflow-hidden ${heightClass}`}>
        <div
          className={`${heightClass} ${colorClass} rounded-full transition-all duration-700 ease-out`}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}
