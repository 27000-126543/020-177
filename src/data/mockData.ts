export interface StoreData {
  id: string;
  name: string;
  region: string;
  regionManager: string;
  registeredCount: number;
  completedTeeth: number;
  revisitRate: number;
  confirmRate: number;
  targetCount: number;
  avgTeethPerChild: number;
}

export interface SupervisionRecord {
  doctorId: string;
  month: string;
  suggestion: string;
  plannedReviewDate: string;
  followUpStatus: 'pending' | 'inProgress' | 'completed';
  followUpNote: string;
  createdAt: string;
  updatedAt: string;
}

export type FollowUpStatus = SupervisionRecord['followUpStatus'];

export interface CaseDetail {
  id: string;
  childName: string;
  childId: string;
  doctorId: string;
  doctorName: string;
  storeName: string;
  registerDate: string;
  teeth: string[];
  materialBatch: string;
  revisitAdvice: string;
  revisitDate: string | null;
  parentConfirmed: boolean;
  hasMaterialBatch: boolean;
  hasCompleteAdvice: boolean;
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
  riskLevel: 'low' | 'medium' | 'high';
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

const STORE_CONFIGS = [
  { name: '北京朝阳门诊', region: '华北区', manager: '王建国' },
  { name: '上海浦东门诊', region: '华东区', manager: '李文华' },
  { name: '广州天河门诊', region: '华南区', manager: '张伟强' },
  { name: '深圳南山门诊', region: '华南区', manager: '张伟强' },
  { name: '杭州西湖门诊', region: '华东区', manager: '李文华' },
  { name: '成都锦江门诊', region: '西南区', manager: '陈明远' },
  { name: '武汉江汉门诊', region: '华中区', manager: '刘志刚' },
  { name: '南京鼓楼门诊', region: '华东区', manager: '李文华' },
];

const STORE_NAMES = STORE_CONFIGS.map(s => s.name);

const DOCTOR_NAMES = [
  { name: '张医生', store: '北京朝阳门诊' },
  { name: '李医生', store: '北京朝阳门诊' },
  { name: '王医生', store: '上海浦东门诊' },
  { name: '刘医生', store: '上海浦东门诊' },
  { name: '陈医生', store: '广州天河门诊' },
  { name: '赵医生', store: '深圳南山门诊' },
  { name: '周医生', store: '杭州西湖门诊' },
  { name: '吴医生', store: '成都锦江门诊' },
  { name: '郑医生', store: '武汉江汉门诊' },
  { name: '孙医生', store: '南京鼓楼门诊' },
];

const CHILD_NAMES = [
  '小明', '小红', '小刚', '小丽', '小华', '小强', '小芳', '小军',
  '小玲', '小伟', '小娟', '小涛', '小峰', '小燕', '小磊', '小雪',
  '小龙', '小凤', '小鹏', '小琳', '小杰', '小婷', '小辉', '小敏',
  '小航', '小萱', '小宇', '小茜', '小辰', '小妍'
];

const TEETH = ['16', '26', '36', '46', '17', '27', '37', '47'];

function seededRandom(seed: number): () => number {
  let s = seed;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}

function monthToSeed(month: string): number {
  const [y, m] = month.split('-').map(Number);
  return y * 100 + m;
}

export function generateStoreDataByMonth(month: string): StoreData[] {
  const rand = seededRandom(monthToSeed(month));
  const monthFactor = 0.7 + rand() * 0.5;
  
  return STORE_CONFIGS.map((cfg, i) => {
    const baseRegistered = 60 + i * 15 + Math.floor(rand() * 50);
    const registeredCount = Math.floor(baseRegistered * monthFactor);
    const avgTeeth = 3.8 + rand() * 0.6;
    const completedTeeth = Math.floor(registeredCount * avgTeeth);
    const targetCount = registeredCount + Math.floor(20 + rand() * 40);
    const revisitRate = 65 + rand() * 30;
    const confirmRate = 72 + rand() * 25;
    
    return {
      id: `s${i + 1}`,
      name: cfg.name,
      region: cfg.region,
      regionManager: cfg.manager,
      registeredCount,
      completedTeeth,
      revisitRate: Math.round(revisitRate * 10) / 10,
      confirmRate: Math.round(confirmRate * 10) / 10,
      targetCount,
      avgTeethPerChild: Math.round(avgTeeth * 10) / 10,
    };
  });
}

export function generateCaseDetailsByMonth(month: string): CaseDetail[] {
  const rand = seededRandom(monthToSeed(month) + 1000);
  const cases: CaseDetail[] = [];
  const [year, monthNum] = month.split('-').map(Number);
  let caseId = 0;
  
  DOCTOR_NAMES.forEach((doc, docIdx) => {
    const caseCount = 20 + Math.floor(rand() * 40);
    for (let i = 0; i < caseCount; i++) {
      const childIdx = Math.floor(rand() * CHILD_NAMES.length);
      const day = Math.floor(rand() * 28) + 1;
      const forceEmptyTeeth = rand() < 0.08;
      const teethCount = forceEmptyTeeth ? 0 : (2 + Math.floor(rand() * 5));
      const teeth: string[] = [];
      if (!forceEmptyTeeth) {
        for (let j = 0; j < teethCount; j++) {
          const t = TEETH[Math.floor(rand() * TEETH.length)];
          if (!teeth.includes(t)) teeth.push(t);
        }
      }
      const hasMaterialBatch = rand() > 0.2;
      const hasCompleteAdvice = rand() > 0.25;
      const hasRevisitDate = rand() > 0.15;
      const revisitDay = day + 7 + Math.floor(rand() * 30);
      const revisitMonth = revisitDay > 28 ? monthNum + 1 : monthNum;
      const revisitYear = revisitMonth > 12 ? year + 1 : year;
      const actualRevisitDay = revisitDay > 28 ? revisitDay - 28 : revisitDay;
      
      cases.push({
        id: `case-${month}-${String(caseId++).padStart(4, '0')}`,
        childName: CHILD_NAMES[childIdx],
        childId: `C${String(docIdx * 100 + childIdx).padStart(3, '0')}`,
        doctorId: `d${docIdx + 1}`,
        doctorName: doc.name,
        storeName: doc.store,
        registerDate: `${year}-${String(monthNum).padStart(2, '0')}-${String(day).padStart(2, '0')}`,
        teeth: teeth.sort(),
        materialBatch: hasMaterialBatch ? `MB${year}${String(monthNum).padStart(2, '0')}${String(Math.floor(rand() * 9999)).padStart(4, '0')}` : '',
        revisitAdvice: hasCompleteAdvice 
          ? '建议3个月后复查，注意口腔卫生，使用含氟牙膏' 
          : (rand() > 0.5 ? '定期复查' : ''),
        revisitDate: hasRevisitDate ? `${revisitYear}-${String(revisitMonth > 12 ? 1 : revisitMonth).padStart(2, '0')}-${String(actualRevisitDay).padStart(2, '0')}` : null,
        parentConfirmed: rand() > 0.12,
        hasMaterialBatch,
        hasCompleteAdvice,
      });
    }
  });
  
  return cases;
}

export function generateDoctorDataByMonth(month: string): DoctorData[] {
  const cases = generateCaseDetailsByMonth(month);
  
  return DOCTOR_NAMES.map((doc, idx) => {
    const doctorCases = cases.filter(c => c.doctorName === doc.name);
    const totalCases = doctorCases.length;
    const avgTeeth = totalCases > 0 
      ? doctorCases.reduce((sum, c) => sum + c.teeth.length, 0) / totalCases 
      : 0;
    const materialBatchRate = totalCases > 0
      ? (doctorCases.filter(c => c.hasMaterialBatch).length / totalCases) * 100
      : 0;
    const revisitAdviceRate = totalCases > 0
      ? (doctorCases.filter(c => c.hasCompleteAdvice).length / totalCases) * 100
      : 0;
    
    const teethDistribution: Record<string, number> = {};
    TEETH.forEach(t => teethDistribution[t] = 0);
    doctorCases.forEach(c => {
      c.teeth.forEach(t => {
        teethDistribution[t] = (teethDistribution[t] || 0) + 1;
      });
    });
    
    const compositeScore = (materialBatchRate + revisitAdviceRate) / 2;
    const riskLevel: 'low' | 'medium' | 'high' = 
      compositeScore >= 90 ? 'low' : compositeScore >= 75 ? 'medium' : 'high';
    
    return {
      id: `d${idx + 1}`,
      name: doc.name,
      storeName: doc.store,
      totalCases,
      avgTeeth: Math.round(avgTeeth * 10) / 10,
      materialBatchRate: Math.round(materialBatchRate * 10) / 10,
      revisitAdviceRate: Math.round(revisitAdviceRate * 10) / 10,
      teethDistribution,
      riskLevel,
    };
  });
}

export function generateExceptionDataByMonth(month: string): ExceptionRecord[] {
  const cases = generateCaseDetailsByMonth(month);
  const rand = seededRandom(monthToSeed(month) + 5000);
  const exceptions: ExceptionRecord[] = [];
  const [year, monthNum] = month.split('-').map(Number);
  let excId = 0;
  
  const childGroups: Record<string, CaseDetail[]> = {};
  cases.forEach(c => {
    if (!childGroups[c.childId]) childGroups[c.childId] = [];
    childGroups[c.childId].push(c);
  });
  
  Object.entries(childGroups).forEach(([childId, childCases]) => {
    if (childCases.length > 1 && rand() > 0.4) {
      const c = childCases[0];
      exceptions.push({
        id: `exc-${month}-${String(excId++).padStart(3, '0')}`,
        childName: c.childName,
        childId,
        storeName: c.storeName,
        doctorName: c.doctorName,
        exceptionType: 'duplicate',
        exceptionDesc: `同一月份内重复登记${childCases.length}次`,
        registerDate: c.registerDate,
        status: 'pending',
      });
    }
  });
  
  cases.forEach(c => {
    if (c.teeth.length === 0) {
      exceptions.push({
        id: `exc-${month}-${String(excId++).padStart(3, '0')}`,
        childName: c.childName,
        childId: c.childId,
        storeName: c.storeName,
        doctorName: c.doctorName,
        exceptionType: 'emptyTooth',
        exceptionDesc: '封闭牙位为空，需补录牙位信息',
        registerDate: c.registerDate,
        status: 'pending',
      });
    }
    if (!c.revisitDate && rand() > 0.4) {
      exceptions.push({
        id: `exc-${month}-${String(excId++).padStart(3, '0')}`,
        childName: c.childName,
        childId: c.childId,
        storeName: c.storeName,
        doctorName: c.doctorName,
        exceptionType: 'noRevisitDate',
        exceptionDesc: '登记后未生成回访日期',
        registerDate: c.registerDate,
        status: 'pending',
      });
    }
  });
  
  const overdueCount = 2 + Math.floor(rand() * 4);
  for (let i = 0; i < overdueCount; i++) {
    const c = cases[Math.floor(rand() * cases.length)];
    const daysOverdue = 5 + Math.floor(rand() * 20);
    exceptions.push({
      id: `exc-${month}-${String(excId++).padStart(3, '0')}`,
      childName: c.childName,
      childId: c.childId,
      storeName: c.storeName,
      doctorName: c.doctorName,
      exceptionType: 'overdue',
      exceptionDesc: `复查超期${daysOverdue}天未联系`,
      registerDate: c.registerDate,
      status: 'pending',
    });
  }
  
  return exceptions;
}

export function generateMonthlyTrend(currentMonth: string): MonthlyTrend[] {
  const months: string[] = [];
  const [year, month] = currentMonth.split('-').map(Number);
  for (let i = 5; i >= 0; i--) {
    let m = month - i;
    let y = year;
    if (m <= 0) { m += 12; y -= 1; }
    months.push(`${y}-${String(m).padStart(2, '0')}`);
  }
  
  return months.map(m => {
    const stores = generateStoreDataByMonth(m);
    return {
      month: m,
      registeredCount: stores.reduce((s, st) => s + st.registeredCount, 0),
      completedTeeth: stores.reduce((s, st) => s + st.completedTeeth, 0),
      revisitRate: Math.round(stores.reduce((s, st) => s + st.revisitRate, 0) / stores.length * 10) / 10,
      confirmRate: Math.round(stores.reduce((s, st) => s + st.confirmRate, 0) / stores.length * 10) / 10,
    };
  });
}

export const monthOptions = [
  '2026-06', '2026-05', '2026-04', '2026-03', '2026-02', '2026-01',
  '2025-12', '2025-11', '2025-10', '2025-09', '2025-08', '2025-07',
];

export function getStoreOptions(month: string): string[] {
  const stores = generateStoreDataByMonth(month);
  return ['全部门店', ...stores.map(s => s.name)];
}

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

export const riskLevelMap: Record<'low' | 'medium' | 'high', { label: string; color: string; bgColor: string }> = {
  low: { label: '低风险', color: 'text-success-600', bgColor: 'bg-success-50 border-success-200' },
  medium: { label: '中风险', color: 'text-warning-600', bgColor: 'bg-warning-50 border-warning-200' },
  high: { label: '高风险', color: 'text-danger-600', bgColor: 'bg-danger-50 border-danger-200' },
};

export const followUpStatusMap: Record<FollowUpStatus, { label: string; color: string; bgColor: string }> = {
  pending: { label: '待跟进', color: 'text-gray-600', bgColor: 'bg-gray-50 border-gray-200' },
  inProgress: { label: '跟进中', color: 'text-primary-600', bgColor: 'bg-primary-50 border-primary-200' },
  completed: { label: '已完成', color: 'text-success-600', bgColor: 'bg-success-50 border-success-200' },
};

export function getRegionInfo(storeName: string): { region: string; manager: string } {
  const cfg = STORE_CONFIGS.find(s => s.name === storeName);
  return cfg ? { region: cfg.region, manager: cfg.manager } : { region: '未知', manager: '未知' };
}

export function getRegionOptions(): string[] {
  const regions = [...new Set(STORE_CONFIGS.map(s => s.region))];
  return ['全部区域', ...regions];
}

export function getRegionStoreMap(): Record<string, string[]> {
  const map: Record<string, string[]> = {};
  STORE_CONFIGS.forEach(s => {
    if (!map[s.region]) map[s.region] = [];
    map[s.region].push(s.name);
  });
  return map;
}
