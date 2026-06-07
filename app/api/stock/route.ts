import { NextResponse } from 'next/server';
import type { StockData } from '@/lib/stockTypes';

const YF_HEADERS = {
  'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
  'Accept': 'application/json',
  'Accept-Language': 'ja-JP,ja;q=0.9,en;q=0.8',
};

function extractRaw(obj: unknown, ...keys: string[]): number | null {
  let cur: unknown = obj;
  for (const key of keys) {
    if (cur == null || typeof cur !== 'object') return null;
    cur = (cur as Record<string, unknown>)[key];
  }
  if (cur == null) return null;
  if (typeof cur === 'number') return cur;
  if (typeof cur === 'object' && 'raw' in (cur as object)) {
    return (cur as { raw: number }).raw;
  }
  return null;
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const code = searchParams.get('code');

  if (!code || !/^\d{4}$/.test(code)) {
    return NextResponse.json({ error: '4桁の銘柄コードを入力してください' }, { status: 400 });
  }

  const symbol = `${code}.T`;
  const modules = [
    'summaryDetail',
    'financialData',
    'defaultKeyStatistics',
    'assetProfile',
    'price',
    'balanceSheetHistory',
    'incomeStatementHistory',
  ].join(',');

  try {
    const [summaryRes, chartRes] = await Promise.allSettled([
      fetch(
        `https://query1.finance.yahoo.com/v10/finance/quoteSummary/${symbol}?modules=${modules}`,
        { headers: YF_HEADERS }
      ),
      fetch(
        `https://query1.finance.yahoo.com/v8/finance/chart/${symbol}?interval=1d&range=6mo`,
        { headers: YF_HEADERS }
      ),
    ]);

    const summaryJson =
      summaryRes.status === 'fulfilled' && summaryRes.value.ok
        ? await summaryRes.value.json()
        : null;
    const chartJson =
      chartRes.status === 'fulfilled' && chartRes.value.ok
        ? await chartRes.value.json()
        : null;

    if (!summaryJson && !chartJson) {
      return NextResponse.json(
        { error: 'データの取得に失敗しました。銘柄コードを確認してください。' },
        { status: 404 }
      );
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const r: Record<string, any> = summaryJson?.quoteSummary?.result?.[0] ?? {};
    const chartMeta = chartJson?.chart?.result?.[0]?.meta ?? {};

    const price: number =
      chartMeta.regularMarketPrice ??
      extractRaw(r, 'price', 'regularMarketPrice') ??
      extractRaw(r, 'summaryDetail', 'regularMarketPrice') ??
      0;

    const name: string =
      r.price?.longName ?? r.price?.shortName ?? chartMeta.longName ?? `${code}`;

    // Moving averages
    const rawCloses: (number | null)[] =
      chartJson?.chart?.result?.[0]?.indicators?.quote?.[0]?.close ?? [];
    const closes = rawCloses.filter((c): c is number => c != null);

    let ma25: number | null = null;
    let ma75: number | null = null;
    let priceChange1M: number | null = null;

    if (closes.length >= 25) {
      ma25 = closes.slice(-25).reduce((a, b) => a + b, 0) / 25;
    }
    if (closes.length >= 75) {
      ma75 = closes.slice(-75).reduce((a, b) => a + b, 0) / 75;
    }
    if (closes.length >= 22) {
      const prev = closes[closes.length - 22];
      const cur = closes[closes.length - 1];
      priceChange1M = (cur - prev) / prev;
    }

    // Equity ratio from balance sheet
    let equityRatio: number | null = null;
    const bsStatements: unknown[] = r.balanceSheetHistory?.balanceSheetStatements ?? [];
    if (bsStatements.length > 0) {
      const equity = extractRaw(bsStatements[0], 'totalStockholdersEquity');
      const assets = extractRaw(bsStatements[0], 'totalAssets');
      if (equity != null && assets != null && assets > 0) {
        equityRatio = equity / assets;
      }
    }

    // Operating income growth from income statements
    let operatingIncomeGrowth: number | null = null;
    const isStatements: unknown[] = r.incomeStatementHistory?.incomeStatementHistory ?? [];
    if (isStatements.length >= 2) {
      const cur = extractRaw(isStatements[0], 'ebit');
      const prev = extractRaw(isStatements[1], 'ebit');
      if (cur != null && prev != null && prev !== 0) {
        operatingIncomeGrowth = (cur - prev) / Math.abs(prev);
      }
    }

    const stockData: StockData = {
      code,
      name,
      price,
      per: extractRaw(r, 'summaryDetail', 'trailingPE'),
      pbr: extractRaw(r, 'summaryDetail', 'priceToBook'),
      roe: extractRaw(r, 'financialData', 'returnOnEquity'),
      dividendYield: extractRaw(r, 'summaryDetail', 'dividendYield'),
      revenueGrowth: extractRaw(r, 'financialData', 'revenueGrowth'),
      operatingIncomeGrowth,
      equityRatio,
      sector: r.assetProfile?.sector ?? null,
      industry: r.assetProfile?.industry ?? null,
      priceChange1M,
      priceVsMa25: ma25 && price ? price / ma25 : null,
      priceVsMa75: ma75 && price ? price / ma75 : null,
    };

    return NextResponse.json({ stockData });
  } catch (err) {
    console.error('Stock API error:', err);
    return NextResponse.json({ error: 'データの取得中にエラーが発生しました' }, { status: 500 });
  }
}
