import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts';

interface DistributionChartProps {
  data: Record<string, number>;
  title?: string;
}

const TOOTH_COLORS = [
  '#1E6FD9', '#34C759', '#FF9500', '#FF3B30',
  '#5856D6', '#00C7BE', '#AF52DE', '#FF2D55',
];

export default function DistributionChart({ data, title = '牙位分布' }: DistributionChartProps) {
  const chartData = Object.entries(data).map(([tooth, count], index) => ({
    tooth,
    count,
    fill: TOOTH_COLORS[index % TOOTH_COLORS.length],
  }));

  return (
    <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 h-full">
      <h3 className="text-base font-semibold text-gray-900 mb-4">{title}</h3>
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData} margin={{ top: 5, right: 20, left: 20, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#F2F2F7" vertical={false} />
            <XAxis 
              dataKey="tooth" 
              stroke="#636366" 
              fontSize={12}
              tickLine={false}
              axisLine={false}
            />
            <YAxis 
              stroke="#636366" 
              fontSize={12}
              tickLine={false}
              axisLine={false}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: '#FFFFFF',
                border: '1px solid #E5E5EA',
                borderRadius: '12px',
                boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)',
                fontSize: '12px',
              }}
              formatter={(value: number) => [`${value} 颗`, '数量']}
            />
            <Bar dataKey="count" radius={[6, 6, 0, 0]}>
              {chartData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.fill} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
