import { exceptionTypeMap, exceptionStatusMap, ExceptionType, ExceptionStatus } from '@/data/mockData';

interface StatusTagProps {
  type: 'exception' | 'status';
  value: ExceptionType | ExceptionStatus;
}

export default function StatusTag({ type, value }: StatusTagProps) {
  const config = type === 'exception' 
    ? exceptionTypeMap[value as ExceptionType] 
    : exceptionStatusMap[value as ExceptionStatus];

  return (
    <span className={`inline-flex items-center px-2.5 py-1 rounded-md text-xs font-medium border ${config.color}`}>
      {config.label}
    </span>
  );
}
