'use client'

import { useState } from 'react'
import type { ReactNode } from 'react'

type FigureKind = 'checklist' | 'ranking' | 'compare' | 'roadmap' | 'mindmap' | 'breakdown' | 'revenue' | 'other'

type SlotItem = Record<string, string>

type ParsedPrompt = {
  kind: FigureKind
  title: string
  slots: string
  items: SlotItem[]
  cta: string
}

function extractValue(text: string, label: string): string {
  return text.match(new RegExp(`^${label}:\\s*(.+)$`, 'm'))?.[1]?.trim() ?? ''
}

function parseKeyValueLine(line: string): SlotItem {
  return line
    .replace(/^- /, '')
    .split(' / ')
    .reduce<SlotItem>((acc, part) => {
      const match = part.match(/^([^:]+):\s*(.*)$/)
      if (match) acc[match[1].trim()] = match[2].trim()
      return acc
    }, {})
}

function extractList(slots: string, section: string): SlotItem[] {
  const match = slots.match(new RegExp(`${section}:\\n([\\s\\S]*?)(?=\\n[a-zA-Z][a-zA-Z0-9]*:|\\n[A-Z]+:|$)`))
  if (!match) return []
  return match[1]
    .split('\n')
    .filter((line) => line.startsWith('- '))
    .map(parseKeyValueLine)
}

function detectKind(prompt: string): FigureKind {
  if (prompt.includes('breakdownItems:')) return 'breakdown'
  if (prompt.includes('チェックリスト型')) return 'checklist'
  if (prompt.includes('ランキング型')) return 'ranking'
  if (prompt.includes('比較型')) return 'compare'
  if (prompt.includes('ロードマップ型')) return 'roadmap'
  if (prompt.includes('全体像マップ型')) return 'mindmap'
  if (prompt.includes('収益構造型')) return 'revenue'
  return 'other'
}

function parseCompare(slots: string): SlotItem[] {
  const tableLines = slots.split('\n').filter((line) => /^\| .+ \|$/.test(line))
  return tableLines.slice(1).map((line) => {
    const cells = line.split('|').map((cell) => cell.trim()).filter(Boolean)
    return { axis: cells[0] ?? '', A: cells[1] ?? '', B: cells[2] ?? '' }
  })
}

function parsePrompt(prompt: string): ParsedPrompt {
  const slots = prompt.match(/slots:\n([\s\S]*?)(?=\n\nタイトル案:|\n\nCanva用プロンプト:|$)/)?.[1] ?? prompt
  const kind = detectKind(prompt)
  const title = extractValue(slots, 'title') || prompt.match(/^1\.\s*(.+)$/m)?.[1]?.trim() || '図解プレビュー'
  const cta = extractValue(slots, 'cta')

  const itemsByKind: Record<FigureKind, SlotItem[]> = {
    checklist: extractList(slots, 'items'),
    ranking: extractList(slots, 'rankingItems'),
    compare: parseCompare(slots),
    roadmap: extractList(slots, 'steps'),
    mindmap: extractList(slots, 'branches'),
    breakdown: extractList(slots, 'breakdownItems'),
    revenue: extractList(slots, 'revenueFlow'),
    other: [],
  }

  return { kind, title, slots, cta, items: itemsByKind[kind] }
}

function CardShell({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <div className={`rounded-xl border border-slate-200 bg-white p-4 shadow-sm ${className}`}>
      {children}
    </div>
  )
}

function ChecklistCards({ items }: { items: SlotItem[] }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
      {items.slice(0, 4).map((item, index) => (
        <CardShell key={`${item.text}-${index}`} className="min-h-[112px]">
          <div className="flex items-start gap-3">
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-emerald-50 text-emerald-600 font-bold">□</span>
            <div>
              <p className="text-xs font-bold text-emerald-700">{item.category}</p>
              <p className="mt-2 text-sm font-bold leading-relaxed text-slate-900">{item.text}</p>
              {item.badge && <p className="mt-2 text-[11px] text-slate-500">{item.badge}</p>}
            </div>
          </div>
        </CardShell>
      ))}
    </div>
  )
}

function RankingCards({ items }: { items: SlotItem[] }) {
  return (
    <div className="grid gap-3">
      {items.slice(0, 5).map((item, index) => (
        <CardShell key={`${item.name}-${index}`}>
          <div className="flex gap-4">
            <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-amber-50 text-sm font-black text-amber-700">{item.rank || `${index + 1}位`}</div>
            <div className="min-w-0 flex-1">
              <p className="text-base font-black text-slate-900">{item.name}</p>
              <p className="mt-1 text-sm text-slate-600">{item.reason}</p>
              <div className="mt-3 flex flex-wrap gap-2 text-[11px]">
                {item.forWhom && <span className="rounded-full bg-violet-50 px-2 py-1 text-violet-700">{item.forWhom}</span>}
                {item.caution && <span className="rounded-full bg-slate-100 px-2 py-1 text-slate-600">{item.caution}</span>}
              </div>
            </div>
          </div>
        </CardShell>
      ))}
    </div>
  )
}

function CompareCards({ items }: { items: SlotItem[] }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
      {items.slice(0, 4).map((item, index) => (
        <CardShell key={`${item.axis}-${index}`}>
          <p className="text-xs font-bold text-slate-500">{item.axis}</p>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <div className="rounded-lg bg-violet-50 p-3 text-center">
              <p className="text-[11px] font-bold text-violet-600">A</p>
              <p className="mt-1 text-sm font-black text-slate-900">{item.A}</p>
            </div>
            <div className="rounded-lg bg-cyan-50 p-3 text-center">
              <p className="text-[11px] font-bold text-cyan-700">B</p>
              <p className="mt-1 text-sm font-black text-slate-900">{item.B}</p>
            </div>
          </div>
        </CardShell>
      ))}
    </div>
  )
}

function RoadmapCards({ items }: { items: SlotItem[] }) {
  return (
    <div className="grid gap-3">
      {items.slice(0, 7).map((item, index) => (
        <CardShell key={`${item.label}-${index}`}>
          <div className="flex gap-4">
            <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-sky-50 text-sm font-black text-sky-700">STEP {item.stepNumber || index + 1}</div>
            <div>
              <p className="text-base font-black text-slate-900">{item.label}</p>
              <p className="mt-1 text-sm text-slate-600">{item.action}</p>
              <p className="mt-2 text-[11px] text-slate-500">{item.completionCondition}</p>
            </div>
          </div>
        </CardShell>
      ))}
    </div>
  )
}

function MindmapCards({ items }: { items: SlotItem[] }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
      {items.slice(0, 7).map((item, index) => (
        <CardShell key={`${item.label}-${index}`} className="min-h-[104px]">
          <p className="text-sm font-black text-slate-900">{item.label}</p>
          <p className="mt-2 text-xs leading-relaxed text-slate-600">{item.summary}</p>
        </CardShell>
      ))}
    </div>
  )
}

function RevenueCards({ items }: { items: SlotItem[] }) {
  return (
    <div className="grid gap-3">
      {items.slice(0, 5).map((item, index) => (
        <CardShell key={`${item.stageName}-${index}`}>
          <div className="flex gap-4">
            <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-rose-50 text-sm font-black text-rose-700">{index + 1}</div>
            <div>
              <p className="text-base font-black text-slate-900">{item.stageName}</p>
              <p className="mt-1 text-sm text-slate-600">{item.role}</p>
              <p className="mt-2 text-[11px] text-slate-500">{item.example}</p>
            </div>
          </div>
        </CardShell>
      ))}
    </div>
  )
}

function BreakdownCards({ items }: { items: SlotItem[] }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
      {items.slice(0, 8).map((item, index) => (
        <CardShell key={`${item.name}-${index}`}>
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-sm font-black text-slate-900">{item.name}</p>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">{item.note}</p>
            </div>
            <div className="shrink-0 text-right">
              <p className="text-base font-black text-violet-700">{item.value}</p>
              <p className="mt-1 inline-flex rounded-full bg-violet-50 px-2 py-0.5 text-[11px] font-bold text-violet-700">{item.ratio}</p>
            </div>
          </div>
        </CardShell>
      ))}
    </div>
  )
}

function SlotCards({ parsed }: { parsed: ParsedPrompt }) {
  if (!parsed.items.length) {
    return (
      <pre className="text-xs text-slate-600 whitespace-pre-wrap font-mono leading-relaxed rounded-xl bg-slate-50 p-4">
        {parsed.slots}
      </pre>
    )
  }

  if (parsed.kind === 'checklist') return <ChecklistCards items={parsed.items} />
  if (parsed.kind === 'ranking') return <RankingCards items={parsed.items} />
  if (parsed.kind === 'compare') return <CompareCards items={parsed.items} />
  if (parsed.kind === 'roadmap') return <RoadmapCards items={parsed.items} />
  if (parsed.kind === 'mindmap') return <MindmapCards items={parsed.items} />
  if (parsed.kind === 'breakdown') return <BreakdownCards items={parsed.items} />
  if (parsed.kind === 'revenue') return <RevenueCards items={parsed.items} />
  return null
}

export default function PromptOutput({ prompt }: { prompt: string }) {
  const [copied, setCopied] = useState(false)
  const parsed = parsePrompt(prompt)

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(prompt)
    } catch {
      const el = document.createElement('textarea')
      el.value = prompt
      document.body.appendChild(el)
      el.select()
      document.execCommand('copy')
      document.body.removeChild(el)
    }
    setCopied(true)
    setTimeout(() => setCopied(false), 2500)
  }

  return (
    <div className="bg-white rounded-[24px] border border-[#E5E7EB] shadow-card overflow-hidden animate-slide-up hover:shadow-card-hover transition-shadow">
      <div className="flex items-center justify-between gap-4 px-6 py-4 border-b border-[#E5E7EB] bg-[#FAFAFA]">
        <div>
          <h2 className="font-bold text-[#111827] text-sm">カードプレビュー</h2>
          <p className="text-xs text-[#6B7280] mt-0.5">同じslotをカードUIで表示しています</p>
        </div>
        <button
          onClick={handleCopy}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold transition-all ${
            copied
              ? 'bg-emerald-50 border border-emerald-200 text-emerald-600'
              : 'bg-gradient-to-r from-violet-500 to-purple-600 text-white shadow-sm hover:from-violet-600 hover:to-purple-700 hover:-translate-y-0.5 active:translate-y-0 shadow-violet-glow'
          }`}
        >
          {copied ? (
            <><span>✓</span> コピーしました</>
          ) : (
            <><span>📋</span> ChatGPTに貼り付ける</>
          )}
        </button>
      </div>

      <div className="p-6 max-h-[620px] overflow-y-auto bg-slate-50">
        <div className="mb-4 rounded-2xl bg-white border border-slate-200 p-5 shadow-sm">
          <p className="text-xs font-bold text-violet-600">{parsed.kind.toUpperCase()}</p>
          <h3 className="mt-2 text-xl font-black text-slate-950 leading-snug">{parsed.title}</h3>
          {parsed.cta && <p className="mt-3 inline-flex rounded-full bg-violet-50 px-3 py-1 text-xs font-bold text-violet-700">{parsed.cta}</p>}
        </div>
        <SlotCards parsed={parsed} />
      </div>

      <details className="border-t border-[#E5E7EB] bg-white">
        <summary className="cursor-pointer px-6 py-3 text-xs font-bold text-slate-500 hover:text-violet-600">プロンプト全文を表示</summary>
        <pre className="text-xs text-[#374151] whitespace-pre-wrap font-mono leading-relaxed px-6 pb-6 max-h-[420px] overflow-y-auto">
          {prompt}
        </pre>
      </details>

      <div className="px-6 py-3 border-t border-[#E5E7EB] bg-[#FAFAFA] flex items-center justify-between">
        <span className="text-xs text-[#D1D5DB]">{prompt.length.toLocaleString()} 文字</span>
        <button
          onClick={handleCopy}
          className={`text-xs px-3 py-1.5 rounded-lg font-medium transition-all ${
            copied ? 'text-emerald-500' : 'text-[#9CA3AF] hover:text-violet-500'
          }`}
        >
          {copied ? '✓ コピー済み' : 'コピー'}
        </button>
      </div>
    </div>
  )
}
