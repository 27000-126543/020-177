import { useState, useMemo } from 'react';
import { Users, CircleDashed, CalendarCheck, CheckCircle2, ArrowUpDown, Target } from 'lucide-react';
import KpiCard from '@/components/common/KpiCard';
import ProgressBar from '@/components/common/ProgressBar';
import TrendChart from '@/components/charts/TrendChart';
import { generateStoreDataByMonth, generateMonthlyTrend } from '@/data/mockData';
import { useAppStore } from '@/store/useStore';
import { formatPercent, getRateColor, getHeatmapColor } from '@/utils/helpers';

type SortField = 'registeredCount' | 'completedTeeth' | 'revisitRate' | 'confirmRate' | 'progress';
type SortOrder = 'asc' | 'desc';

export default function StoreProgress() {
  const { selectedMonth, selectedStore } = useAppStore();
  const [sortField, setSortField] = useState<SortField>('registeredCount');
  const [sortOrder, setSortOrder] = useState<SortOrder>('desc');

  const storeData = useMemo(() => generateStoreDataByMonth(selectedMonth), [selectedMonth]);
  const monthlyTrend = useMemo(() => generateMonthlyTrend(selectedMonth), [selectedMonth]);

  const totals = useMemo(() => {
    const filtered = selectedStore === '全部门店' 
      ? storeData 
      : storeData.filter(s => s.name === selectedStore);
    if (filtered.length === 0) {
      return { registeredCount: 0, completedTeeth: 0, targetCount: 0, avgRevisitRate: 0, avgConfirmRate: 0 };
    }
    return {
      registeredCount: filtered.reduce((sum, s) => sum + s.registeredCount, 0),
      completedTeeth: filtered.reduce((sum, s) => sum + s.completedTeeth, 0),
      targetCount: filtered.reduce((sum, s) => sum + s.targetCount, 0),
      avgRevisitRate: filtered.reduce((sum, s) => sum + s.revisitRate, 0) / filtered.length,
      avgConfirmRate: filtered.reduce((sum, s) => sum + s.confirmRate, 0) / filtered.length,
    };
  }, [storeData, selectedStore]);

  const sortedStores = useMemo(() => {
    let filtered = selectedStore === '全部门店' 
      ? storeData 
      : storeData.filter(s => s.name === selectedStore);
    
    return [...filtered].sort((a, b) => {
      let aVal: number, bVal: number;
      if (sortField === 'progress') {
        aVal = (a.registeredCount / a.targetCount) * 100;
        bVal = (b.registeredCount / b.targetCount) * 100;
      } else {
        aVal = a[sortField];
        bVal = b[sortField];
      }
      return sortOrder === 'asc' ? aVal - bVal : bVal - aVal;
    });
  }, [storeData, selectedStore, sortField, sortOrder]);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('desc');
    }
  };

  const maxRegistered = Math.max(...storeData.map(s => s.registeredCount), 1);

  return (
    <div className="p-6 space-y-6 animate-fade-in">
      <div className="grid grid-cols-4 gap-5">
        <KpiCard
          title="登记人数"
          value={totals.registeredCount}
          unit="人"
          icon={Users}
          trend={5.2}
          trendLabel="较上月"
          gradientFrom="from-primary-500"
          gradientTo="to-primary-700"
          delay={0}
        />
        <KpiCard
          title="完成牙位数"
          value={totals.completedTeeth}
          unit="颗"
          icon={CircleDashed}
          trend={3.8}
          trendLabel="较上月"
          gradientFrom="from-success-500"
          gradientTo="to-success-700"
          delay={100}
        />
        <KpiCard
          title="复查到诊率"
          value={totals.avgRevisitRate.toFixed(1)}
          unit="%"
          icon={CalendarCheck}
          trend={-2.1}
          trendLabel="较上月"
          gradientFrom="from-warning-500"
          gradientTo="to-warning-700"
          delay={200}
        />
        <KpiCard
          title="家长确认率"
          value={totals.avgConfirmRate.toFixed(1)}
          unit="%"
          icon={CheckCircle2}
          trend={1.5}
          trendLabel="较上月"
          gradientFrom="from-[#5856D6]"
          gradientTo="to-[#4A48C0]"
          delay={300}
        />
      </div>

      <div className="grid grid-cols-3 gap-5">
        <div className="col-span-2">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
              <h3 className="text-base font-semibold text-gray-900">门店进度明细</h3>
              <div className="text-xs text-gray-500">
                共 {sortedStores.length} 家门店 · {selectedMonth.replace('-', '年')}月
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-5 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                      门店名称
                    </th>
                    <th 
                      className="px-5 py-3 text-right text-xs font-semibold text-gray-600 uppercase tracking-wider cursor-pointer hover:bg-gray-100 transition-colors"
                      onClick={() => handleSort('registeredCount')}
                    >
                      <div className="flex items-center justify-end gap-1">
                        登记人数
                        <ArrowUpDown className={`w-3.5 h-3.5 ${sortField === 'registeredCount' ? 'text-primary-500' : 'text-gray-400'}`} />
                      </div>
                    </th>
                    <th 
                      className="px-5 py-3 text-right text-xs font-semibold text-gray-600 uppercase tracking-wider cursor-pointer hover:bg-gray-100 transition-colors"
                      onClick={() => handleSort('completedTeeth')}
                    >
                      <div className="flex items-center justify-end gap-1">
                        完成牙位
                        <ArrowUpDown className={`w-3.5 h-3.5 ${sortField === 'completedTeeth' ? 'text-primary-500' : 'text-gray-400'}`} />
                      </div>
                    </th>
                    <th 
                      className="px-5 py-3 text-right text-xs font-semibold text-gray-600 uppercase tracking-wider cursor-pointer hover:bg-gray-100 transition-colors"
                      onClick={() => handleSort('progress')}
                    >
                      <div className="flex items-center justify-end gap-1">
                        <Target className="w-3.5 h-3.5" />
                        完成进度
                        <ArrowUpDown className={`w-3.5 h-3.5 ${sortField === 'progress' ? 'text-primary-500' : 'text-gray-400'}`} />
                      </div>
                    </th>
                    <th 
                      className="px-5 py-3 text-right text-xs font-semibold text-gray-600 uppercase tracking-wider cursor-pointer hover:bg-gray-100 transition-colors"
                      onClick={() => handleSort('revisitRate')}
                    >
                      <div className="flex items-center justify-end gap-1">
                        复查到诊率
                        <ArrowUpDown className={`w-3.5 h-3.5 ${sortField === 'revisitRate' ? 'text-primary-500' : 'text-gray-400'}`} />
                      </div>
                    </th>
                    <th 
                      className="px-5 py-3 text-right text-xs font-semibold text-gray-600 uppercase tracking-wider cursor-pointer hover:bg-gray-100 transition-colors"
                      onClick={() => handleSort('confirmRate')}
                    >
                      <div className="flex items-center justify-end gap-1">
                        家长确认率
                        <ArrowUpDown className={`w-3.5 h-3.5 ${sortField === 'confirmRate' ? 'text-primary-500' : 'text-gray-400'}`} />
                      </div>
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {sortedStores.map((store, index) => {
                    const progress = (store.registeredCount / store.targetCount) * 100;
                    return (
                      <tr 
                        key={store.id} 
                        className={`hover:bg-gray-50 transition-colors ${getHeatmapColor(store.registeredCount, maxRegistered)}`}
                      >
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 bg-gradient-to-br from-gray-100 to-gray-200 rounded-lg flex items-center justify-center text-sm font-semibold text-gray-600">
                              {index + 1}
                            </div>
                            <div>
                              <span className="font-medium text-gray-900">{store.name}</span>
                              <div className="text-xs text-gray-400">{store.region} · {store.regionManager}</div>
                            </div>
                          </div>
                        </td>
                        <td className="px-5 py-4 text-right">
                          <div className="font-semibold text-gray-900">{store.registeredCount}</div>
                          <div className="text-xs text-gray-400">目标 {store.targetCount} 人</div>
                        </td>
                        <td className="px-5 py-4 text-right">
                          <div className="font-semibold text-gray-900">{store.completedTeeth}</div>
                          <div className="text-xs text-gray-400">人均 {store.avgTeethPerChild} 颗</div>
                        </td>
                        <td className="px-5 py-4">
                          <div className="w-32 ml-auto">
                            <ProgressBar value={progress} showLabel={true} />
                          </div>
                        </td>
                        <td className="px-5 py-4 text-right">
                          <span className={`font-semibold ${getRateColor(store.revisitRate)}`}>
                            {formatPercent(store.revisitRate)}
                          </span>
                        </td>
                        <td className="px-5 py-4 text-right">
                          <span className={`font-semibold ${getRateColor(store.confirmRate)}`}>
                            {formatPercent(store.confirmRate)}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
        
        <div className="col-span-1">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
            <h3 className="text-base font-semibold text-gray-900 mb-4">目标完成率排行</h3>
            <div className="space-y-4">
              {sortedStores.slice(0, 5).map((store, index) => {
                const progress = (store.registeredCount / store.targetCount) * 100;
                return (
                  <div key={store.id} className="space-y-1">
                    <div className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-2">
                        <span className={`w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold ${
                          index === 0 ? 'bg-warning-500 text-white' :
                          index === 1 ? 'bg-gray-400 text-white' :
                          index === 2 ? 'bg-orange-400 text-white' :
                          'bg-gray-200 text-gray-600'
                        }`}>
                          {index + 1}
                        </span>
                        <span className="text-gray-700 truncate max-w-[120px]">{store.name}</span>
                      </div>
                      <span className={`font-semibold ${getRateColor(progress)}`}>
                        {progress.toFixed(0)}%
                      </span>
                    </div>
                    <ProgressBar value={progress} showLabel={false} size="sm" />
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      <TrendChart data={monthlyTrend} />
    </div>
  );
}
