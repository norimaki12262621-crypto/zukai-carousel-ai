'use client'

import { useEffect, useState, useMemo } from 'react'
import PromptOutput from '@/components/PromptOutput'
import TypeRecommendations from '@/components/TypeRecommendations'
import {
  generatePrompt,
  detectFigureTypes,
  detectCategory,
  FIGURE_TYPE_META,
  TEMPLATE_CATEGORIES,
  RECOMMENDED_FORMAT,
  type FormData,
  type FigureType,
  type OutputFormat,
} from '@/lib/generatePrompt'

const FORMAT_EMOJI: Record<OutputFormat, string> = { 'カルーセル': '🎠', '1枚図解': '🖼' }

// ─── ページ ───────────────────────────────────────────────────────────────────

export default function Home() {
  const [theme, setTheme]           = useState('')
  const [prompt, setPrompt]         = useState('')
  const [resolvedType, setResolvedType] = useState<FigureType | null>(null)
  const [resolvedFormat, setResolvedFormat] = useState<OutputFormat | null>(null)
  const [loading, setLoading]       = useState(false)
  const [error, setError]           = useState('')
  const [selectedType, setSelectedType] = useState<FigureType | null>(null)
  const [selectedFormat, setSelectedFormat] = useState<OutputFormat | null>(null)
  const [resolvedCategory, setResolvedCategory] = useState<ReturnType<typeof detectCategory> | null>(null)

  // テーマ入力後にリアルタイム推奨計算
  const recommendations = useMemo(
    () => (theme.trim().length >= 2 ? detectFigureTypes(theme.trim()) : []),
    [theme]
  )
  const aiType     = recommendations[0]?.type ?? null
  const aiFormat   = aiType ? RECOMMENDED_FORMAT[aiType] : 'カルーセル'
  const aiCategory = aiType ? detectCategory(theme.trim(), aiType) : null

  useEffect(() => {
    if (!aiType) {
      setSelectedType(null)
      setSelectedFormat(null)
      return
    }
    setSelectedType(aiType)
    setSelectedFormat(RECOMMENDED_FORMAT[aiType])
  }, [aiType, theme])

  const handleTypeSelect = (type: FigureType) => {
    setSelectedType(type)
    setSelectedFormat(RECOMMENDED_FORMAT[type])
    setPrompt('')
  }

  const generate = (ft: FigureType | 'auto', fmt?: OutputFormat, catId?: string) => {
    const t = theme.trim()
    if (!t) { setError('テーマを入力してください'); return }
    setError('')
    setLoading(true)
    setTimeout(() => {
      const form: FormData = { theme: t, figureType: ft, outputFormat: fmt, categoryId: catId }
      const generatedPrompt = generatePrompt(form)
      const resolved = ft === 'auto' ? detectFigureTypes(t)[0].type : ft
      const resolvedFmt = fmt ?? RECOMMENDED_FORMAT[resolved]
      setPrompt(generatedPrompt)
      setResolvedType(resolved)
      setResolvedFormat(resolvedFmt)
      const cat = catId
        ? TEMPLATE_CATEGORIES[resolved].find((c) => c.id === catId) ?? detectCategory(t, resolved)
        : detectCategory(t, resolved)
      setResolvedCategory(cat)
      setLoading(false)
      setTimeout(() => document.getElementById('output-section')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 100)
    }, 380)
  }

  const handleGenerateAI = () => {
    if (!aiType) { setError('テーマを入力してください'); return }
    setSelectedType(aiType)
    setSelectedFormat(aiFormat)
    generate('auto')
  }

  const handleGenerateSelected = () => {
    if (!selectedType || !selectedFormat) { setError('テーマを入力してください'); return }
    generate(selectedType, selectedFormat)
  }

  return (
    <div className="min-h-screen bg-white text-[#111827]">

      {/* ナビ */}
      <nav className="border-b border-[#E5E7EB]">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-gradient-to-br from-violet-500 to-purple-600 rounded-xl flex items-center justify-center">
              <span className="text-white text-xs font-black">✦</span>
            </div>
            <span className="font-bold text-sm">図解プロンプトメーカー</span>
          </div>
          <span className="hidden sm:flex items-center gap-1.5 text-xs font-semibold text-violet-600 bg-violet-50 px-3 py-1.5 rounded-full border border-violet-100">
            図解構成を自動提案
          </span>
        </div>
      </nav>

      {/* ヒーロー */}
      <section className="max-w-2xl mx-auto px-6 pt-16 pb-10 text-center">
        <div className="inline-flex items-center gap-2 bg-violet-50 text-violet-600 text-xs font-semibold px-4 py-2 rounded-full mb-7 border border-violet-100">
          <span>🔥</span> 反応率特化モード — 常時ON
        </div>
        <h1 className="text-5xl sm:text-6xl font-black leading-[1.1] tracking-tight mb-4">
          反応される<br />
          <span className="text-gradient-violet">図解メーカー</span>
        </h1>
        <p className="text-[#6B7280] text-lg leading-relaxed">
          テーマを入力するだけで<br className="sm:hidden" />
          ChatGPT用の最強図解プロンプトを生成
        </p>
      </section>

      <div className="max-w-xl mx-auto px-4 pb-24 space-y-4">

        {/* テーマ入力 */}
        <div className="bg-white rounded-[24px] border border-[#E5E7EB] shadow-card p-6">
          <label className="block text-sm font-semibold text-[#111827] mb-2.5">テーマ</label>
          <input
            type="text"
            value={theme}
            onChange={(e) => { setTheme(e.target.value); setError(''); setPrompt('') }}
            onKeyDown={(e) => e.key === 'Enter' && !loading && aiType && handleGenerateAI()}
            placeholder="例：楽天アフィリエイト、副業ロードマップ、父の日ギフトランキング"
            className={`w-full h-14 px-5 text-base border-2 rounded-2xl transition-all placeholder-[#D1D5DB] text-[#111827] input-focus-ring ${
              error ? 'border-red-300 bg-red-50/30' : 'border-[#E5E7EB]'
            }`}
          />
          {error && <p className="text-red-400 text-sm mt-2 pl-1">⚠️ {error}</p>}
        </div>

        {/* ─── AIおすすめカード（テーマ入力後に表示） ─── */}
        {aiType && !loading && (
          <div className="bg-gradient-to-br from-violet-500 to-purple-600 rounded-[24px] p-6 shadow-violet-glow animate-fade-in">

            {/* ヘッダー */}
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 bg-white/20 rounded-lg flex items-center justify-center">
                  <span className="text-white text-sm">🤖</span>
                </div>
              <span className="text-white/90 text-sm font-semibold">AIおすすめ</span>
              </div>
              <span className="text-white/70 text-xs">テーマに合う構成を選定</span>
            </div>

            {/* 型・カテゴリ・形式 */}
            <div className="grid grid-cols-2 gap-2 mb-5">
              <div className="col-span-2 bg-white/15 rounded-2xl p-4">
                <p className="text-white/60 text-xs font-semibold mb-1">推奨型</p>
                <div className="flex items-center gap-2">
                  <span className="text-2xl">{FIGURE_TYPE_META[aiType].emoji}</span>
                  <div>
                    <span className="text-white font-black text-lg leading-tight">{FIGURE_TYPE_META[aiType].label}</span>
                    {aiCategory && (
                      <div className="flex items-center gap-1.5 mt-1">
                        <span className="text-white/50 text-xs">└</span>
                        <span className="text-xs bg-white/20 text-white/90 px-2 py-0.5 rounded-full font-medium">
                          {aiCategory.label}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
              <div className="bg-white/15 rounded-2xl p-3">
                <p className="text-white/60 text-xs font-semibold mb-1">出力形式</p>
                <div className="flex items-center gap-1.5">
                  <span className="text-lg">{FORMAT_EMOJI[aiFormat]}</span>
                  <span className="text-white font-bold text-sm">{aiFormat}</span>
                </div>
              </div>
              <div className="bg-white/15 rounded-2xl p-3">
                <p className="text-white/60 text-xs font-semibold mb-1">テンプレート</p>
                <p className="text-white font-bold text-sm">{aiCategory?.label ?? '自動選定'}</p>
              </div>
            </div>

            {/* 選定理由 */}
            <div className="bg-white/10 rounded-2xl px-4 py-3 mb-5">
              <p className="text-white/60 text-xs font-semibold mb-1">選定理由</p>
              <p className="text-white text-sm leading-snug">
                {recommendations[0]?.reason}
              </p>
            </div>

            {/* メインCTA */}
            <button
              onClick={handleGenerateAI}
              disabled={loading}
              className="w-full h-14 bg-white text-violet-600 font-black text-base rounded-2xl hover:bg-white/95 hover:-translate-y-0.5 active:translate-y-0 transition-all shadow-sm flex items-center justify-center gap-2.5 disabled:opacity-60"
            >
              <span className="text-xl">🚀</span>
              このおすすめで生成
            </button>
          </div>
        )}

        {/* ローディング */}
        {loading && (
          <div className="bg-white rounded-[24px] border border-[#E5E7EB] shadow-card p-8 flex items-center justify-center gap-3 animate-fade-in">
            <svg className="animate-spin h-6 w-6 text-violet-500" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
            <span className="text-[#6B7280] font-medium">プロンプトを生成中...</span>
          </div>
        )}

        {/* ─── 型を選ぶエリア ─── */}
        {aiType && selectedType && selectedFormat && (
          <div className="bg-white rounded-[24px] border border-[#E5E7EB] shadow-card p-6 animate-fade-in">
            <TypeRecommendations selected={selectedType} onSelect={handleTypeSelect} />

            <div className="mt-5 flex items-center justify-between rounded-2xl bg-[#F9FAFB] border border-[#E5E7EB] px-4 py-3">
              <span className="text-xs font-semibold text-[#6B7280]">選択中の出力形式</span>
              <span className="inline-flex items-center gap-1.5 text-sm font-bold text-violet-700">
                <span>{FORMAT_EMOJI[selectedFormat]}</span>
                {selectedFormat}
              </span>
            </div>

            <button
              onClick={handleGenerateSelected}
              disabled={loading}
              className="mt-4 w-full h-14 bg-violet-600 text-white font-black text-base rounded-2xl hover:bg-violet-700 hover:-translate-y-0.5 active:translate-y-0 transition-all shadow-sm disabled:opacity-50 flex items-center justify-center gap-2"
            >
              選んだ型で生成
            </button>
          </div>
        )}

        {/* ─── 出力エリア ─── */}
        {prompt && !loading && (
          <div id="output-section" className="space-y-4">

            {/* 生成結果ヘッダー */}
            {resolvedType && resolvedFormat && (
              <div className="bg-white rounded-[24px] border border-[#E5E7EB] shadow-card p-5 animate-fade-in">
                <div className="flex items-center gap-4">
                  <div className="w-11 h-11 bg-gradient-to-br from-violet-400 to-purple-500 rounded-2xl flex items-center justify-center text-xl flex-shrink-0">
                    {FIGURE_TYPE_META[resolvedType].emoji}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold text-violet-400 mb-0.5">生成完了</p>
                    <p className="font-black text-[#111827] text-base leading-snug">
                      {FIGURE_TYPE_META[resolvedType].label} — {resolvedFormat}
                    </p>
                    {resolvedCategory && (
                      <p className="text-xs text-[#6B7280] mt-0.5">└ {resolvedCategory.label}</p>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* プロンプト */}
            <PromptOutput prompt={prompt} />
          </div>
        )}
      </div>

      <footer className="border-t border-[#E5E7EB] py-8 text-center">
        <p className="text-[#D1D5DB] text-xs">図解プロンプトジェネレーター</p>
      </footer>
    </div>
  )
}
