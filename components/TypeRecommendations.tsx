'use client'

import { type FigureType } from '@/lib/generatePrompt'

const POST_TYPES: Array<{ type: FigureType; emoji: string; label: string; description: string }> = [
  { type: 'roadmap', emoji: '🚀', label: 'ロードマップ型', description: '収益化までの手順を見せる' },
  { type: 'compare', emoji: '⚖️', label: '比較型', description: '2つの選択肢を比べる' },
  { type: 'checklist', emoji: '✅', label: 'チェックリスト型', description: '準備物・確認項目を整理する' },
  { type: 'revenue', emoji: '💰', label: '収益構造型', description: 'お金が発生する流れを見せる' },
  { type: 'improvement', emoji: '📈', label: '改善ポイント型', description: '伸びない原因と改善策を見せる' },
  { type: 'ngok', emoji: '❌', label: 'NG→OK型', description: 'ダメな例と良い例を並べる' },
  { type: 'ranking', emoji: '🏆', label: 'ランキング型', description: 'おすすめ・人気順で見せる' },
  { type: 'mindmap', emoji: '🧠', label: '全体像マップ型', description: '仕組みや関係性を見せる' },
]

export default function TypeRecommendations({
  selected,
  onSelect,
}: {
  selected: FigureType
  onSelect: (type: FigureType) => void
}) {
  return (
    <div>
      <div className="mb-4">
        <h2 className="text-lg font-black text-[#111827]">投稿タイプを選択</h2>
        <p className="text-sm text-[#6B7280] mt-1">AIの提案を参考に、作りたい図解型を選べます</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {POST_TYPES.map((item) => {
          const isSelected = selected === item.type
          return (
            <button
              key={item.type}
              type="button"
              aria-pressed={isSelected}
              onClick={() => onSelect(item.type)}
              className={`flex items-start gap-3 p-4 rounded-2xl border-2 text-left transition-all ${
                isSelected
                  ? 'border-violet-500 bg-violet-50 shadow-sm'
                  : 'border-[#E5E7EB] bg-white hover:border-violet-200 hover:bg-violet-50/30'
              }`}
            >
              <span className="text-2xl leading-none flex-shrink-0">{item.emoji}</span>
              <span className="min-w-0">
                <span className={`block text-sm font-bold ${isSelected ? 'text-violet-700' : 'text-[#111827]'}`}>
                  {item.label}
                </span>
                <span className={`block text-xs mt-1 leading-relaxed ${isSelected ? 'text-violet-500' : 'text-[#6B7280]'}`}>
                  {item.description}
                </span>
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
