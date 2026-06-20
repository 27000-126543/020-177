import { useState, useMemo } from 'react';
import { Search, User, Stethoscope, FileText, ClipboardCheck, CircleDashed, BarChart3 } from 'lucide-react';
import KpiCard from '@/components/common/KpiCard';
import ProgressBar from '@/components/common/ProgressBar';
import DistributionChart from '@/components/charts/DistributionChart';
import PieChart from '@/components/charts/PieChart';
import { doctorData, storeOptions } from '@/data/mockData';
import { useAppStore } from '@/store/useStore';
import { formatPercent, getRateColor } from '@/utils/helpers';

export default function DoctorQuality() {
  const { selectedStore } = useAppStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDoctor, setSelectedDoctor] = useState<string | null>(null);

  const filteredDoctors = useMemo(() => {
    let filtered = doctorData;
    if (selectedStore !== '全部门店') {
      filtered = filtered.filter(d => d.storeName === selectedStore);
    }
    if (searchTerm) {
      filtered = filtered.filter(d => 
        d.name.includes(searchTerm) || d.storeName.includes(searchTerm)
      );
    }
    return filtered;
  }, [selectedStore, searchTerm]);

  const qualityStats = useMemo(() => {
    if (filteredDoctors.length === 0) {
      return { avgTeeth: 0, avgMaterialRate: 0, avgAdviceRate: 0, totalCases: 0 };
    }
    return {
      avgTeeth: filteredDoctors.reduce((sum, d) => sum + d.avgTeeth, 0) / filteredDoctors.length,
      avgMaterialRate: filteredDoctors.reduce((sum, d) => sum + d.materialBatchRate, 0) / filteredDoctors.length,
      avgAdviceRate: filteredDoctors.reduce((sum, d) => sum + d.revisitAdviceRate, 0) / filteredDoctors.length,
      totalCases: filteredDoctors.reduce((sum, d) => sum + d.totalCases, 0),
    };
  }, [filteredDoctors]);

  const activeDoctor = useMemo(() => {
    if (selectedDoctor) {
      return doctorData.find(d => d.id === selectedDoctor) || filteredDoctors[0];
    }
    return filteredDoctors[0];
  }, [selectedDoctor, filteredDoctors]);

  const materialDistribution = [
    { name: '填写完整', value: Math.round(qualityStats.avgMaterialRate), color: '#34C759' },
    { name: '未填写', value: Math.round(100 - qualityStats.avgMaterialRate), color: '#FF3B30' },
  ];

  const adviceDistribution = [
    { name: '建议完整', value: Math.round(qualityStats.avgAdviceRate), color: '#1E6FD9' },
    { name: '建议缺失', value: Math.round(100 - qualityStats.avgAdviceRate), color: '#FF9500' },
  ];

  return (
    <div className="p-6 space-y-6 animate-fade-in">
      <div className="grid grid-cols-4 gap-5">
        <KpiCard
          title="医生总数"
          value={filteredDoctors.length}
          unit="人"
          icon={User}
          gradientFrom="from-primary-500"
          gradientTo="to-primary-700"
          delay={0}
        />
        <KpiCard
          title="人均牙位数"
          value={qualityStats.avgTeeth.toFixed(1)}
          unit="颗"
          icon={CircleDashed}
          gradientFrom="from-success-500"
          gradientTo="to-success-700"
          delay={100}
        />
        <KpiCard
          title="材料批号填写率"
          value={qualityStats.avgMaterialRate.toFixed(1)}
          unit="%"
          icon={FileText}
          trend={2.3}
          trendLabel="较上月"
          gradientFrom="from-warning-500"
          gradientTo="to-warning-700"
          delay={200}
        />
        <KpiCard
          title="复查建议完整率"
          value={qualityStats.avgAdviceRate.toFixed(1)}
          unit="%"
          icon={ClipboardCheck}
          trend={-1.2}
          trendLabel="较上月"
          gradientFrom="from-[#5856D6]"
          gradientTo="to-[#4A48C0]"
          delay={300}
        />
      </div>

      <div className="grid grid-cols-3 gap-5">
        <div className="col-span-2 bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <h3 className="text-base font-semibold text-gray-900">医生质量明细</h3>
              <span className="text-xs text-gray-500">共 {qualityStats.totalCases} 例病例</span>
            </div>
            <div className="relative">
              <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="搜索医生或门店..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9 pr-4 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 w-64 transition-all"
              />
            </div>
          </div>
          <div className="overflow-x-auto max-h-[500px] overflow-y-auto">
            <table className="w-full">
              <thead className="bg-gray-50 sticky top-0">
                <tr>
                  <th className="px-5 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    医生信息
                  </th>
                  <th className="px-5 py-3 text-center text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    病例数
                  </th>
                  <th className="px-5 py-3 text-center text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    平均牙位
                  </th>
                  <th className="px-5 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    材料批号填写率
                  </th>
                  <th className="px-5 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    复查建议完整率
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredDoctors.map((doctor) => (
                  <tr 
                    key={doctor.id}
                    onClick={() => setSelectedDoctor(doctor.id)}
                    className={`cursor-pointer transition-colors ${
                      selectedDoctor === doctor.id 
                        ? 'bg-primary-50' 
                        : 'hover:bg-gray-50'
                    }`}
                  >
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-gradient-to-br from-primary-100 to-primary-200 rounded-full flex items-center justify-center">
                          <Stethoscope className="w-5 h-5 text-primary-600" />
                        </div>
                        <div>
                          <div className="font-medium text-gray-900">{doctor.name}</div>
                          <div className="text-xs text-gray-500">{doctor.storeName}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4 text-center">
                      <span className="font-semibold text-gray-900">{doctor.totalCases}</span>
                    </td>
                    <td className="px-5 py-4 text-center">
                      <span className="font-semibold text-gray-900">{doctor.avgTeeth.toFixed(1)}</span>
                    </td>
                    <td className="px-5 py-4">
                      <div className="w-28">
                        <div className="flex items-center justify-between mb-1">
                          <span className={`text-xs font-semibold ${getRateColor(doctor.materialBatchRate, { good: 90, warn: 75 })}`}>
                            {formatPercent(doctor.materialBatchRate)}
                          </span>
                        </div>
                        <ProgressBar value={doctor.materialBatchRate} showLabel={false} size="sm" thresholds={{ good: 90, warn: 75 }} />
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <div className="w-28">
                        <div className="flex items-center justify-between mb-1">
                          <span className={`text-xs font-semibold ${getRateColor(doctor.revisitAdviceRate, { good: 90, warn: 75 })}`}>
                            {formatPercent(doctor.revisitAdviceRate)}
                          </span>
                        </div>
                        <ProgressBar value={doctor.revisitAdviceRate} showLabel={false} size="sm" thresholds={{ good: 90, warn: 75 }} />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="space-y-5">
          {activeDoctor && (
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 bg-gradient-to-br from-primary-500 to-primary-700 rounded-full flex items-center justify-center">
                  <Stethoscope className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">{activeDoctor.name}</h3>
                  <p className="text-xs text-gray-500">{activeDoctor.storeName}</p>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3 mb-4">
                <div className="bg-gray-50 rounded-xl p-3 text-center">
                  <div className="text-lg font-bold text-gray-900">{activeDoctor.totalCases}</div>
                  <div className="text-xs text-gray-500">总病例</div>
                </div>
                <div className="bg-gray-50 rounded-xl p-3 text-center">
                  <div className="text-lg font-bold text-gray-900">{activeDoctor.avgTeeth}</div>
                  <div className="text-xs text-gray-500">平均牙位</div>
                </div>
                <div className="bg-gray-50 rounded-xl p-3 text-center">
                  <div className="text-lg font-bold text-gray-900">
                    {Object.values(activeDoctor.teethDistribution).reduce((a, b) => a + b, 0)}
                  </div>
                  <div className="text-xs text-gray-500">总牙位数</div>
                </div>
              </div>
              <DistributionChart data={activeDoctor.teethDistribution} title="个人牙位分布" />
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-5">
        <PieChart data={materialDistribution} title="材料批号填写分布" />
        <PieChart data={adviceDistribution} title="复查建议完整分布" />
      </div>
    </div>
  );
}
