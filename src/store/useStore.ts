import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { ExceptionRecord, ExceptionStatus } from '@/data/mockData';

interface MonthData {
  exceptions: ExceptionRecord[];
}

interface AppState {
  selectedMonth: string;
  selectedStore: string;
  dataByMonth: Record<string, MonthData>;
  setSelectedMonth: (month: string) => void;
  setSelectedStore: (store: string) => void;
  getExceptionsForMonth: (month: string, baseData: ExceptionRecord[]) => ExceptionRecord[];
  updateExceptionStatus: (month: string, id: string, status: ExceptionStatus, note?: string) => void;
  batchUpdateStatus: (month: string, ids: string[], status: ExceptionStatus) => void;
}

const initialData: Record<string, MonthData> = {};

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      selectedMonth: '2026-06',
      selectedStore: '全部门店',
      dataByMonth: initialData,
      setSelectedMonth: (month) => set({ selectedMonth: month }),
      setSelectedStore: (store) => set({ selectedStore: store }),
      getExceptionsForMonth: (month, baseData) => {
        const state = get();
        const stored = state.dataByMonth[month];
        if (stored) {
          const storedMap = new Map(stored.exceptions.map(e => [e.id, e]));
          return baseData.map(e => storedMap.get(e.id) || e);
        }
        return baseData;
      },
      updateExceptionStatus: (month, id, status, note) =>
        set((state) => {
          const monthData = state.dataByMonth[month] || { exceptions: [] };
          const existing = monthData.exceptions.find(e => e.id === id);
          let updatedExceptions: ExceptionRecord[];
          if (existing) {
            updatedExceptions = monthData.exceptions.map(e =>
              e.id === id
                ? { ...e, status, handleNote: note || e.handleNote, handleTime: new Date().toLocaleString('zh-CN') }
                : e
            );
          } else {
            updatedExceptions = [
              ...monthData.exceptions,
              {
                id,
                status,
                handleNote: note,
                handleTime: new Date().toLocaleString('zh-CN'),
              } as ExceptionRecord,
            ];
          }
          return {
            dataByMonth: {
              ...state.dataByMonth,
              [month]: { exceptions: updatedExceptions },
            },
          };
        }),
      batchUpdateStatus: (month, ids, status) =>
        set((state) => {
          const monthData = state.dataByMonth[month] || { exceptions: [] };
          const existingIds = new Set(monthData.exceptions.map(e => e.id));
          const handleTime = new Date().toLocaleString('zh-CN');
          const updatedExceptions = monthData.exceptions.map(e =>
            ids.includes(e.id) ? { ...e, status, handleTime } : e
          );
          const newExceptions = ids
            .filter(id => !existingIds.has(id))
            .map(id => ({ id, status, handleTime } as ExceptionRecord));
          return {
            dataByMonth: {
              ...state.dataByMonth,
              [month]: { exceptions: [...updatedExceptions, ...newExceptions] },
            },
          };
        }),
    }),
    {
      name: 'dental-board-storage',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        selectedMonth: state.selectedMonth,
        selectedStore: state.selectedStore,
        dataByMonth: state.dataByMonth,
      }),
    }
  )
);
