import { create } from 'zustand';
import { ExceptionRecord, ExceptionStatus } from '@/data/mockData';

interface AppState {
  selectedMonth: string;
  selectedStore: string;
  exceptions: ExceptionRecord[];
  setSelectedMonth: (month: string) => void;
  setSelectedStore: (store: string) => void;
  updateExceptionStatus: (id: string, status: ExceptionStatus, note?: string) => void;
  batchUpdateStatus: (ids: string[], status: ExceptionStatus) => void;
}

const initialExceptions: ExceptionRecord[] = [];

export const useAppStore = create<AppState>((set) => ({
  selectedMonth: '2026-06',
  selectedStore: '全部门店',
  exceptions: initialExceptions,
  setSelectedMonth: (month) => set({ selectedMonth: month }),
  setSelectedStore: (store) => set({ selectedStore: store }),
  updateExceptionStatus: (id, status, note) =>
    set((state) => ({
      exceptions: state.exceptions.map((e) =>
        e.id === id
          ? { ...e, status, handleNote: note, handleTime: new Date().toLocaleString('zh-CN') }
          : e
      ),
    })),
  batchUpdateStatus: (ids, status) =>
    set((state) => ({
      exceptions: state.exceptions.map((e) =>
        ids.includes(e.id)
          ? { ...e, status, handleTime: new Date().toLocaleString('zh-CN') }
          : e
      ),
    })),
}));

export const initializeExceptions = (data: ExceptionRecord[]) => {
  useAppStore.setState({ exceptions: data });
};
