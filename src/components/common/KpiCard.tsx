import { LucideIcon, TrendingUp, TrendingDown } from 'lucide-react';

interface KpiCardProps {
  title: string;
  value: string | number;
  unit?: string;
  icon: LucideIcon;
  trend?: number;
  trendLabel?: string;
  gradientFrom?: string;
  gradientTo?: string;
  delay?: number;
}

export default function KpiCard({
  title,
  value,
  unit,
  icon: Icon,
  trend,
  trendLabel,
  gradientFrom = 'from-primary-500',
  gradientTo = 'to-primary-700',
  delay = 0,
}: KpiCardProps) {
  const isPositive = trend && trend >= 0;

  return (
    <div
      className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 hover:shadow-md transition-all duration-300 animate-slide-up"
      style={{ animationDelay: `${delay}ms` }}
    >
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className="text-sm text-gray-500 font-medium mb-1">{title}</p>
          <div className="flex items-baseline gap-1">
            <span className="text-3xl font-bold text-gray-900 animate-number-pop">{value}</span>
            {unit && <span className="text-sm text-gray-500 ml-1">{unit}</span>}
          </div>
          {trend !== undefined && (
            <div className="flex items-center gap-1 mt-2">
              {isPositive ? (
                <TrendingUp className="w-3.5 h-3.5 text-success-600" />
              ) : (
                <TrendingDown className="w-3.5 h-3.5 text-danger-600" />
              )}
              <span className={`text-xs font-medium ${isPositive ? 'text-success-600' : 'text-danger-600'}`}>
                {Math.abs(trend)}%
              </span>
              {trendLabel && <span className="text-xs text-gray-400">{trendLabel}</span>}
            </div>
          )}
        </div>
        <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${gradientFrom} ${gradientTo} flex items-center justify-center shadow-lg shadow-primary-500/20`}>
          <Icon className="w-6 h-6 text-white" />
        </div>
      </div>
    </div>
  );
}
