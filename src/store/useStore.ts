import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { ExceptionRecord, ExceptionStatus, SupervisionRecord, FollowUpStatus } from '@/data/mockData';

interface MonthData {
  exceptions: Record<string, ExceptionRecord>;
  supervisions: Record<string, SupervisionRecord>;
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
  getSupervision: (month: string, doctorId: string) => SupervisionRecord | null;
  saveSupervision: (month: string, doctorId: string, record: Omit<SupervisionRecord, 'doctorId' | 'month' | 'createdAt' | 'updatedAt'>) => void;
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
        const stored = state.dataByMonth[month]?.exceptions;
        if (stored && Object.keys(stored).length > 0) {
          return baseData.map(e => {
            const s = stored[e.id];
            if (!s) return e;
            return {
              ...e,
              status: s.status,
              handleNote: s.handleNote,
              handleTime: s.handleTime,
            };
          });
        }
        return baseData;
      },
      updateExceptionStatus: (month, id, status, note) =>
        set((state) => {
          const monthData = state.dataByMonth[month] || { exceptions: {}, supervisions: {} };
          const now = new Date().toLocaleString('zh-CN');
          const existing = monthData.exceptions[id];
          const updated = existing
            ? { ...existing, status, handleNote: note ?? existing.handleNote, handleTime: now }
            : { id, status, handleNote: note, handleTime: now } as ExceptionRecord;
          return {
            dataByMonth: {
              ...state.dataByMonth,
              [month]: {
                ...monthData,
                exceptions: { ...monthData.exceptions, [id]: updated },
              },
            },
          };
        }),
      batchUpdateStatus: (month, ids, status) =>
        set((state) => {
          const monthData = state.dataByMonth[month] || { exceptions: {}, supervisions: {} };
          const now = new Date().toLocaleString('zh-CN');
          const updatedExceptions = { ...monthData.exceptions };
          ids.forEach(id => {
            const existing = updatedExceptions[id];
            updatedExceptions[id] = existing
              ? { ...existing, status, handleTime: now }
              : { id, status, handleTime: now } as ExceptionRecord;
          });
          return {
            dataByMonth: {
              ...state.dataByMonth,
              [month]: { ...monthData, exceptions: updatedExceptions },
            },
          };
        }),
      getSupervision: (month, doctorId) => {
        const state = get();
        const key = `${doctorId}`;
        return state.dataByMonth[month]?.supervisions?.[key] ?? null;
      },
      saveSupervision: (month, doctorId, record) =>
        set((state) => {
          const monthData = state.dataByMonth[month] || { exceptions: {}, supervisions: {} };
          const now = new Date().toLocaleString('zh-CN');
          const existing = monthData.supervisions?.[doctorId];
          const updated: SupervisionRecord = {
            doctorId,
            month,
            ...record,
            createdAt: existing?.createdAt ?? now,
            updatedAt: now,
          };
          return {
            dataByMonth: {
              ...state.dataByMonth,
              [month]: {
                ...monthData,
                supervisions: { ...monthData.supervisions, [doctorId]: updated },
              },
            },
          };
        }),
    }),
    {
      name: 'dental-board-storage-v2',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        selectedMonth: state.selectedMonth,
        selectedStore: state.selectedStore,
        dataByMonth: state.dataByMonth,
      }),
    }
  )
);
