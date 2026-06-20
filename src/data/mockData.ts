export interface StoreData {
  id: string;
  name: string;
  registeredCount: number;
  completedTeeth: number;
  revisitRate: number;
  confirmRate: number;
  targetCount: number;
  avgTeethPerChild: number;
}

export interface DoctorData {
  id: string;
  name: string;
  storeName: string;
  totalCases: number;
  avgTeeth: number;
  materialBatchRate: number;
  revisitAdviceRate: number;
  teethDistribution: Record<string, number>;
}

export type ExceptionType = 'duplicate' | 'emptyTooth' | 'noRevisitDate' | 'overdue';
export type ExceptionStatus = 'pending' | 'verified' | 'needSupplement' | 'cancelled';

export interface ExceptionRecord {
  id: string;
  childName: string;
  childId: string;
  storeName: string;
  doctorName: string;
  exceptionType: ExceptionType;
  exceptionDesc: string;
  registerDate: string;
  status: ExceptionStatus;
  handleNote?: string;
  handleTime?: string;
}

export interface MonthlyTrend {
  month: string;
  registeredCount: number;
  completedTeeth: number;
  revisitRate: number;
  confirmRate: number;
}

export const storeData: StoreData[] = [
  { id: 's1', name: '北京朝阳门诊', registeredCount: 156, completedTeeth: 624, revisitRate: 85.3, confirmRate: 92.1, targetCount: 180, avgTeethPerChild: 4.0 },
  { id: 's2', name: '上海浦东门诊', registeredCount: 142, completedTeeth: 582, revisitRate: 78.6, confirmRate: 88.5, targetCount: 160, avgTeethPerChild: 4.1 },
  { id: 's3', name: '广州天河门诊', registeredCount: 128, completedTeeth: 512, revisitRate: 91.2, confirmRate: 95.3, targetCount: 150, avgTeethPerChild: 4.0 },
  { id: 's4', name: '深圳南山门诊', registeredCount: 135, completedTeeth: 567, revisitRate: 72.4, confirmRate: 81.2, targetCount: 170, avgTeethPerChild: 4.2 },
  { id: 's5', name: '杭州西湖门诊', registeredCount: 98, completedTeeth: 392, revisitRate: 88.7, confirmRate: 90.4, targetCount: 120, avgTeethPerChild: 4.0 },
  { id: 's6', name: '成都锦江门诊', registeredCount: 112, completedTeeth: 448, revisitRate: 69.8, confirmRate: 78.9, targetCount: 140, avgTeethPerChild: 4.0 },
  { id: 's7', name: '武汉江汉门诊', registeredCount: 105, completedTeeth: 430, revisitRate: 82.1, confirmRate: 87.6, targetCount: 130, avgTeethPerChild: 4.1 },
  { id: 's8', name: '南京鼓楼门诊', registeredCount: 89, completedTeeth: 356, revisitRate: 90.5, confirmRate: 93.8, targetCount: 110, avgTeethPerChild: 4.0 },
];

export const doctorData: DoctorData[] = [
  { id: 'd1', name: '张医生', storeName: '北京朝阳门诊', totalCases: 68, avgTeeth: 4.2, materialBatchRate: 94.1, revisitAdviceRate: 88.2, teethDistribution: { '16': 45, '26': 42, '36': 38, '46': 40, '17': 22, '27': 20, '37': 18, '47': 19 } },
  { id: 'd2', name: '李医生', storeName: '北京朝阳门诊', totalCases: 52, avgTeeth: 3.9, materialBatchRate: 88.5, revisitAdviceRate: 92.3, teethDistribution: { '16': 35, '26': 33, '36': 28, '46': 30, '17': 15, '27': 14, '37': 12, '47': 13 } },
  { id: 'd3', name: '王医生', storeName: '上海浦东门诊', totalCases: 62, avgTeeth: 4.1, materialBatchRate: 79.0, revisitAdviceRate: 76.5, teethDistribution: { '16': 42, '26': 40, '36': 35, '46': 38, '17': 20, '27': 18, '37': 16, '47': 17 } },
  { id: 'd4', name: '刘医生', storeName: '上海浦东门诊', totalCases: 48, avgTeeth: 4.0, materialBatchRate: 96.2, revisitAdviceRate: 83.3, teethDistribution: { '16': 32, '26': 30, '36': 26, '46': 28, '17': 14, '27': 13, '37': 11, '47': 12 } },
  { id: 'd5', name: '陈医生', storeName: '广州天河门诊', totalCases: 72, avgTeeth: 4.0, materialBatchRate: 98.6, revisitAdviceRate: 95.8, teethDistribution: { '16': 48, '26': 46, '36': 42, '46': 44, '17': 24, '27': 22, '37': 20, '47': 21 } },
  { id: 'd6', name: '赵医生', storeName: '深圳南山门诊', totalCases: 58, avgTeeth: 4.3, materialBatchRate: 72.4, revisitAdviceRate: 70.7, teethDistribution: { '16': 40, '26': 38, '36': 32, '46': 35, '17': 18, '27': 17, '37': 15, '47': 16 } },
  { id: 'd7', name: '周医生', storeName: '杭州西湖门诊', totalCases: 45, avgTeeth: 3.8, materialBatchRate: 91.1, revisitAdviceRate: 88.9, teethDistribution: { '16': 30, '26': 28, '36': 24, '46': 26, '17': 12, '27': 11, '37': 9, '47': 10 } },
  { id: 'd8', name: '吴医生', storeName: '成都锦江门诊', totalCases: 56, avgTeeth: 4.1, materialBatchRate: 83.9, revisitAdviceRate: 67.9, teethDistribution: { '16': 38, '26': 36, '36': 30, '46': 32, '17': 16, '27': 15, '37': 13, '47': 14 } },
  { id: 'd9', name: '郑医生', storeName: '武汉江汉门诊', totalCases: 52, avgTeeth: 4.0, materialBatchRate: 88.5, revisitAdviceRate: 86.5, teethDistribution: { '16': 35, '26': 33, '36': 28, '46': 30, '17': 15, '27': 14, '37': 12, '47': 13 } },
  { id: 'd10', name: '孙医生', storeName: '南京鼓楼门诊', totalCases: 42, avgTeeth: 4.2, materialBatchRate: 95.2, revisitAdviceRate: 92.9, teethDistribution: { '16': 28, '26': 26, '36': 22, '46': 24, '17': 12, '27': 11, '37': 9, '47': 10 } },
];

export const exceptionData: ExceptionRecord[] = [
  { id: 'e1', childName: '小明', childId: 'C001', storeName: '北京朝阳门诊', doctorName: '张医生', exceptionType: 'duplicate', exceptionDesc: '同一月份内重复登记2次', registerDate: '2026-06-05', status: 'pending' },
  { id: 'e2', childName: '小红', childId: 'C002', storeName: '上海浦东门诊', doctorName: '王医生', exceptionType: 'emptyTooth', exceptionDesc: '封闭牙位为空', registerDate: '2026-06-08', status: 'pending' },
  { id: 'e3', childName: '小刚', childId: 'C003', storeName: '深圳南山门诊', doctorName: '赵医生', exceptionType: 'noRevisitDate', exceptionDesc: '登记后未生成回访日期', registerDate: '2026-06-02', status: 'needSupplement', handleNote: '已联系医生补录回访日期', handleTime: '2026-06-18 14:30' },
  { id: 'e4', childName: '小丽', childId: 'C004', storeName: '成都锦江门诊', doctorName: '吴医生', exceptionType: 'overdue', exceptionDesc: '复查超期12天未联系', registerDate: '2026-05-20', status: 'pending' },
  { id: 'e5', childName: '小华', childId: 'C005', storeName: '北京朝阳门诊', doctorName: '李医生', exceptionType: 'duplicate', exceptionDesc: '同一月份内重复登记3次', registerDate: '2026-06-10', status: 'verified', handleNote: '经核实为不同牙齿登记，数据有效', handleTime: '2026-06-19 09:15' },
  { id: 'e6', childName: '小强', childId: 'C006', storeName: '上海浦东门诊', doctorName: '刘医生', exceptionType: 'emptyTooth', exceptionDesc: '封闭牙位为空', registerDate: '2026-06-12', status: 'pending' },
  { id: 'e7', childName: '小芳', childId: 'C007', storeName: '广州天河门诊', doctorName: '陈医生', exceptionType: 'noRevisitDate', exceptionDesc: '登记后未生成回访日期', registerDate: '2026-06-15', status: 'pending' },
  { id: 'e8', childName: '小军', childId: 'C008', storeName: '武汉江汉门诊', doctorName: '郑医生', exceptionType: 'overdue', exceptionDesc: '复查超期8天未联系', registerDate: '2026-05-25', status: 'cancelled', handleNote: '儿童已搬迁，无法联系，作废处理', handleTime: '2026-06-17 16:45' },
  { id: 'e9', childName: '小玲', childId: 'C009', storeName: '杭州西湖门诊', doctorName: '周医生', exceptionType: 'emptyTooth', exceptionDesc: '封闭牙位为空', registerDate: '2026-06-03', status: 'needSupplement', handleNote: '需要补充牙位信息', handleTime: '2026-06-18 11:20' },
  { id: 'e10', childName: '小伟', childId: 'C010', storeName: '深圳南山门诊', doctorName: '赵医生', exceptionType: 'duplicate', exceptionDesc: '同一月份内重复登记2次', registerDate: '2026-06-07', status: 'pending' },
  { id: 'e11', childName: '小娟', childId: 'C011', storeName: '南京鼓楼门诊', doctorName: '孙医生', exceptionType: 'noRevisitDate', exceptionDesc: '登记后未生成回访日期', registerDate: '2026-06-11', status: 'pending' },
  { id: 'e12', childName: '小涛', childId: 'C012', storeName: '成都锦江门诊', doctorName: '吴医生', exceptionType: 'overdue', exceptionDesc: '复查超期15天未联系', registerDate: '2026-05-18', status: 'pending' },
];

export const monthlyTrend: MonthlyTrend[] = [
  { month: '2026-01', registeredCount: 856, completedTeeth: 3424, revisitRate: 78.2, confirmRate: 85.6 },
  { month: '2026-02', registeredCount: 712, completedTeeth: 2848, revisitRate: 75.8, confirmRate: 82.3 },
  { month: '2026-03', registeredCount: 924, completedTeeth: 3696, revisitRate: 81.5, confirmRate: 88.9 },
  { month: '2026-04', registeredCount: 986, completedTeeth: 3944, revisitRate: 83.7, confirmRate: 90.1 },
  { month: '2026-05', registeredCount: 1052, completedTeeth: 4208, revisitRate: 85.2, confirmRate: 91.5 },
  { month: '2026-06', registeredCount: 965, completedTeeth: 3867, revisitRate: 82.3, confirmRate: 88.5 },
];

export const monthOptions = [
  '2026-06', '2026-05', '2026-04', '2026-03', '2026-02', '2026-01',
  '2025-12', '2025-11', '2025-10', '2025-09', '2025-08', '2025-07',
];

export const storeOptions = ['全部门店', ...storeData.map(s => s.name)];

export const exceptionTypeMap: Record<ExceptionType, { label: string; color: string }> = {
  duplicate: { label: '重复登记', color: 'bg-orange-100 text-orange-700 border-orange-200' },
  emptyTooth: { label: '牙位为空', color: 'bg-red-100 text-red-700 border-red-200' },
  noRevisitDate: { label: '无回访日期', color: 'bg-yellow-100 text-yellow-700 border-yellow-200' },
  overdue: { label: '复查超期', color: 'bg-purple-100 text-purple-700 border-purple-200' },
};

export const exceptionStatusMap: Record<ExceptionStatus, { label: string; color: string }> = {
  pending: { label: '待处理', color: 'bg-gray-100 text-gray-600 border-gray-200' },
  verified: { label: '已核实', color: 'bg-green-100 text-green-700 border-green-200' },
  needSupplement: { label: '需补录', color: 'bg-blue-100 text-blue-700 border-blue-200' },
  cancelled: { label: '已作废', color: 'bg-red-50 text-red-500 border-red-100' },
};
