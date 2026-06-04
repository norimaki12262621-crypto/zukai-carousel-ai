'use client'

import { useState } from 'react'

type CoverTitle = {
  hook: string
  main: string
}

const ACCENTS = [
  { border: 'border-pink-400',   ring: 'ring-pink-400',   badgeBg: 'bg-pink-400',   hookBg: 'bg-pink-50',   hookColor: 'text-pink-600' },
  { border: 'border-rose-400',   ring: 'ring-rose-400',   badgeBg: 'bg-rose-400',   hookBg: 'bg-rose-50',   hookColor: 'text-rose-600' },
  { border: 'border-fuchsia-400',ring: 'ring-fuchsia-400',badgeBg: 'bg-fuchsia-400',hookBg: 'bg-fuchsia-50',hookColor: 'text-fuchsia-600' },
]

function CopyBtn({ text }: { text: string }) {
  const [copied, setCopied] = useState(false)
  const handle = async () => {
    try { await navigator.clipboard.writeText(text) } catch { /* ignore */ }
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }
  return (
    <button
      onClick={(e) => { e.stopPropagation(); handle() }}
      className={`text-xs px-2.5 py-1 rounded-lg border transition-all ${
        copied
          ? 'bg-green-50 border-green-200 text-green-600'
          : 'bg-white border-beige-200 text-gray-400 hover:text-pink-500 hover:border-pink-200'
      }`}
    >
      {copied ? '✓ コピー' : 'コピー'}
    </button>
  )
}

export default function CoverTitleCard({
  titles,
  selectedIndex,
  onSelect,
}: {
  titles: CoverTitle[]
  selectedIndex: number
  onSelect: (i: number) => void
}) {
  if (!titles || titles.length === 0) return null

  return (
    <div className="mb-5">
      <p className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
        <span>🎨</span>
        表紙タイトル案
        <span className="text-xs text-gray-400 font-normal">— クリックで表紙へ反映</span>
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {titles.map((t, i) => {
          const a = ACCENTS[i % ACCENTS.length]
          const isSelected = i === selectedIndex
          return (
            <button
              key={i}
              onClick={() => onSelect(i)}
              className={`text-left w-full bg-white rounded-2xl border-2 p-4 shadow-sm transition-all
                ${isSelected
                  ? `${a.border} ring-2 ${a.ring} ring-offset-1`
                  : 'border-beige-200 hover:border-beige-300'
                }`}
            >
              {/* バッジ行 */}
              <div className="flex items-center justify-between mb-3">
                <span className={`text-xs font-bold text-white px-2 py-0.5 rounded-full flex items-center gap-1 ${a.badgeBg}`}>
                  {isSelected && <span>✓</span>}
                  案{i + 1}
                </span>
                <CopyBtn text={`${t.hook}\n${t.main}`} />
              </div>

              {/* 感情フック */}
              <div className={`${a.hookBg} rounded-xl px-3 py-1.5 mb-2`}>
                <p className={`text-base font-black leading-tight ${a.hookColor}`}>{t.hook}</p>
              </div>

              {/* メインタイトル */}
              <p className="font-bold text-gray-800 text-sm leading-snug px-1">{t.main}</p>
            </button>
          )
        })}
      </div>
    </div>
  )
}
