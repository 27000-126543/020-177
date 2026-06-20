## 1. 架构设计

```mermaid
graph TD
    A["浏览器端 (React 18)"] --> B["Vite 构建"]
    A --> C["路由管理 (React Router)"]
    A --> D["状态管理 (React Hooks)"]
    A --> E["UI组件库 (Tailwind CSS 3)"]
    A --> F["图表可视化 (Recharts)"]
    A --> G["Mock数据层"]
```

## 2. 技术描述
- 前端：React@18.2 + tailwindcss@3.4 + vite@5.0
- 初始化工具：npm create vite@latest
- 后端：无后端，使用Mock数据
- 数据库：无，使用静态JSON数据模拟
- 路由：react-router-dom@6
- 图表：recharts@2
- 图标：lucide-react@0
- 状态管理：React useState/useContext

## 3. 路由定义
| 路由 | 用途 |
|------|------|
| / | 重定向至 /store-progress |
| /store-progress | 门店进度页面 |
| /doctor-quality | 医生质量页面 |
| /exception-list | 异常清单页面 |

## 4. Mock 数据定义

### 4.1 类型定义
```typescript
// 门店数据
interface StoreData {
  id: string;
  name: string;
  registeredCount: number;      // 登记人数
  completedTeeth: number;       // 完成牙位数
  revisitRate: number;          // 复查到诊率 %
  confirmRate: number;          // 家长确认率 %
  targetCount: number;          // 目标人数
  avgTeethPerChild: number;     // 人均牙位数
}

// 医生数据
interface DoctorData {
  id: string;
  name: string;
  storeName: string;
  totalCases: number;           // 总病例数
  avgTeeth: number;             // 平均牙位数
  materialBatchRate: number;    // 材料批号填写率 %
  revisitAdviceRate: number;    // 复查建议完整率 %
  teethDistribution: {          // 牙位分布
    [tooth: string]: number;
  };
}

// 异常数据
interface ExceptionRecord {
  id: string;
  childName: string;
  childId: string;
  storeName: string;
  doctorName: string;
  exceptionType: 'duplicate' | 'emptyTooth' | 'noRevisitDate' | 'overdue';
  exceptionDesc: string;
  registerDate: string;
  status: 'pending' | 'verified' | 'needSupplement' | 'cancelled';
  handleNote?: string;
  handleTime?: string;
}

// 月度趋势
interface MonthlyTrend {
  month: string;
  registeredCount: number;
  completedTeeth: number;
  revisitRate: number;
  confirmRate: number;
}
```

## 5. 目录结构
```
src/
├── main.jsx                 # 入口文件
├── App.jsx                  # 根组件
├── index.css                # 全局样式 + Tailwind
├── components/
│   ├── Layout/              # 布局组件
│   │   ├── Header.jsx       # 顶部导航
│   │   └── TabNav.jsx       # 标签页导航
│   ├── common/              # 通用组件
│   │   ├── KpiCard.jsx      # KPI卡片
│   │   ├── DatePicker.jsx   # 月份选择器
│   │   ├── StatusTag.jsx    # 状态标签
│   │   └── DataTable.jsx    # 数据表格
│   └── charts/              # 图表组件
│       ├── TrendChart.jsx   # 趋势折线图
│       └── PieChart.jsx     # 分布饼图
├── pages/
│   ├── StoreProgress.jsx    # 门店进度页
│   ├── DoctorQuality.jsx    # 医生质量页
│   └── ExceptionList.jsx    # 异常清单页
├── data/
│   └── mockData.js          # Mock数据
└── utils/
    └── helpers.js           # 工具函数
```

## 6. 数据模型

### 6.1 实体关系图
```mermaid
erDiagram
    STORE ||--o{ DOCTOR : "has"
    DOCTOR ||--o{ REGISTRATION : "creates"
    CHILD ||--o{ REGISTRATION : "has"
    REGISTRATION ||--o{ EXCEPTION : "may have"
    
    STORE {
        string id PK
        string name
        string address
    }
    
    DOCTOR {
        string id PK
        string name
        string storeId FK
        string title
    }
    
    CHILD {
        string id PK
        string name
        string idCard
        int age
    }
    
    REGISTRATION {
        string id PK
        string childId FK
        string doctorId FK
        date registerDate
        string[] teeth
        string materialBatch
        string revisitAdvice
        date revisitDate
        boolean parentConfirmed
    }
    
    EXCEPTION {
        string id PK
        string registrationId FK
        string type
        string description
        string status
    }
```

### 6.2 异常判定规则
- **重复登记**：同一儿童ID在同一月份内登记次数 > 1
- **牙位为空**：登记记录中牙位数组为空或长度为0
- **无回访日期**：登记已完成但未生成回访日期（revisitDate为空）
- **复查超期**：当前日期 > 回访日期 + 7天 且 回访状态为未完成
