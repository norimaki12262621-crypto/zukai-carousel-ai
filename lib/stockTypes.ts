export interface StockData {
  code: string;
  name: string;
  price: number;
  per: number | null;
  pbr: number | null;
  roe: number | null;
  dividendYield: number | null;
  revenueGrowth: number | null;
  operatingIncomeGrowth: number | null;
  equityRatio: number | null;
  sector: string | null;
  industry: string | null;
  priceChange1M: number | null;
  priceVsMa25: number | null;
  priceVsMa75: number | null;
}

export interface ScoreBreakdown {
  growth: number;
  financial: number;
  undervaluation: number;
  chart: number;
  theme: number;
  total: number;
}

export type JudgmentType = 'buy' | 'watch' | 'danger';

export interface DiagnosisResult {
  stockData: StockData;
  scores: ScoreBreakdown;
  judgment: JudgmentType;
  comment: string;
}
