
export enum Industry {
  Manufacturing = 'Manufacturing',
  Retail = 'Retail',
  Agriculture = 'Agriculture',
  Services = 'Services',
  Logistics = 'Logistics',
  Ecommerce = 'E-commerce'
}

export enum Language {
  English = 'en',
  Hindi = 'hi',
  Tamil = 'ta',
  Marathi = 'mr'
}

export interface FinancialMetric {
  label: string;
  value: number;
  unit: string;
  trend: 'up' | 'down' | 'stable';
  status: 'healthy' | 'warning' | 'critical';
}

export interface CashFlowData {
  month: string;
  revenue: number;
  expenses: number;
  profit: number;
}

export interface RiskAnalysis {
  category: string;
  score: number; // 0-100
  description: string;
  recommendation: string;
}

export interface FinancialProduct {
  provider: string;
  type: 'Loan' | 'Insurance' | 'Credit Line';
  description: string;
  interestRate?: string;
  suitabilityReason: string;
}

export interface ComprehensiveReport {
  overallHealthScore: number;
  summary: string;
  metrics: FinancialMetric[];
  cashFlow: CashFlowData[];
  risks: RiskAnalysis[];
  recommendations: string[];
  products: FinancialProduct[];
  benchmarkComparison: {
    metric: string;
    businessValue: number;
    industryAverage: number;
  }[];
}
