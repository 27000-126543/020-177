import { useState, useMemo } from 'react';
import {
  AlertTriangle,
  CheckCircle,
  XCircle,
  Clock,
  Edit3,
  CheckSquare,
  Filter,
  ChevronDown,
  MessageSquare,
  Calendar,
  User,
  MapPin,
  Stethoscope,
  AlertOctagon,
  Hash,
} from 'lucide-react';
import KpiCard from '@/components/common/KpiCard';
import StatusTag from '@/components/common/StatusTag';
import PieChart from '@/components/charts/PieChart';
import {
  generateExceptionDataByMonth,
  exceptionTypeMap,
  exceptionStatusMap,
  ExceptionType,
  ExceptionStatus,
  ExceptionRecord,
} from '@/data/mockData';
import { useAppStore } from '@/store/useStore';

const typeFilters: { value: ExceptionType | 'all'; label: string; icon: typeof AlertTriangle }[] = [
  { value: 'all', label: '全部异常', icon: AlertOctagon },
  { value: 'duplicate', label: '重复登记', icon: Hash },
  { value: 'emptyTooth', label: '牙位为空', icon: XCircle },
  { value: 'noRevisitDate', label: '无回访日期', icon: Calendar },
  { value: 'overdue', label: '复查超期', icon: Clock },
];

const statusFilters: { value: ExceptionStatus | 'all'; label: string }[] = [
  { value: 'all', label: '全部状态' },
  { value: 'pending', label: '待处理' },
  { value: 'verified', label: '已核实' },
  { value: 'needSupplement', label: '需补录' },
  { value: 'cancelled', label: '已作废' },
];

export default function ExceptionList() {
  const {
    selectedStore,
    selectedMonth,
    getExceptionsForMonth,
    updateExceptionStatus,
    batchUpdateStatus,
  } = useAppStore();
  const [typeFilter, setTypeFilter] = useState<ExceptionType | 'all'>('all');
  const [statusFilter, setStatusFilter] = useState<ExceptionStatus | 'all'>('all');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editNote, setEditNote] = useState('');

  const baseExceptions = useMemo(
    () => generateExceptionDataByMonth(selectedMonth),
    [selectedMonth]
  );

  const exceptions = useMemo(
    () => getExceptionsForMonth(selectedMonth, baseExceptions),
    [selectedMonth, baseExceptions, getExceptionsForMonth]
  );

  const displayData = useMemo(() => {
    let data = exceptions;
    if (selectedStore !== '全部门店') {
      data = data.filter(e => e.storeName === selectedStore);
    }
    if (typeFilter !== 'all') {
      data = data.filter(e => e.exceptionType === typeFilter);
    }
    if (statusFilter !== 'all') {
      data = data.filter(e => e.status === statusFilter);
    }
    return data;
  }, [exceptions, selectedStore, typeFilter, statusFilter]);

  const stats = useMemo(() => {
    const filtered = selectedStore === '全部门店' 
      ? exceptions 
      : exceptions.filter(e => e.storeName === selectedStore);
    
    return {
      total: filtered.length,
      pending: filtered.filter(e => e.status === 'pending').length,
      verified: filtered.filter(e => e.status === 'verified').length,
      needSupplement: filtered.filter(e => e.status === 'needSupplement').length,
      cancelled: filtered.filter(e => e.status === 'cancelled').length,
      duplicate: filtered.filter(e => e.exceptionType === 'duplicate').length,
      emptyTooth: filtered.filter(e => e.exceptionType === 'emptyTooth').length,
      noRevisitDate: filtered.filter(e => e.exceptionType === 'noRevisitDate').length,
      overdue: filtered.filter(e => e.exceptionType === 'overdue').length,
    };
  }, [exceptions, selectedStore]);

  const typeDistribution = [
    { name: '重复登记', value: stats.duplicate, color: '#FF9500' },
    { name: '牙位为空', value: stats.emptyTooth, color: '#FF3B30' },
    { name: '无回访日期', value: stats.noRevisitDate, color: '#FFCC00' },
    { name: '复查超期', value: stats.overdue, color: '#5856D6' },
  ];

  const handleSelectAll = () => {
    if (selectedIds.length === displayData.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(displayData.map(e => e.id));
    }
  };

  const handleSelect = (id: string) => {
    if (selectedIds.includes(id)) {
      setSelectedIds(selectedIds.filter(i => i !== id));
    } else {
      setSelectedIds([...selectedIds, id]);
    }
  };

  const handleStatusChange = (id: string, status: ExceptionStatus) => {
    updateExceptionStatus(selectedMonth, id, status, editNote.trim() || undefined);
    setEditingId(null);
    setEditNote('');
  };

  const handleBatchStatusChange = (status: ExceptionStatus) => {
    if (selectedIds.length > 0) {
      batchUpdateStatus(selectedMonth, selectedIds, status);
      setSelectedIds([]);
    }
  };

  const startEditing = (record: ExceptionRecord) => {
    setEditingId(record.id);
    setEditNote(record.handleNote || '');
  };

  return (
    <div className="p-6 space-y-6 animate-fade-in">
      <div className="grid grid-cols-5 gap-5">
        <KpiCard
          title="异常总数"
          value={stats.total}
          unit="项"
          icon={AlertTriangle}
          trend={-12.5}
          trendLabel="较上月"
          gradientFrom="from-danger-500"
          gradientTo="to-danger-700"
          delay={0}
        />
        <KpiCard
          title="待处理"
          value={stats.pending}
          unit="项"
          icon={Clock}
          gradientFrom="from-warning-500"
          gradientTo="to-warning-700"
          delay={100}
        />
        <KpiCard
          title="已核实"
          value={stats.verified}
          unit="项"
          icon={CheckCircle}
          gradientFrom="from-success-500"
          gradientTo="to-success-700"
          delay={200}
        />
        <KpiCard
          title="需补录"
          value={stats.needSupplement}
          unit="项"
          icon={Edit3}
          gradientFrom="from-primary-500"
          gradientTo="to-primary-700"
          delay={300}
        />
        <KpiCard
          title="已作废"
          value={stats.cancelled}
          unit="项"
          icon={XCircle}
          gradientFrom="from-gray-500"
          gradientTo="to-gray-700"
          delay={400}
        />
      </div>

      <div className="grid grid-cols-3 gap-5">
        <div className="col-span-2 space-y-5">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Filter className="w-4 h-4 text-gray-400" />
                <span className="text-sm font-medium text-gray-700">异常类型</span>
              </div>
              <span className="text-xs text-gray-500">{selectedMonth.replace('-', '年')}月数据</span>
            </div>
            <div className="flex gap-2 flex-wrap">
              {typeFilters.map((filter) => {
                const Icon = filter.icon;
                const isActive = typeFilter === filter.value;
                const count = filter.value === 'all' ? stats.total : stats[filter.value as keyof typeof stats];
                return (
                  <button
                    key={filter.value}
                    onClick={() => setTypeFilter(filter.value)}
                    className={`
                      flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium transition-all
                      ${isActive
                        ? 'bg-primary-500 text-white shadow-md shadow-primary-500/30'
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                      }
                    `}
                  >
                    <Icon className="w-4 h-4" />
                    {filter.label}
                    <span className={`
                      px-1.5 py-0.5 rounded text-xs font-semibold
                      ${isActive ? 'bg-white/20 text-white' : 'bg-white text-gray-500'}
                    `}>
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <h3 className="text-base font-semibold text-gray-900">异常清单</h3>
                <span className="text-xs text-gray-500">共 {displayData.length} 条记录</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="relative">
                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value as ExceptionStatus | 'all')}
                    className="appearance-none text-sm border border-gray-200 rounded-lg px-4 py-2 pr-10 bg-white text-gray-700 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all"
                  >
                    {statusFilters.map((f) => (
                      <option key={f.value} value={f.value}>
                        {f.label}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="w-4 h-4 text-gray-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>
                {selectedIds.length > 0 && (
                  <div className="flex items-center gap-2 pl-3 border-l border-gray-200">
                    <span className="text-sm text-gray-500">已选 {selectedIds.length} 项</span>
                    <button
                      onClick={() => handleBatchStatusChange('verified')}
                      className="flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-success-600 bg-success-50 hover:bg-success-100 rounded-lg transition-colors"
                    >
                      <CheckCircle className="w-3.5 h-3.5" />
                      批量核实
                    </button>
                    <button
                      onClick={() => handleBatchStatusChange('needSupplement')}
                      className="flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-primary-600 bg-primary-50 hover:bg-primary-100 rounded-lg transition-colors"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      批量补录
                    </button>
                  </div>
                )}
              </div>
            </div>

            <div className="overflow-x-auto max-h-[600px] overflow-y-auto">
              <table className="w-full">
                <thead className="bg-gray-50 sticky top-0 z-10">
                  <tr>
                    <th className="px-4 py-3 w-12">
                      <button onClick={handleSelectAll}>
                        <CheckSquare
                          className={`w-5 h-5 ${
                            selectedIds.length === displayData.length && displayData.length > 0
                              ? 'text-primary-500 fill-primary-500'
                              : 'text-gray-300'
                          }`}
                        />
                      </button>
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                      儿童信息
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                      门店/医生
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                      异常类型
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                      登记日期
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                      状态
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                      操作
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {displayData.map((record) => (
                    <tr
                      key={record.id}
                      className={`hover:bg-gray-50 transition-colors ${
                        selectedIds.includes(record.id) ? 'bg-primary-50' : ''
                      }`}
                    >
                      <td className="px-4 py-4">
                        <button onClick={() => handleSelect(record.id)}>
                          <CheckSquare
                            className={`w-5 h-5 ${
                              selectedIds.includes(record.id)
                                ? 'text-primary-500 fill-primary-500'
                                : 'text-gray-300 hover:text-gray-400'
                            }`}
                          />
                        </button>
                      </td>
                      <td className="px-4 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 bg-gradient-to-br from-gray-100 to-gray-200 rounded-full flex items-center justify-center">
                            <User className="w-4 h-4 text-gray-500" />
                          </div>
                          <div>
                            <div className="font-medium text-gray-900">{record.childName}</div>
                            <div className="text-xs text-gray-500">{record.childId}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        <div className="space-y-1">
                          <div className="flex items-center gap-1.5 text-sm text-gray-700">
                            <MapPin className="w-3.5 h-3.5 text-gray-400" />
                            {record.storeName}
                          </div>
                          <div className="flex items-center gap-1.5 text-xs text-gray-500">
                            <Stethoscope className="w-3.5 h-3.5 text-gray-400" />
                            {record.doctorName}
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        <div className="space-y-1">
                          <StatusTag type="exception" value={record.exceptionType} />
                          <p className="text-xs text-gray-500 max-w-[200px] truncate">
                            {record.exceptionDesc}
                          </p>
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        <div className="text-sm text-gray-700">{record.registerDate}</div>
                      </td>
                      <td className="px-4 py-4">
                        <div className="space-y-1">
                          <StatusTag type="status" value={record.status} />
                          {record.handleTime && (
                            <p className="text-xs text-gray-400">{record.handleTime}</p>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        {editingId === record.id ? (
                          <div className="space-y-2 w-48">
                            <input
                              type="text"
                              value={editNote}
                              onChange={(e) => setEditNote(e.target.value)}
                              placeholder="输入处理备注..."
                              className="w-full text-sm border border-gray-200 rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500"
                              autoFocus
                            />
                            <div className="flex gap-1">
                              <button
                                onClick={() => handleStatusChange(record.id, 'verified')}
                                className="flex-1 px-2 py-1 text-xs font-medium text-success-600 bg-success-50 hover:bg-success-100 rounded transition-colors"
                              >
                                核实
                              </button>
                              <button
                                onClick={() => handleStatusChange(record.id, 'needSupplement')}
                                className="flex-1 px-2 py-1 text-xs font-medium text-primary-600 bg-primary-50 hover:bg-primary-100 rounded transition-colors"
                              >
                                补录
                              </button>
                              <button
                                onClick={() => handleStatusChange(record.id, 'cancelled')}
                                className="flex-1 px-2 py-1 text-xs font-medium text-danger-600 bg-danger-50 hover:bg-danger-100 rounded transition-colors"
                              >
                                作废
                              </button>
                              <button
                                onClick={() => { setEditingId(null); setEditNote(''); }}
                                className="px-2 py-1 text-xs font-medium text-gray-500 bg-gray-100 hover:bg-gray-200 rounded transition-colors"
                              >
                                取消
                              </button>
                            </div>
                          </div>
                        ) : (
                          <div className="flex items-center gap-1">
                            <button
                              onClick={() => startEditing(record)}
                              className="p-1.5 text-gray-400 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-colors"
                              title="处理"
                            >
                              <Edit3 className="w-4 h-4" />
                            </button>
                            {record.handleNote && (
                              <div className="group relative">
                                <MessageSquare className="w-4 h-4 text-gray-400" />
                                <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-3 py-2 bg-gray-900 text-white text-xs rounded-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none z-10">
                                  {record.handleNote}
                                </div>
                              </div>
                            )}
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
                  {displayData.length === 0 && (
                    <tr>
                      <td colSpan={7} className="px-4 py-12 text-center text-gray-400">
                        暂无符合条件的异常记录
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div className="space-y-5">
          <PieChart data={typeDistribution} title="异常类型分布" />
          
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
            <h3 className="text-base font-semibold text-gray-900 mb-4">异常判定规则</h3>
            <div className="space-y-3">
              <div className="flex items-start gap-3 p-3 bg-orange-50 rounded-xl">
                <div className="w-6 h-6 bg-orange-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                  <Hash className="w-3.5 h-3.5 text-orange-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-900">重复登记</p>
                  <p className="text-xs text-gray-500">同一儿童ID在同一月份内登记次数大于1次</p>
                </div>
              </div>
              <div className="flex items-start gap-3 p-3 bg-red-50 rounded-xl">
                <div className="w-6 h-6 bg-red-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                  <XCircle className="w-3.5 h-3.5 text-red-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-900">牙位为空</p>
                  <p className="text-xs text-gray-500">登记记录中封闭牙位数组为空或长度为0</p>
                </div>
              </div>
              <div className="flex items-start gap-3 p-3 bg-yellow-50 rounded-xl">
                <div className="w-6 h-6 bg-yellow-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                  <Calendar className="w-3.5 h-3.5 text-yellow-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-900">无回访日期</p>
                  <p className="text-xs text-gray-500">登记已完成但未生成回访日期</p>
                </div>
              </div>
              <div className="flex items-start gap-3 p-3 bg-purple-50 rounded-xl">
                <div className="w-6 h-6 bg-purple-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                  <Clock className="w-3.5 h-3.5 text-purple-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-900">复查超期</p>
                  <p className="text-xs text-gray-500">当前日期超过回访日期7天且未完成回访</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
