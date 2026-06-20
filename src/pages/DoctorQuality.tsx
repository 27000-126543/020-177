import { useState, useMemo } from 'react';
import {
  Search,
  User,
  Stethoscope,
  FileText,
  ClipboardCheck,
  CircleDashed,
  AlertTriangle,
  Filter,
  ChevronDown,
  X,
  Calendar,
  CheckCircle2,
} from 'lucide-react';
import KpiCard from '@/components/common/KpiCard';
import ProgressBar from '@/components/common/ProgressBar';
import DistributionChart from '@/components/charts/DistributionChart';
import PieChart from '@/components/charts/PieChart';
import {
  generateDoctorDataByMonth,
  generateCaseDetailsByMonth,
  riskLevelMap,
  DoctorData,
  CaseDetail,
} from '@/data/mockData';
import { useAppStore } from '@/store/useStore';
import { formatPercent, getRateColor } from '@/utils/helpers';

type RiskFilter = 'all' | 'high' | 'medium' | 'low';

export default function DoctorQuality() {
  const { selectedMonth, selectedStore } = useAppStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDoctorId, setSelectedDoctorId] = useState<string | null>(null);
  const [riskFilter, setRiskFilter] = useState<RiskFilter>('all');
  const [showCaseModal, setShowCaseModal] = useState<'material' | 'advice' | null>(null);

  const allDoctors = useMemo(() => generateDoctorDataByMonth(selectedMonth), [selectedMonth]);
  const allCases = useMemo(() => generateCaseDetailsByMonth(selectedMonth), [selectedMonth]);

  const filteredDoctors = useMemo(() => {
    let filtered = allDoctors;
    if (selectedStore !== '全部门店') {
      filtered = filtered.filter(d => d.storeName === selectedStore);
    }
    if (searchTerm) {
      filtered = filtered.filter(d => 
        d.name.includes(searchTerm) || d.storeName.includes(searchTerm)
      );
    }
    if (riskFilter !== 'all') {
      filtered = filtered.filter(d => d.riskLevel === riskFilter);
    }
    return filtered;
  }, [allDoctors, selectedStore, searchTerm, riskFilter]);

  const qualityStats = useMemo(() => {
    const doctors = filteredDoctors;
    if (doctors.length === 0) {
      return { avgTeeth: 0, avgMaterialRate: 0, avgAdviceRate: 0, totalCases: 0, highRiskCount: 0 };
    }
    return {
      avgTeeth: doctors.reduce((sum, d) => sum + d.avgTeeth, 0) / doctors.length,
      avgMaterialRate: doctors.reduce((sum, d) => sum + d.materialBatchRate, 0) / doctors.length,
      avgAdviceRate: doctors.reduce((sum, d) => sum + d.revisitAdviceRate, 0) / doctors.length,
      totalCases: doctors.reduce((sum, d) => sum + d.totalCases, 0),
      highRiskCount: doctors.filter(d => d.riskLevel === 'high').length,
    };
  }, [filteredDoctors]);

  const activeDoctor: DoctorData | null = useMemo(() => {
    if (selectedDoctorId) {
      return allDoctors.find(d => d.id === selectedDoctorId) || filteredDoctors[0] || null;
    }
    return filteredDoctors[0] || null;
  }, [selectedDoctorId, filteredDoctors, allDoctors]);

  const doctorCases: CaseDetail[] = useMemo(() => {
    if (!activeDoctor) return [];
    return allCases.filter(c => c.doctorName === activeDoctor.name);
  }, [activeDoctor, allCases]);

  const materialMissingCases = useMemo(
    () => doctorCases.filter(c => !c.hasMaterialBatch),
    [doctorCases]
  );

  const adviceMissingCases = useMemo(
    () => doctorCases.filter(c => !c.hasCompleteAdvice),
    [doctorCases]
  );

  const materialDistribution = [
    { name: '填写完整', value: Math.round(qualityStats.avgMaterialRate), color: '#34C759' },
    { name: '未填写', value: Math.max(0, Math.round(100 - qualityStats.avgMaterialRate)), color: '#FF3B30' },
  ];

  const adviceDistribution = [
    { name: '建议完整', value: Math.round(qualityStats.avgAdviceRate), color: '#1E6FD9' },
    { name: '建议缺失', value: Math.max(0, Math.round(100 - qualityStats.avgAdviceRate)), color: '#FF9500' },
  ];

  const riskFilters: { value: RiskFilter; label: string; color: string }[] = [
    { value: 'all', label: '全部风险', color: 'bg-gray-500' },
    { value: 'high', label: '高风险', color: 'bg-danger-500' },
    { value: 'medium', label: '中风险', color: 'bg-warning-500' },
    { value: 'low', label: '低风险', color: 'bg-success-500' },
  ];

  return (
    <div className="p-6 space-y-6 animate-fade-in">
      <div className="grid grid-cols-5 gap-5">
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
        <KpiCard
          title="需督导医生"
          value={qualityStats.highRiskCount}
          unit="人"
          icon={AlertTriangle}
          gradientFrom="from-danger-500"
          gradientTo="to-danger-700"
          delay={400}
        />
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-4 flex-wrap">
            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-gray-400" />
              <span className="text-sm font-medium text-gray-700">风险等级</span>
            </div>
            <div className="flex gap-2">
              {riskFilters.map((f) => (
                <button
                  key={f.value}
                  onClick={() => setRiskFilter(f.value)}
                  className={`
                    flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-all
                    ${riskFilter === f.value
                      ? `${f.color} text-white shadow-md`
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }
                  `}
                >
                  {f.label}
                </button>
              ))}
            </div>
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
      </div>

      <div className="grid grid-cols-3 gap-5">
        <div className="col-span-2 bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <h3 className="text-base font-semibold text-gray-900">医生质量明细</h3>
              <span className="text-xs text-gray-500">共 {qualityStats.totalCases} 例病例</span>
            </div>
          </div>
          <div className="overflow-x-auto max-h-[500px] overflow-y-auto">
            <table className="w-full">
              <thead className="bg-gray-50 sticky top-0 z-10">
                <tr>
                  <th className="px-5 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    医生信息
                  </th>
                  <th className="px-5 py-3 text-center text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    风险等级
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
                {filteredDoctors.map((doctor) => {
                  const riskConf = riskLevelMap[doctor.riskLevel];
                  return (
                    <tr 
                      key={doctor.id}
                      onClick={() => setSelectedDoctorId(doctor.id)}
                      className={`cursor-pointer transition-colors ${
                        selectedDoctorId === doctor.id 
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
                        <span className={`inline-flex items-center px-2.5 py-1 rounded-md text-xs font-semibold border ${riskConf.bgColor} ${riskConf.color}`}>
                          {riskConf.label}
                        </span>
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
                  );
                })}
                {filteredDoctors.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-5 py-12 text-center text-gray-400">
                      暂无符合条件的医生数据
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="space-y-5">
          {activeDoctor && (
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
                    activeDoctor.riskLevel === 'high' ? 'bg-gradient-to-br from-danger-400 to-danger-600' :
                    activeDoctor.riskLevel === 'medium' ? 'bg-gradient-to-br from-warning-400 to-warning-600' :
                    'bg-gradient-to-br from-success-400 to-success-600'
                  }`}>
                    <Stethoscope className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">{activeDoctor.name}</h3>
                    <p className="text-xs text-gray-500">{activeDoctor.storeName}</p>
                  </div>
                </div>
                <span className={`inline-flex items-center px-2.5 py-1 rounded-md text-xs font-semibold border ${riskLevelMap[activeDoctor.riskLevel].bgColor} ${riskLevelMap[activeDoctor.riskLevel].color}`}>
                  {riskLevelMap[activeDoctor.riskLevel].label}
                </span>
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

              <div className="grid grid-cols-2 gap-3 mb-4">
                <button
                  onClick={() => setShowCaseModal('material')}
                  className="p-3 bg-danger-50 hover:bg-danger-100 rounded-xl text-left transition-colors"
                >
                  <div className="flex items-center gap-2 mb-1">
                    <FileText className="w-4 h-4 text-danger-600" />
                    <span className="text-sm font-semibold text-danger-700">材料批号未填</span>
                  </div>
                  <div className="text-2xl font-bold text-danger-600">{materialMissingCases.length}</div>
                  <div className="text-xs text-danger-500">例病例</div>
                </button>
                <button
                  onClick={() => setShowCaseModal('advice')}
                  className="p-3 bg-warning-50 hover:bg-warning-100 rounded-xl text-left transition-colors"
                >
                  <div className="flex items-center gap-2 mb-1">
                    <ClipboardCheck className="w-4 h-4 text-warning-600" />
                    <span className="text-sm font-semibold text-warning-700">复查建议缺失</span>
                  </div>
                  <div className="text-2xl font-bold text-warning-600">{adviceMissingCases.length}</div>
                  <div className="text-xs text-warning-500">例病例</div>
                </button>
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

      {showCaseModal && activeDoctor && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 animate-fade-in">
          <div className="bg-white rounded-2xl w-full max-w-3xl max-h-[80vh] flex flex-col shadow-2xl animate-slide-up">
            <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold text-gray-900">
                  {showCaseModal === 'material' ? '材料批号未填写病例' : '复查建议缺失病例'}
                </h3>
                <p className="text-sm text-gray-500 mt-0.5">
                  {activeDoctor.name} · {activeDoctor.storeName} · 共 {showCaseModal === 'material' ? materialMissingCases.length : adviceMissingCases.length} 例
                </p>
              </div>
              <button
                onClick={() => setShowCaseModal(null)}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>
            <div className="flex-1 overflow-auto p-6">
              <table className="w-full">
                <thead className="bg-gray-50 sticky top-0">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600">儿童信息</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600">登记日期</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600">封闭牙位</th>
                    {showCaseModal === 'material' && (
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600">材料批号</th>
                    )}
                    {showCaseModal === 'advice' && (
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600">复查建议</th>
                    )}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {(showCaseModal === 'material' ? materialMissingCases : adviceMissingCases).map((c, idx) => (
                    <tr key={idx} className="hover:bg-gray-50">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center">
                            <User className="w-4 h-4 text-gray-500" />
                          </div>
                          <div>
                            <div className="font-medium text-gray-900 text-sm">{c.childName}</div>
                            <div className="text-xs text-gray-500">{c.childId}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1.5 text-sm text-gray-700">
                          <Calendar className="w-3.5 h-3.5 text-gray-400" />
                          {c.registerDate}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap gap-1">
                          {c.teeth.length > 0 ? c.teeth.map(t => (
                            <span key={t} className="px-2 py-0.5 bg-primary-50 text-primary-700 text-xs rounded-md font-medium">
                              {t}
                            </span>
                          )) : (
                            <span className="text-xs text-gray-400">无</span>
                          )}
                        </div>
                      </td>
                      {showCaseModal === 'material' && (
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-1.5">
                            <X className="w-4 h-4 text-danger-500" />
                            <span className="text-sm text-danger-600 font-medium">未填写</span>
                          </div>
                        </td>
                      )}
                      {showCaseModal === 'advice' && (
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-1.5">
                            <X className="w-4 h-4 text-warning-500" />
                            <span className="text-sm text-warning-600 font-medium">
                              {c.revisitAdvice || '完全缺失'}
                            </span>
                          </div>
                        </td>
                      )}
                    </tr>
                  ))}
                  {(showCaseModal === 'material' ? materialMissingCases : adviceMissingCases).length === 0 && (
                    <tr>
                      <td colSpan={4} className="px-4 py-12 text-center text-gray-400">
                        <CheckCircle2 className="w-12 h-12 mx-auto mb-2 text-success-300" />
                        <p>暂无此类问题病例，做得很好！</p>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
            <div className="px-6 py-4 border-t border-gray-100 bg-gray-50 flex justify-end rounded-b-2xl">
              <button
                onClick={() => setShowCaseModal(null)}
                className="px-5 py-2 bg-gray-200 hover:bg-gray-300 text-gray-700 font-medium rounded-lg transition-colors"
              >
                关闭
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
