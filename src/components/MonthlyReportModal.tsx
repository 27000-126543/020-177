import { useMemo, useState } from 'react';
import {
  X, FileText, Building2, Stethoscope, AlertTriangle, Trophy,
  Download, Printer, CheckCircle, Clock, Edit3, XCircle, MapPin,
} from 'lucide-react';
import { useAppStore } from '@/store/useStore';
import {
  generateStoreDataByMonth, generateDoctorDataByMonth, generateExceptionDataByMonth,
  riskLevelMap, followUpStatusMap, getRegionStoreMap,
} from '@/data/mockData';
import { formatPercent, getRateColor } from '@/utils/helpers';

interface MonthlyReportModalProps { onClose: () => void }

export default function MonthlyReportModal({ onClose }: MonthlyReportModalProps) {
  const { selectedMonth, getExceptionsForMonth, getSupervision } = useAppStore();
  const [exporting, setExporting] = useState(false);

  const stores = useMemo(() => generateStoreDataByMonth(selectedMonth), [selectedMonth]);
  const doctors = useMemo(() => generateDoctorDataByMonth(selectedMonth), [selectedMonth]);
  const baseExceptions = useMemo(() => generateExceptionDataByMonth(selectedMonth), [selectedMonth]);
  const exceptions = useMemo(() => getExceptionsForMonth(selectedMonth, baseExceptions), [selectedMonth, baseExceptions, getExceptionsForMonth]);
  const regionStoreMap = useMemo(() => getRegionStoreMap(), []);

  const storeRanking = useMemo(() => [...stores].map(s => ({ ...s, progress: (s.registeredCount / s.targetCount) * 100 })).sort((a, b) => b.progress - a.progress), [stores]);

  const regionStats = useMemo(() => {
    return Object.entries(regionStoreMap).map(([region, storeNames]) => {
      const regionStores = stores.filter(s => storeNames.includes(s.name));
      const regionDoctors = doctors.filter(d => storeNames.includes(d.storeName));
      const regionExceptions = exceptions.filter(e => storeNames.includes(e.storeName));
      const regionHandled = regionExceptions.filter(e => e.status !== 'pending').length;
      const totalRegistered = regionStores.reduce((s, st) => s + st.registeredCount, 0);
      const totalTarget = regionStores.reduce((s, st) => s + st.targetCount, 0);
      const manager = regionStores[0]?.regionManager || '';
      return {
        region, manager, storeCount: storeNames.length,
        totalRegistered, totalTarget,
        completionRate: totalTarget > 0 ? (totalRegistered / totalTarget) * 100 : 0,
        avgRevisitRate: regionStores.length > 0 ? regionStores.reduce((s, st) => s + st.revisitRate, 0) / regionStores.length : 0,
        highRiskCount: regionDoctors.filter(d => d.riskLevel === 'high').length,
        exceptionTotal: regionExceptions.length,
        exceptionHandled: regionHandled,
        exceptionHandleRate: regionExceptions.length > 0 ? (regionHandled / regionExceptions.length) * 100 : 0,
      };
    });
  }, [stores, doctors, exceptions, regionStoreMap]);

  const highRiskDoctors = useMemo(() => {
    return doctors.filter(d => d.riskLevel === 'high' || d.riskLevel === 'medium').map(d => {
      const store = stores.find(s => s.name === d.storeName);
      const sup = getSupervision(selectedMonth, d.id);
      return { ...d, region: store?.region || '', regionManager: store?.regionManager || '', supervision: sup };
    });
  }, [doctors, stores, selectedMonth, getSupervision]);

  const exceptionStats = useMemo(() => {
    const total = exceptions.length;
    const pending = exceptions.filter(e => e.status === 'pending').length;
    const verified = exceptions.filter(e => e.status === 'verified').length;
    const needSupplement = exceptions.filter(e => e.status === 'needSupplement').length;
    const cancelled = exceptions.filter(e => e.status === 'cancelled').length;
    const handled = total - pending;
    const handleRate = total > 0 ? (handled / total) * 100 : 0;
    const emptyToothCount = exceptions.filter(e => e.exceptionType === 'emptyTooth').length;
    return { total, pending, verified, needSupplement, cancelled, handled, handleRate, emptyToothCount };
  }, [exceptions]);

  const overallStats = useMemo(() => ({
    totalRegistered: stores.reduce((s, st) => s + st.registeredCount, 0),
    totalTeeth: stores.reduce((s, st) => s + st.completedTeeth, 0),
    avgRevisit: stores.reduce((s, st) => s + st.revisitRate, 0) / stores.length,
    avgConfirm: stores.reduce((s, st) => s + st.confirmRate, 0) / stores.length,
  }), [stores]);

  const handleExportCSV = () => {
    setExporting(true);
    const lines: string[] = [];
    lines.push(`窝沟封闭项目月度运营报告 - ${selectedMonth.replace('-', '年')}月`);
    lines.push('');
    lines.push('一、总体数据汇总');
    lines.push(`登记人数,${overallStats.totalRegistered}`);
    lines.push(`完成牙位数,${overallStats.totalTeeth}`);
    lines.push(`复查到诊率,${overallStats.avgRevisit.toFixed(1)}%`);
    lines.push(`家长确认率,${overallStats.avgConfirm.toFixed(1)}%`);
    lines.push('');
    lines.push('二、区域维度汇总');
    lines.push('区域,区域负责人,门店数,登记人数,目标人数,完成率,复查到诊率,高风险医生数,异常总数,异常处理率');
    regionStats.forEach(r => {
      lines.push(`${r.region},${r.manager},${r.storeCount},${r.totalRegistered},${r.totalTarget},${r.completionRate.toFixed(1)}%,${r.avgRevisitRate.toFixed(1)}%,${r.highRiskCount},${r.exceptionTotal},${r.exceptionHandleRate.toFixed(1)}%`);
    });
    lines.push('');
    lines.push('三、门店目标完成率排名');
    lines.push('排名,区域,门店名称,登记人数,目标人数,完成率,复查到诊率,家长确认率');
    storeRanking.forEach((s, i) => {
      lines.push(`${i + 1},${s.region},${s.name},${s.registeredCount},${s.targetCount},${s.progress.toFixed(1)}%,${s.revisitRate.toFixed(1)}%,${s.confirmRate.toFixed(1)}%`);
    });
    lines.push('');
    lines.push('四、需督导医生（含区域及跟进状态）');
    lines.push('医生姓名,所属门店,区域,区域负责人,风险等级,材料批号填写率,复查建议完整率,跟进状态,督导建议,计划复查日期');
    highRiskDoctors.forEach(d => {
      lines.push(`${d.name},${d.storeName},${d.region},${d.regionManager},${riskLevelMap[d.riskLevel].label},${d.materialBatchRate.toFixed(1)}%,${d.revisitAdviceRate.toFixed(1)}%,${d.supervision ? followUpStatusMap[d.supervision.followUpStatus].label : '未跟进'},${d.supervision?.suggestion || ''},${d.supervision?.plannedReviewDate || ''}`);
    });
    lines.push('');
    lines.push('五、异常处理进度');
    lines.push(`异常总数,${exceptionStats.total}`);
    lines.push(`待处理,${exceptionStats.pending}`);
    lines.push(`已核实,${exceptionStats.verified}`);
    lines.push(`需补录,${exceptionStats.needSupplement}`);
    lines.push(`已作废,${exceptionStats.cancelled}`);
    lines.push(`牙位为空,${exceptionStats.emptyToothCount}`);
    lines.push(`处理率,${exceptionStats.handleRate.toFixed(1)}%`);

    const csvContent = '\uFEFF' + lines.join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `窝沟封闭项目月报_${selectedMonth}.csv`;
    link.click();
    setTimeout(() => setExporting(false), 500);
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 animate-fade-in print:bg-white print:p-0">
      <div className="bg-white rounded-2xl w-full max-w-5xl max-h-[90vh] flex flex-col shadow-2xl animate-slide-up print:shadow-none print:rounded-none print:max-h-none">
        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between print:hidden">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-primary-700 rounded-xl flex items-center justify-center"><FileText className="w-5 h-5 text-white" /></div>
            <div><h3 className="text-lg font-semibold text-gray-900">总部月度运营报告</h3><p className="text-sm text-gray-500">{selectedMonth.replace('-', '年')}月 · 窝沟封闭项目</p></div>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={handleExportCSV} disabled={exporting} className="flex items-center gap-2 px-4 py-2 bg-primary-500 hover:bg-primary-600 disabled:bg-primary-300 text-white text-sm font-medium rounded-lg transition-colors"><Download className="w-4 h-4" />{exporting ? '导出中...' : '导出CSV'}</button>
            <button onClick={() => window.print()} className="flex items-center gap-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 text-sm font-medium rounded-lg transition-colors"><Printer className="w-4 h-4" />打印</button>
            <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg transition-colors"><X className="w-5 h-5 text-gray-500" /></button>
          </div>
        </div>

        <div className="flex-1 overflow-auto p-8 print:overflow-visible print:p-6">
          <div className="print:block hidden mb-8"><h1 className="text-2xl font-bold text-gray-900 text-center mb-2">窝沟封闭项目月度运营报告</h1><p className="text-center text-gray-500">{selectedMonth.replace('-', '年')}月</p></div>

          <section className="mb-8">
            <div className="flex items-center gap-2 mb-4"><Trophy className="w-5 h-5 text-primary-600" /><h4 className="text-base font-semibold text-gray-900">一、总体数据汇总</h4></div>
            <div className="grid grid-cols-4 gap-4">
              <div className="bg-gradient-to-br from-primary-50 to-primary-100 rounded-xl p-4"><div className="text-sm text-primary-700 font-medium mb-1">登记人数</div><div className="text-2xl font-bold text-primary-900">{overallStats.totalRegistered}<span className="text-sm font-normal ml-1">人</span></div></div>
              <div className="bg-gradient-to-br from-success-50 to-success-100 rounded-xl p-4"><div className="text-sm text-success-700 font-medium mb-1">完成牙位数</div><div className="text-2xl font-bold text-success-900">{overallStats.totalTeeth}<span className="text-sm font-normal ml-1">颗</span></div></div>
              <div className="bg-gradient-to-br from-warning-50 to-warning-100 rounded-xl p-4"><div className="text-sm text-warning-700 font-medium mb-1">复查到诊率</div><div className="text-2xl font-bold text-warning-900">{overallStats.avgRevisit.toFixed(1)}<span className="text-sm font-normal ml-1">%</span></div></div>
              <div className="bg-gradient-to-br from-[#5856D6]/10 to-[#5856D6]/20 rounded-xl p-4"><div className="text-sm text-[#5856D6] font-medium mb-1">家长确认率</div><div className="text-2xl font-bold text-[#5856D6]">{overallStats.avgConfirm.toFixed(1)}<span className="text-sm font-normal ml-1">%</span></div></div>
            </div>
          </section>

          <section className="mb-8">
            <div className="flex items-center gap-2 mb-4"><MapPin className="w-5 h-5 text-primary-600" /><h4 className="text-base font-semibold text-gray-900">二、区域维度汇总</h4></div>
            <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
              <table className="w-full">
                <thead className="bg-gray-50"><tr>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600">区域</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600">负责人</th>
                  <th className="px-4 py-3 text-center text-xs font-semibold text-gray-600">门店数</th>
                  <th className="px-4 py-3 text-right text-xs font-semibold text-gray-600">完成率</th>
                  <th className="px-4 py-3 text-right text-xs font-semibold text-gray-600">复查到诊率</th>
                  <th className="px-4 py-3 text-center text-xs font-semibold text-gray-600">高风险医生</th>
                  <th className="px-4 py-3 text-right text-xs font-semibold text-gray-600">异常处理率</th>
                </tr></thead>
                <tbody className="divide-y divide-gray-100">
                  {regionStats.map(r => (
                    <tr key={r.region} className="hover:bg-gray-50">
                      <td className="px-4 py-3 font-medium text-gray-900">{r.region}</td>
                      <td className="px-4 py-3 text-gray-600">{r.manager}</td>
                      <td className="px-4 py-3 text-center text-gray-900">{r.storeCount}</td>
                      <td className="px-4 py-3 text-right"><span className={`font-semibold ${getRateColor(r.completionRate)}`}>{r.completionRate.toFixed(1)}%</span></td>
                      <td className="px-4 py-3 text-right"><span className={`font-medium ${getRateColor(r.avgRevisitRate)}`}>{r.avgRevisitRate.toFixed(1)}%</span></td>
                      <td className="px-4 py-3 text-center">{r.highRiskCount > 0 ? <span className="text-danger-600 font-semibold">{r.highRiskCount}</span> : <span className="text-success-600">0</span>}</td>
                      <td className="px-4 py-3 text-right"><span className={`font-semibold ${getRateColor(r.exceptionHandleRate, { good: 80, warn: 50 })}`}>{r.exceptionHandleRate.toFixed(1)}%</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="mb-8">
            <div className="flex items-center gap-2 mb-4"><Building2 className="w-5 h-5 text-primary-600" /><h4 className="text-base font-semibold text-gray-900">三、门店目标完成率排名</h4></div>
            <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
              <table className="w-full">
                <thead className="bg-gray-50"><tr>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 w-16">排名</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600">区域</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600">门店名称</th>
                  <th className="px-4 py-3 text-right text-xs font-semibold text-gray-600">登记/目标</th>
                  <th className="px-4 py-3 text-right text-xs font-semibold text-gray-600">完成率</th>
                  <th className="px-4 py-3 text-right text-xs font-semibold text-gray-600">复查到诊率</th>
                  <th className="px-4 py-3 text-right text-xs font-semibold text-gray-600">家长确认率</th>
                </tr></thead>
                <tbody className="divide-y divide-gray-100">
                  {storeRanking.map((s, i) => (
                    <tr key={s.id} className="hover:bg-gray-50">
                      <td className="px-4 py-3"><span className={`w-6 h-6 inline-flex items-center justify-center rounded-full text-xs font-bold ${i === 0 ? 'bg-warning-500 text-white' : i === 1 ? 'bg-gray-400 text-white' : i === 2 ? 'bg-orange-400 text-white' : 'bg-gray-100 text-gray-600'}`}>{i + 1}</span></td>
                      <td className="px-4 py-3 text-gray-600 text-sm">{s.region}</td>
                      <td className="px-4 py-3 font-medium text-gray-900">{s.name}</td>
                      <td className="px-4 py-3 text-right text-sm">{s.registeredCount}/{s.targetCount}</td>
                      <td className="px-4 py-3 text-right"><span className={`font-semibold ${getRateColor(s.progress)}`}>{s.progress.toFixed(1)}%</span></td>
                      <td className="px-4 py-3 text-right"><span className={`font-medium ${getRateColor(s.revisitRate)}`}>{formatPercent(s.revisitRate)}</span></td>
                      <td className="px-4 py-3 text-right"><span className={`font-medium ${getRateColor(s.confirmRate)}`}>{formatPercent(s.confirmRate)}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="mb-8">
            <div className="flex items-center gap-2 mb-4"><Stethoscope className="w-5 h-5 text-primary-600" /><h4 className="text-base font-semibold text-gray-900">四、需督导医生（含跟进状态）</h4><span className="text-xs text-gray-500">（共 {highRiskDoctors.length} 人）</span></div>
            {highRiskDoctors.length > 0 ? (
              <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
                <table className="w-full">
                  <thead className="bg-gray-50"><tr>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600">医生</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600">门店/区域</th>
                    <th className="px-4 py-3 text-center text-xs font-semibold text-gray-600">风险</th>
                    <th className="px-4 py-3 text-right text-xs font-semibold text-gray-600">批号填写率</th>
                    <th className="px-4 py-3 text-right text-xs font-semibold text-gray-600">建议完整率</th>
                    <th className="px-4 py-3 text-center text-xs font-semibold text-gray-600">跟进状态</th>
                  </tr></thead>
                  <tbody className="divide-y divide-gray-100">
                    {highRiskDoctors.map(d => (
                      <tr key={d.id} className="hover:bg-gray-50">
                        <td className="px-4 py-3 font-medium text-gray-900">{d.name}</td>
                        <td className="px-4 py-3"><div className="text-sm text-gray-900">{d.storeName}</div><div className="text-xs text-gray-500">{d.region} · {d.regionManager}</div></td>
                        <td className="px-4 py-3 text-center"><span className={`inline-flex items-center px-2 py-1 rounded-md text-xs font-semibold border ${riskLevelMap[d.riskLevel].bgColor} ${riskLevelMap[d.riskLevel].color}`}>{riskLevelMap[d.riskLevel].label}</span></td>
                        <td className="px-4 py-3 text-right"><span className={`font-semibold ${getRateColor(d.materialBatchRate, { good: 90, warn: 75 })}`}>{formatPercent(d.materialBatchRate)}</span></td>
                        <td className="px-4 py-3 text-right"><span className={`font-semibold ${getRateColor(d.revisitAdviceRate, { good: 90, warn: 75 })}`}>{formatPercent(d.revisitAdviceRate)}</span></td>
                        <td className="px-4 py-3 text-center">{d.supervision ? <span className={`inline-flex items-center px-2 py-1 rounded-md text-xs font-semibold border ${followUpStatusMap[d.supervision.followUpStatus].bgColor} ${followUpStatusMap[d.supervision.followUpStatus].color}`}>{followUpStatusMap[d.supervision.followUpStatus].label}</span> : <span className="text-xs text-gray-400">未跟进</span>}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="bg-success-50 border border-success-200 rounded-xl p-6 text-center"><CheckCircle className="w-10 h-10 text-success-500 mx-auto mb-2" /><p className="text-success-700 font-medium">本月无中高风险医生，所有医生质量达标！</p></div>
            )}
          </section>

          <section className="mb-8">
            <div className="flex items-center gap-2 mb-4"><AlertTriangle className="w-5 h-5 text-primary-600" /><h4 className="text-base font-semibold text-gray-900">五、异常处理进度</h4></div>
            <div className="grid grid-cols-5 gap-4 mb-4">
              <div className="bg-gray-50 rounded-xl p-4"><div className="flex items-center gap-2 mb-2"><FileText className="w-4 h-4 text-gray-500" /><span className="text-sm font-medium text-gray-600">异常总数</span></div><div className="text-2xl font-bold text-gray-900">{exceptionStats.total}</div></div>
              <div className="bg-warning-50 rounded-xl p-4"><div className="flex items-center gap-2 mb-2"><Clock className="w-4 h-4 text-warning-600" /><span className="text-sm font-medium text-warning-700">待处理</span></div><div className="text-2xl font-bold text-warning-700">{exceptionStats.pending}</div></div>
              <div className="bg-success-50 rounded-xl p-4"><div className="flex items-center gap-2 mb-2"><CheckCircle className="w-4 h-4 text-success-600" /><span className="text-sm font-medium text-success-700">已核实</span></div><div className="text-2xl font-bold text-success-700">{exceptionStats.verified}</div></div>
              <div className="bg-danger-50 rounded-xl p-4"><div className="flex items-center gap-2 mb-2"><XCircle className="w-4 h-4 text-danger-600" /><span className="text-sm font-medium text-danger-700">牙位为空</span></div><div className="text-2xl font-bold text-danger-700">{exceptionStats.emptyToothCount}</div></div>
              <div className="bg-primary-50 rounded-xl p-4"><div className="flex items-center gap-2 mb-2"><Edit3 className="w-4 h-4 text-primary-600" /><span className="text-sm font-medium text-primary-700">需补录</span></div><div className="text-2xl font-bold text-primary-700">{exceptionStats.needSupplement}</div></div>
            </div>
            <div className="bg-white border border-gray-200 rounded-xl p-4">
              <div className="flex items-center justify-between mb-2"><span className="text-sm font-medium text-gray-700">整体处理进度</span><span className={`text-sm font-bold ${getRateColor(exceptionStats.handleRate, { good: 80, warn: 50 })}`}>{exceptionStats.handleRate.toFixed(1)}%</span></div>
              <div className="w-full h-3 bg-gray-100 rounded-full overflow-hidden"><div className={`h-full rounded-full transition-all duration-700 ${exceptionStats.handleRate >= 80 ? 'bg-success-500' : exceptionStats.handleRate >= 50 ? 'bg-warning-500' : 'bg-danger-500'}`} style={{ width: `${exceptionStats.handleRate}%` }} /></div>
              <div className="flex justify-between mt-2 text-xs text-gray-500"><span>已处理 {exceptionStats.handled} 项</span><span>剩余 {exceptionStats.pending} 项</span></div>
            </div>
          </section>

          <section className="text-center text-gray-400 text-xs pt-4 border-t border-gray-100">报告生成时间：{new Date().toLocaleString('zh-CN')} · 窝沟封闭项目数据看板</section>
        </div>
      </div>
    </div>
  );
}
