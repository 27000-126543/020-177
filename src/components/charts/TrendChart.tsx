import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { MonthlyTrend } from '@/data/mockData';

interface TrendChartProps {
  data: MonthlyTrend[];
}

export default function TrendChart({ data }: TrendChartProps) {
  const chartData = data.map((item) => ({
    ...item,
    monthLabel: item.month.replace('2026-', '').replace('2025-', '') + '月',
  }));

  return (
    <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
      <h3 className="text-base font-semibold text-gray-900 mb-4">月度趋势分析</h3>
      <div className="h-72">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chartData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#F2F2F7" />
            <XAxis 
              dataKey="monthLabel" 
              stroke="#636366" 
              fontSize={12}
              tickLine={false}
              axisLine={false}
            />
            <YAxis 
              yAxisId="left"
              stroke="#636366" 
              fontSize={12}
              tickLine={false}
              axisLine={false}
            />
            <YAxis 
              yAxisId="right"
              orientation="right"
              stroke="#636366" 
              fontSize={12}
              tickLine={false}
              axisLine={false}
              domain={[50, 100]}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: '#FFFFFF',
                border: '1px solid #E5E5EA',
                borderRadius: '12px',
                boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)',
                fontSize: '12px',
              }}
            />
            <Legend 
              wrapperStyle={{ paddingTop: '20px' }}
              iconType="circle"
            />
            <Line
              yAxisId="left"
              type="monotone"
              dataKey="registeredCount"
              name="登记人数"
              stroke="#1E6FD9"
              strokeWidth={2.5}
              dot={{ r: 4, fill: '#1E6FD9', strokeWidth: 2, stroke: '#fff' }}
              activeDot={{ r: 6 }}
            />
            <Line
              yAxisId="left"
              type="monotone"
              dataKey="completedTeeth"
              name="完成牙位数"
              stroke="#34C759"
              strokeWidth={2.5}
              dot={{ r: 4, fill: '#34C759', strokeWidth: 2, stroke: '#fff' }}
              activeDot={{ r: 6 }}
            />
            <Line
              yAxisId="right"
              type="monotone"
              dataKey="revisitRate"
              name="复查到诊率(%)"
              stroke="#FF9500"
              strokeWidth={2.5}
              dot={{ r: 4, fill: '#FF9500', strokeWidth: 2, stroke: '#fff' }}
              activeDot={{ r: 6 }}
            />
            <Line
              yAxisId="right"
              type="monotone"
              dataKey="confirmRate"
              name="家长确认率(%)"
              stroke="#FF3B30"
              strokeWidth={2.5}
              dot={{ r: 4, fill: '#FF3B30', strokeWidth: 2, stroke: '#fff' }}
              activeDot={{ r: 6 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
