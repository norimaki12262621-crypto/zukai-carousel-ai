'use client';

import { useState, useEffect, useRef } from 'react';
import type { StockData, ScoreBreakdown, DiagnosisResult, JudgmentType } from '@/lib/stockTypes';
import {
  calculateScores,
  getJudgment,
  generateComment,
} from '@/lib/stockScoring';

// ─────────────────────────────────────────────────────────
// Sub-components
// ─────────────────────────────────────────────────────────

function CircularScore({ score, animated }: { score: number; animated: boolean }) {
  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (animated ? score / 100 : 0) * circumference;
  const color = score >= 70 ? '#22c55e' : score >= 50 ? '#eab308' : '#ef4444';

  return (
    <div className="relative flex items-center justify-center w-40 h-40">
      <svg width="160" height="160" className="-rotate-90">
        <circle
          cx="80" cy="80" r={radius}
          fill="none"
          strokeWidth="12"
          stroke="currentColor"
          className="text-gray-200 dark:text-gray-700"
        />
        <circle
          cx="80" cy="80" r={radius}
          fill="none"
          strokeWidth="12"
          stroke={color}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          style={{ transition: 'stroke-dashoffset 1.2s cubic-bezier(0.4,0,0.2,1)' }}
        />
      </svg>
      <div className="absolute text-center">
        <div className="text-4xl font-extrabold" style={{ color }}>{score}</div>
        <div className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">/ 100</div>
      </div>
    </div>
  );
}

const JUDGMENT_CONFIG: Record<JudgmentType, { label: string; icon: string; bg: string; text: string; border: string }> = {
  buy: {
    label: '買い候補',
    icon: '▲',
    bg: 'bg-green-500/15 dark:bg-green-500/20',
    text: 'text-green-600 dark:text-green-400',
    border: 'border-green-500/30',
  },
  watch: {
    label: '様子見',
    icon: '◆',
    bg: 'bg-yellow-500/15 dark:bg-yellow-500/20',
    text: 'text-yellow-600 dark:text-yellow-400',
    border: 'border-yellow-500/30',
  },
  danger: {
    label: '危険',
    icon: '▼',
    bg: 'bg-red-500/15 dark:bg-red-500/20',
    text: 'text-red-600 dark:text-red-400',
    border: 'border-red-500/30',
  },
};

function JudgmentBadge({ judgment }: { judgment: JudgmentType }) {
  const cfg = JUDGMENT_CONFIG[judgment];
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full border text-sm font-bold ${cfg.bg} ${cfg.text} ${cfg.border}`}
    >
      <span>{cfg.icon}</span>
      {cfg.label}
    </span>
  );
}

function ScoreBar({
  label,
  score,
  max,
  color,
  animated,
}: {
  label: string;
  score: number;
  max: number;
  color: string;
  animated: boolean;
}) {
  const pct = animated ? (score / max) * 100 : 0;
  return (
    <div className="mb-4">
      <div className="flex justify-between items-baseline mb-1.5">
        <span className="text-sm text-gray-600 dark:text-gray-300">{label}</span>
        <span className="text-sm font-bold text-gray-800 dark:text-gray-100">
          {score}
          <span className="text-xs font-normal text-gray-400 dark:text-gray-500">/{max}</span>
        </span>
      </div>
      <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
        <div
          className="h-full rounded-full"
          style={{
            width: `${pct}%`,
            backgroundColor: color,
            transition: 'width 1.2s cubic-bezier(0.4,0,0.2,1)',
          }}
        />
      </div>
    </div>
  );
}

function DataRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between items-center py-2.5 border-b border-gray-100 dark:border-gray-700/60 last:border-0">
      <span className="text-sm text-gray-500 dark:text-gray-400">{label}</span>
      <span className="text-sm font-semibold text-gray-800 dark:text-gray-100">{value}</span>
    </div>
  );
}

function fmt(v: number | null, digits = 1, suffix = ''): string {
  if (v == null) return 'N/A';
  return `${v.toFixed(digits)}${suffix}`;
}

function fmtPct(v: number | null): string {
  if (v == null) return 'N/A';
  const sign = v >= 0 ? '+' : '';
  return `${sign}${(v * 100).toFixed(1)}%`;
}

function fmtPrice(v: number): string {
  if (v === 0) return 'N/A';
  return `¥${v.toLocaleString('ja-JP')}`;
}

// ─────────────────────────────────────────────────────────
// Main Page
// ─────────────────────────────────────────────────────────

const EXAMPLES = ['7203', '9984', '6758', '6861', '9432'];
const EXAMPLE_NAMES: Record<string, string> = {
  '7203': 'トヨタ',
  '9984': 'SBG',
  '6758': 'ソニー',
  '6861': 'キーエンス',
  '9432': 'NTT',
};

export default function StockPage() {
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<DiagnosisResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isDark, setIsDark] = useState(true);
  const [animated, setAnimated] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const saved = localStorage.getItem('stockDarkMode');
    if (saved !== null) setIsDark(saved === 'true');
  }, []);

  useEffect(() => {
    localStorage.setItem('stockDarkMode', String(isDark));
  }, [isDark]);

  useEffect(() => {
    if (result) {
      const t = setTimeout(() => setAnimated(true), 50);
      return () => clearTimeout(t);
    } else {
      setAnimated(false);
    }
  }, [result]);

  const handleSubmit = async (inputCode?: string) => {
    const target = inputCode ?? code;
    if (!target || target.length !== 4 || !/^\d{4}$/.test(target)) {
      setError('4桁の銘柄コードを入力してください');
      return;
    }

    setLoading(true);
    setError(null);
    setResult(null);
    setAnimated(false);

    try {
      const res = await fetch(`/api/stock?code=${target}`);
      const data = await res.json();

      if (!res.ok) {
        setError(data.error ?? 'エラーが発生しました');
        return;
      }

      const stockData: StockData = data.stockData;
      const scores: ScoreBreakdown = calculateScores(stockData);
      const judgment: JudgmentType = getJudgment(scores.total);
      const comment = generateComment(scores, stockData);

      setResult({ stockData, scores, judgment, comment });
    } catch {
      setError('通信エラーが発生しました。しばらくしてから再試行してください。');
    } finally {
      setLoading(false);
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleSubmit();
  };

  return (
    <div className={isDark ? 'dark' : ''}>
      <div className="min-h-screen bg-gray-50 dark:bg-gray-950 text-gray-900 dark:text-white transition-colors duration-300">
        {/* Header */}
        <header className="sticky top-0 z-10 border-b border-gray-200 dark:border-gray-800 bg-white/80 dark:bg-gray-900/80 backdrop-blur-md">
          <div className="max-w-xl mx-auto px-4 py-3 flex items-center justify-between">
            <div>
              <h1 className="text-lg font-extrabold tracking-tight text-gray-900 dark:text-white">
                日本株 AI 診断
              </h1>
              <p className="text-xs text-gray-400 dark:text-gray-500">Japan Stock Analyzer · Ver.1</p>
            </div>
            <button
              onClick={() => setIsDark(d => !d)}
              className="w-9 h-9 flex items-center justify-center rounded-lg text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
              aria-label="ダークモード切替"
            >
              {isDark ? '☀️' : '🌙'}
            </button>
          </div>
        </header>

        <main className="max-w-xl mx-auto px-4 py-8 space-y-6">
          {/* Search Card */}
          <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-800 p-5">
            <form onSubmit={handleFormSubmit} className="space-y-4">
              <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300">
                銘柄コード（4桁）
              </label>
              <div className="flex gap-2">
                <input
                  ref={inputRef}
                  type="text"
                  inputMode="numeric"
                  maxLength={4}
                  placeholder="例: 7203"
                  value={code}
                  onChange={e => setCode(e.target.value.replace(/\D/g, ''))}
                  className="flex-1 px-4 py-3 rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400 text-lg font-mono tracking-widest transition"
                />
                <button
                  type="submit"
                  disabled={loading}
                  className="px-5 py-3 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:bg-blue-800 disabled:cursor-not-allowed text-white font-bold text-sm transition-colors whitespace-nowrap"
                >
                  {loading ? '診断中...' : '診断する'}
                </button>
              </div>
            </form>

            {/* Quick picks */}
            <div className="mt-4">
              <p className="text-xs text-gray-400 dark:text-gray-500 mb-2">クイック入力</p>
              <div className="flex flex-wrap gap-2">
                {EXAMPLES.map(ex => (
                  <button
                    key={ex}
                    onClick={() => {
                      setCode(ex);
                      handleSubmit(ex);
                    }}
                    className="px-3 py-1.5 text-xs rounded-lg bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors font-mono"
                  >
                    {ex} <span className="text-gray-400 dark:text-gray-500 font-sans">{EXAMPLE_NAMES[ex]}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Error */}
          {error && (
            <div className="rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 px-4 py-3 text-sm text-red-700 dark:text-red-400">
              {error}
            </div>
          )}

          {/* Loading */}
          {loading && (
            <div className="flex flex-col items-center justify-center py-16 gap-4">
              <div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
              <p className="text-sm text-gray-400 dark:text-gray-500">AIが分析中です...</p>
            </div>
          )}

          {/* Results */}
          {result && !loading && (
            <div className="space-y-4 animate-fade-in">
              {/* Stock Header */}
              <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-800 p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-mono text-gray-400 dark:text-gray-500 mb-0.5">
                      {result.stockData.code}
                    </p>
                    <h2 className="text-xl font-bold text-gray-900 dark:text-white leading-tight">
                      {result.stockData.name}
                    </h2>
                    <p className="text-2xl font-extrabold text-gray-900 dark:text-white mt-1">
                      {fmtPrice(result.stockData.price)}
                    </p>
                    {result.stockData.priceChange1M !== null && (
                      <p
                        className={`text-sm font-semibold mt-0.5 ${
                          result.stockData.priceChange1M >= 0
                            ? 'text-green-600 dark:text-green-400'
                            : 'text-red-600 dark:text-red-400'
                        }`}
                      >
                        {fmtPct(result.stockData.priceChange1M)} (1ヶ月)
                      </p>
                    )}
                  </div>
                  {result.stockData.sector && (
                    <span className="shrink-0 text-xs px-2.5 py-1 rounded-full bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 border border-blue-100 dark:border-blue-900">
                      {result.stockData.sector}
                    </span>
                  )}
                </div>
              </div>

              {/* Score Card */}
              <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-800 p-5">
                <h3 className="text-sm font-semibold text-gray-500 dark:text-gray-400 mb-4 uppercase tracking-wide">
                  総合スコア
                </h3>
                <div className="flex items-center justify-center gap-8">
                  <CircularScore score={result.scores.total} animated={animated} />
                  <div className="space-y-3">
                    <JudgmentBadge judgment={result.judgment} />
                    <div className="text-xs text-gray-400 dark:text-gray-500 space-y-0.5">
                      <p>70以上: 買い候補</p>
                      <p>50〜69: 様子見</p>
                      <p>49以下: 危険</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Score Breakdown */}
              <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-800 p-5">
                <h3 className="text-sm font-semibold text-gray-500 dark:text-gray-400 mb-4 uppercase tracking-wide">
                  スコア内訳
                </h3>
                <ScoreBar label="成長性" score={result.scores.growth} max={40} color="#3b82f6" animated={animated} />
                <ScoreBar label="財務健全性" score={result.scores.financial} max={20} color="#8b5cf6" animated={animated} />
                <ScoreBar label="割安性" score={result.scores.undervaluation} max={15} color="#06b6d4" animated={animated} />
                <ScoreBar label="チャート" score={result.scores.chart} max={15} color="#f59e0b" animated={animated} />
                <ScoreBar label="テーマ性" score={result.scores.theme} max={10} color="#ec4899" animated={animated} />
              </div>

              {/* Financial Data */}
              <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-800 p-5">
                <h3 className="text-sm font-semibold text-gray-500 dark:text-gray-400 mb-3 uppercase tracking-wide">
                  財務データ
                </h3>
                <DataRow label="PER（株価収益率）" value={result.stockData.per ? `${fmt(result.stockData.per, 1)}倍` : 'N/A'} />
                <DataRow label="PBR（株価純資産倍率）" value={result.stockData.pbr ? `${fmt(result.stockData.pbr, 2)}倍` : 'N/A'} />
                <DataRow label="ROE（自己資本利益率）" value={result.stockData.roe ? fmtPct(result.stockData.roe) : 'N/A'} />
                <DataRow label="配当利回り" value={result.stockData.dividendYield ? fmtPct(result.stockData.dividendYield) : 'N/A'} />
                <DataRow label="売上成長率（YoY）" value={result.stockData.revenueGrowth ? fmtPct(result.stockData.revenueGrowth) : 'N/A'} />
                <DataRow label="営業利益成長率" value={result.stockData.operatingIncomeGrowth ? fmtPct(result.stockData.operatingIncomeGrowth) : 'N/A'} />
                <DataRow label="自己資本比率" value={result.stockData.equityRatio ? fmtPct(result.stockData.equityRatio) : 'N/A'} />
              </div>

              {/* AI Comment */}
              <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-800 p-5">
                <h3 className="text-sm font-semibold text-gray-500 dark:text-gray-400 mb-3 uppercase tracking-wide">
                  AI 診断コメント
                </h3>
                <p className="text-sm leading-relaxed text-gray-700 dark:text-gray-300">
                  {result.comment}
                </p>
              </div>

              {/* Disclaimer */}
              <p className="text-xs text-gray-400 dark:text-gray-600 text-center leading-relaxed pb-4">
                ※ 本ツールの診断結果は参考情報であり、投資判断の根拠となるものではありません。
                <br />
                投資は必ず自己責任で行ってください。
              </p>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
