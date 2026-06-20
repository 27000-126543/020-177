export const formatNumber = (num: number, decimals = 1): string => {
  return num.toFixed(decimals);
};

export const formatPercent = (num: number, decimals = 1): string => {
  return `${num.toFixed(decimals)}%`;
};

export const getRateColor = (rate: number, thresholds = { good: 85, warn: 70 }): string => {
  if (rate >= thresholds.good) return 'text-success-600';
  if (rate >= thresholds.warn) return 'text-warning-600';
  return 'text-danger-600';
};

export const getRateBgColor = (rate: number, thresholds = { good: 85, warn: 70 }): string => {
  if (rate >= thresholds.good) return 'bg-success-500';
  if (rate >= thresholds.warn) return 'bg-warning-500';
  return 'bg-danger-500';
};

export const getProgressColor = (rate: number, thresholds = { good: 85, warn: 70 }): string => {
  if (rate >= thresholds.good) return 'bg-success-500';
  if (rate >= thresholds.warn) return 'bg-warning-500';
  return 'bg-danger-500';
};

export const generateId = (): string => {
  return Math.random().toString(36).substring(2, 11);
};

export const getCurrentMonth = (): string => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  return `${year}-${month}`;
};

export const getHeatmapColor = (value: number, max: number): string => {
  const ratio = value / max;
  if (ratio < 0.5) return 'bg-success-50';
  if (ratio < 0.75) return 'bg-success-100';
  if (ratio < 0.9) return 'bg-warning-50';
  return 'bg-warning-100';
};
