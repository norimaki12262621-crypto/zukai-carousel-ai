import type { StockData, ScoreBreakdown, JudgmentType } from './stockTypes';

export function scoreGrowth(data: StockData): number {
  let score = 0;

  if (data.revenueGrowth !== null) {
    const g = data.revenueGrowth * 100;
    if (g >= 15) score += 20;
    else if (g >= 10) score += 16;
    else if (g >= 5) score += 12;
    else if (g >= 0) score += 8;
    else score += 4;
  } else {
    score += 10;
  }

  if (data.operatingIncomeGrowth !== null) {
    const g = data.operatingIncomeGrowth * 100;
    if (g >= 20) score += 20;
    else if (g >= 10) score += 16;
    else if (g >= 5) score += 12;
    else if (g >= 0) score += 8;
    else score += 4;
  } else {
    score += 10;
  }

  return Math.min(score, 40);
}

export function scoreFinancial(data: StockData): number {
  let score = 0;

  if (data.roe !== null) {
    const roe = data.roe * 100;
    if (roe >= 20) score += 12;
    else if (roe >= 15) score += 10;
    else if (roe >= 10) score += 8;
    else if (roe >= 5) score += 5;
    else score += 2;
  } else {
    score += 6;
  }

  if (data.equityRatio !== null) {
    const er = data.equityRatio * 100;
    if (er >= 60) score += 8;
    else if (er >= 40) score += 6;
    else if (er >= 30) score += 4;
    else if (er >= 20) score += 2;
    else score += 1;
  } else {
    score += 4;
  }

  return Math.min(score, 20);
}

export function scoreUndervaluation(data: StockData): number {
  let score = 0;

  if (data.per !== null && data.per > 0) {
    if (data.per < 10) score += 8;
    else if (data.per < 15) score += 6;
    else if (data.per < 25) score += 4;
    else if (data.per < 40) score += 2;
    else score += 0;
  } else {
    score += 4;
  }

  if (data.pbr !== null && data.pbr > 0) {
    if (data.pbr < 1) score += 7;
    else if (data.pbr < 1.5) score += 5;
    else if (data.pbr < 2) score += 3;
    else if (data.pbr < 3) score += 2;
    else score += 0;
  } else {
    score += 3;
  }

  return Math.min(score, 15);
}

export function scoreChart(data: StockData): number {
  let score = 0;

  if (data.priceVsMa25 !== null) {
    if (data.priceVsMa25 > 1.02) score += 5;
    else if (data.priceVsMa25 > 1) score += 4;
    else if (data.priceVsMa25 > 0.97) score += 2;
    else score += 0;
  } else {
    score += 3;
  }

  if (data.priceVsMa75 !== null) {
    if (data.priceVsMa75 > 1.05) score += 5;
    else if (data.priceVsMa75 > 1) score += 4;
    else if (data.priceVsMa75 > 0.95) score += 2;
    else score += 0;
  } else {
    score += 3;
  }

  if (data.priceChange1M !== null) {
    const pct = data.priceChange1M * 100;
    if (pct >= 5) score += 5;
    else if (pct >= 0) score += 3;
    else if (pct >= -5) score += 1;
    else score += 0;
  } else {
    score += 3;
  }

  return Math.min(score, 15);
}

const SECTOR_SCORES: Record<string, number> = {
  'Technology': 9,
  'Industrials': 7,
  'Health Care': 7,
  'Communication Services': 6,
  'Consumer Cyclical': 5,
  'Consumer Defensive': 5,
  'Financial Services': 5,
  'Basic Materials': 5,
  'Energy': 6,
  'Real Estate': 4,
  'Utilities': 4,
};

export function scoreTheme(data: StockData): number {
  if (!data.sector) return 5;
  return SECTOR_SCORES[data.sector] ?? 5;
}

export function calculateScores(data: StockData): ScoreBreakdown {
  const growth = scoreGrowth(data);
  const financial = scoreFinancial(data);
  const undervaluation = scoreUndervaluation(data);
  const chart = scoreChart(data);
  const theme = scoreTheme(data);
  const total = growth + financial + undervaluation + chart + theme;
  return { growth, financial, undervaluation, chart, theme, total };
}

export function getJudgment(total: number): JudgmentType {
  if (total >= 70) return 'buy';
  if (total >= 50) return 'watch';
  return 'danger';
}

export function generateComment(scores: ScoreBreakdown, data: StockData): string {
  const judgment = getJudgment(scores.total);
  const parts: string[] = [];

  if (scores.growth >= 32) {
    parts.push('売上・利益ともに力強い成長トレンドが確認できます。');
  } else if (scores.growth >= 24) {
    parts.push('成長性は堅調で、安定した収益拡大が見込まれます。');
  } else if (scores.growth >= 16) {
    parts.push('成長はやや鈍化しており、今後の業績動向に注目が必要です。');
  } else {
    parts.push('成長性に課題があり、業績回復の兆しを見極める必要があります。');
  }

  if (scores.financial >= 16) {
    parts.push('財務基盤は非常に健全で、安定性が高いと判断されます。');
  } else if (scores.financial >= 12) {
    parts.push('財務状況は概ね安定しています。');
  } else {
    parts.push('財務面ではやや注意が必要な水準です。');
  }

  if (scores.undervaluation >= 11) {
    parts.push('割安感が強く、投資妙味があります。');
  } else if (scores.undervaluation >= 7) {
    parts.push('バリュエーションは概ね適正水準です。');
  } else {
    parts.push('バリュエーションはやや割高感があり、注意が必要です。');
  }

  if (judgment === 'buy') {
    parts.push('総合的に見て有望な投資候補と判断します。ただし投資は自己責任でお願いします。');
  } else if (judgment === 'watch') {
    parts.push('現時点では様子を見ながら、エントリータイミングを慎重に見極めることを推奨します。');
  } else {
    parts.push('複数のリスク要因が確認されます。慎重な判断が必要です。');
  }

  return parts.join(' ');
}
