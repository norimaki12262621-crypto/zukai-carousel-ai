type Slide = {
  page: number
  type?: 'cover' | 'content' | 'summary'
  title: string
  content: string
}

type CoverTitle = {
  hook: string
  main: string
}

const CONTENT_BADGE_COLORS = [
  '#F472B6',
  '#FB7185',
  '#E879F9',
  '#A78BFA',
  '#60A5FA',
  '#34D399',
  '#FBBF24',
]

const POST_TYPE_ICONS: Record<string, string> = {
  比較型: '⚖️',
  ランキング型: '🏆',
  解説型: '📖',
  手順型: '📋',
  診断型: '🔍',
}

// ─── 表紙カード ───────────────────────────────────────────────────────────────

function CoverCard({
  slide,
  postType,
  selectedTitle,
}: {
  slide: Slide
  postType?: string
  selectedTitle?: CoverTitle | null
}) {
  const icon = postType ? (POST_TYPE_ICONS[postType] ?? '✨') : '✨'
  const hook = selectedTitle?.hook ?? null
  const mainTitle = selectedTitle ? selectedTitle.main : slide.title
  const subtitle = selectedTitle ? null : slide.content

  return (
    <div className="col-span-1 sm:col-span-2 bg-gradient-to-br from-pink-400 via-pink-500 to-rose-400 rounded-2xl p-6 shadow-lg text-white relative overflow-hidden">
      {/* 背景装飾 */}
      <div className="absolute top-3 right-5 text-white/10 text-7xl font-black select-none pointer-events-none">
        1
      </div>
      <div className="absolute bottom-0 right-0 w-24 h-24 rounded-full bg-white/5 -mr-6 -mb-6 pointer-events-none" />

      <div className="relative">
        {/* タグ行 */}
        <div className="flex items-center gap-2 mb-4">
          <span className="text-xs font-semibold bg-white/20 px-2.5 py-0.5 rounded-full">
            表紙
          </span>
          <span className="text-lg">{icon}</span>
        </div>

        {/* 感情フック（上段） */}
        {hook ? (
          <div className="inline-block bg-white/25 backdrop-blur-sm rounded-xl px-4 py-1.5 mb-3">
            <p className="text-white font-black text-lg leading-tight tracking-wide">{hook}</p>
          </div>
        ) : null}

        {/* メインタイトル（下段） */}
        <h3 className="text-xl sm:text-2xl font-bold leading-snug">
          {mainTitle}
        </h3>

        {/* サブタイトル（タイトル案未選択時のみ） */}
        {subtitle && (
          <p className="mt-2 text-pink-100 text-sm leading-relaxed">{subtitle}</p>
        )}
      </div>
    </div>
  )
}

// ─── まとめカード ─────────────────────────────────────────────────────────────

function SummaryCard({ slide }: { slide: Slide }) {
  return (
    <div className="col-span-1 sm:col-span-2 bg-gradient-to-br from-beige-100 to-beige-50 border-2 border-pink-200 rounded-2xl p-5 shadow-sm relative overflow-hidden">
      <div className="absolute top-3 right-4 text-pink-200 text-5xl font-black select-none pointer-events-none">
        {slide.page}
      </div>
      <div className="relative">
        <div className="flex items-center gap-2 mb-3">
          <span className="text-xs font-semibold bg-pink-100 text-pink-600 px-2 py-0.5 rounded-full border border-pink-200">
            まとめ
          </span>
          <span className="text-lg">📌</span>
        </div>
        <h3 className="font-bold text-gray-800 mb-2 text-base leading-snug">{slide.title}</h3>
        <p className="text-gray-600 text-sm leading-relaxed">{slide.content}</p>
      </div>
    </div>
  )
}

// ─── 本文カード ───────────────────────────────────────────────────────────────

function ContentCard({ slide, index }: { slide: Slide; index: number }) {
  const badgeColor = CONTENT_BADGE_COLORS[index % CONTENT_BADGE_COLORS.length]
  return (
    <div className="bg-white rounded-2xl border border-beige-200 p-5 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all">
      <div className="flex items-start gap-3">
        <div
          className="flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold shadow-sm"
          style={{ backgroundColor: badgeColor }}
        >
          {slide.page}
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="font-bold text-gray-800 mb-2 text-sm leading-snug">{slide.title}</h3>
          <p className="text-gray-500 text-sm leading-relaxed">{slide.content}</p>
        </div>
      </div>
    </div>
  )
}

// ─── エクスポート ─────────────────────────────────────────────────────────────

export default function SlideCard({
  slide,
  index,
  postType,
  selectedCoverTitle,
}: {
  slide: Slide
  index: number
  postType?: string
  selectedCoverTitle?: CoverTitle | null
}) {
  if (slide.type === 'cover') {
    return (
      <CoverCard slide={slide} postType={postType} selectedTitle={selectedCoverTitle} />
    )
  }
  if (slide.type === 'summary') return <SummaryCard slide={slide} />
  return <ContentCard slide={slide} index={index} />
}
