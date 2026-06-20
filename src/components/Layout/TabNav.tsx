import { NavLink, useLocation } from 'react-router-dom';
import { Building2, Stethoscope, AlertTriangle, FileDown } from 'lucide-react';
import { useAppStore } from '@/store/useStore';
import { monthOptions, getStoreOptions } from '@/data/mockData';
import { Calendar, MapPin } from 'lucide-react';
import { useState } from 'react';
import MonthlyReportModal from '@/components/MonthlyReportModal';

const tabs = [
  { path: '/store-progress', label: '门店进度', icon: Building2 },
  { path: '/doctor-quality', label: '医生质量', icon: Stethoscope },
  { path: '/exception-list', label: '异常清单', icon: AlertTriangle },
];

export default function TabNav() {
  const location = useLocation();
  const { selectedMonth, selectedStore, setSelectedMonth, setSelectedStore } = useAppStore();
  const [showReport, setShowReport] = useState(false);
  const storeOptions = getStoreOptions(selectedMonth);

  return (
    <>
      <div className="bg-white border-b border-gray-200">
        <div className="px-6">
          <div className="flex items-center justify-between">
            <nav className="flex gap-1">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                const isActive = location.pathname === tab.path;
                return (
                  <NavLink
                    key={tab.path}
                    to={tab.path}
                    className={`
                      flex items-center gap-2 px-5 py-4 text-sm font-medium border-b-2 transition-all
                      ${isActive
                        ? 'border-primary-500 text-primary-600 bg-primary-50/50'
                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:bg-gray-50'
                      }
                    `}
                  >
                    <Icon className="w-4 h-4" />
                    {tab.label}
                  </NavLink>
                );
              })}
            </nav>

            <div className="flex items-center gap-3">
              <button
                onClick={() => setShowReport(true)}
                className="flex items-center gap-2 px-4 py-2 bg-primary-500 hover:bg-primary-600 text-white text-sm font-medium rounded-lg shadow-sm shadow-primary-500/20 transition-all hover:shadow-md hover:shadow-primary-500/30"
              >
                <FileDown className="w-4 h-4" />
                导出月报
              </button>
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-gray-400" />
                <select
                  value={selectedMonth}
                  onChange={(e) => setSelectedMonth(e.target.value)}
                  className="text-sm border border-gray-200 rounded-lg px-3 py-2 bg-white text-gray-700 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all"
                >
                  {monthOptions.map((month) => (
                    <option key={month} value={month}>
                      {month.replace('-', '年')}月
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-gray-400" />
                <select
                  value={selectedStore}
                  onChange={(e) => setSelectedStore(e.target.value)}
                  className="text-sm border border-gray-200 rounded-lg px-3 py-2 bg-white text-gray-700 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all"
                >
                  {storeOptions.map((store) => (
                    <option key={store} value={store}>
                      {store}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        </div>
      </div>
      {showReport && <MonthlyReportModal onClose={() => setShowReport(false)} />}
    </>
  );
}
