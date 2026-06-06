import { buildSlotPrompt } from '@/lib/slotSchemas'

import { generateSlots } from '@/lib/slotGenerator'
import { findTitleKnowledge } from '@/lib/titleKnowledge'
import { explainStructure, scoreStructure, type StructureKind } from './structureScorer'

export type FigureType =
  | 'compare'
  | 'checklist'
  | 'ngok'
  | 'mindmap'
  | 'breakdown'
  | 'roadmap'
  | 'ranking'
  | 'revenue'
  | 'snsflow'
  | 'improvement'
  | 'timeline'

export type OutputFormat = 'カルーセル' | '1枚図解'

export type FormData = {
  theme: string
  figureType?: FigureType | 'auto'
  type?: FigureType | 'auto'
  outputFormat?: OutputFormat
  categoryId?: string
}

export type TemplateCategory = {
  id: string
  label: string
  keywords: string[]
  promptHint: string
}

export type TypeRecommendation = {
  type: FigureType
  label: string
  emoji: string
  reason: string
}

export const FIGURE_TYPE_META: Record<FigureType, { label: string; emoji: string; desc: string }> = {
  compare: { label: '比較型', emoji: '⚖️', desc: '2つの選択肢を比べる' },
  checklist: { label: 'チェックリスト型', emoji: '✅', desc: '準備物・確認項目を整理する' },
  ngok: { label: 'NG→OK型', emoji: '❌', desc: 'ダメな例と良い例を並べる' },
  mindmap: { label: '全体像マップ型', emoji: '🧠', desc: '仕組みや関係性を見せる' },
  breakdown: { label: '内訳図型', emoji: '🧩', desc: '費用や割合の内訳を見せる' },
  roadmap: { label: 'ロードマップ型', emoji: '🚀', desc: '収益化までの手順を見せる' },
  ranking: { label: 'ランキング型', emoji: '🏆', desc: 'おすすめ・人気順で見せる' },
  revenue: { label: '収益構造型', emoji: '💰', desc: 'お金が発生する流れを見せる' },
  snsflow: { label: '導線図型', emoji: '🔗', desc: '投稿から購入までの流れを見せる' },
  improvement: { label: '改善ポイント型', emoji: '📈', desc: '伸びない原因と改善策を見せる' },
  timeline: { label: 'タイムライン型', emoji: '🗓️', desc: '期限つき行動表を見せる' },
}

export const RECOMMENDED_FORMAT: Record<FigureType, OutputFormat> = {
  compare: '1枚図解',
  checklist: '1枚図解',
  ngok: 'カルーセル',
  mindmap: '1枚図解',
  breakdown: '1枚図解',
  roadmap: 'カルーセル',
  ranking: 'カルーセル',
  revenue: 'カルーセル',
  snsflow: '1枚図解',
  improvement: 'カルーセル',
  timeline: '1枚図解',
}

const defaultCategories = (label: string): TemplateCategory[] => [
  { id: 'default', label, keywords: [], promptHint: `${label}として見やすく整理する` },
]

export const TEMPLATE_CATEGORIES: Record<FigureType, TemplateCategory[]> = {
  compare: defaultCategories('比較'),
  checklist: defaultCategories('確認'),
  ngok: defaultCategories('NG改善'),
  mindmap: defaultCategories('全体像'),
  breakdown: defaultCategories('内訳'),
  roadmap: defaultCategories('手順'),
  ranking: defaultCategories('ランキング'),
  revenue: defaultCategories('収益構造'),
  snsflow: defaultCategories('SNS導線'),
  improvement: defaultCategories('改善'),
  timeline: defaultCategories('行動計画'),
}

const TYPE_PRIORITY: FigureType[] = ['checklist', 'ngok', 'roadmap', 'compare', 'ranking', 'improvement', 'revenue', 'snsflow', 'breakdown', 'mindmap', 'timeline']

const rules: Record<FigureType, { strong: RegExp; reason: string }> = {
  checklist: { strong: /シャドウバン|チェック|確認|確認事項|注意事項|違反|NG|やってはいけない|ミス|見直し|漏れ|準備|必須項目|必要なもの|手続き|申請|登録/, reason: '漏れ防止の確認項目として整理できるため' },
  ngok: { strong: /やりがちな失敗|失敗例|NG|ダメ|改善例/, reason: '失敗と改善を対比できるため' },
  roadmap: { strong: /ロードマップ|始め方|手順|ステップ|始める|進め方|入門/, reason: '行動の順番とゴールを示せるため' },
  compare: { strong: /vs|VS|比較|違い|どっち|選び方/, reason: '選択肢の違いを整理できるため' },
  ranking: { strong: /TOP|ランキング|おすすめ|人気|ベスト|選/, reason: '優先順位を示せるため' },
  revenue: { strong: /収益|収益化|売上|報酬|アフィリ|副業|仕組み|構造|マネタイズ/, reason: '収益までの流れを分解できるため' },
  improvement: { strong: /改善ポイント|改善策|KPI|クリック率|成約率|効率化|伸びない|改善/, reason: '原因と改善策を対応させられるため' },
  snsflow: { strong: /SNS.*導線|Instagram.*ブログ|投稿.*購入|集客.*購入|プロフィール|リンク|商品ページ/, reason: 'SNS上の移動経路を可視化できるため' },
  mindmap: { strong: /全体像|仕組み|概要|要素|分類/, reason: '複数要素の関係を一目で見せられるため' },
  breakdown: { strong: /内訳|割合|コスト|支出|構成比|費用|年間|月額|流入元/, reason: '費用や構成比を内訳として整理できるため' },
  timeline: { strong: /タイムライン|スケジュール|日程|年間|30日|7日|期限|前日|当日/, reason: '期限つきの行動表にできるため' },
}

export function detectFigureTypes(theme: string): TypeRecommendation[] {
  const hasCompareIntent = /vs|VS|比較|違い/.test(theme)
  const hasRoadmapIntent = /ロードマップ|始め方|手順|ステップ|始める|進め方|入門/.test(theme)
  const hasOverviewIntent = /仕組み|全体像/.test(theme)
  const hasRevenueIntent = /収益|収益化|売上構造|収益構造|報酬|マネタイズ/.test(theme)
  const ranked = TYPE_PRIORITY.map((type, index) => {
    let hit = rules[type].strong.test(theme) ? 10 : 0
    if (type === 'compare' && hasCompareIntent) hit += 50
    if (type === 'checklist' && hasCompareIntent) hit -= 30
    if (type === 'roadmap' && hasRoadmapIntent) hit += 50
    if (type === 'mindmap' && hasOverviewIntent && !hasRevenueIntent) hit += 50
    if (type === 'breakdown' && /内訳|割合|コスト|支出|構成比|費用|年間|月額|流入元/.test(theme)) hit += 50
    if (type === 'revenue' && hasOverviewIntent && !hasRevenueIntent) hit -= 30
    if (type === 'revenue' && hasRevenueIntent) hit += 30
    if (type === 'checklist' && /SNS投稿でやりがちな失敗/.test(theme)) hit -= 20
    if (type === 'ngok' && /やりがちな失敗|失敗例/.test(theme)) hit += 50
    if (type === 'improvement' && /改善ポイント|改善策|KPI|クリック率|成約率|伸びない|改善/.test(theme)) hit += 50
    if (type === 'revenue' && /改善ポイント|改善策|KPI|クリック率|成約率/.test(theme)) hit -= 30
    if (type === 'snsflow' && /シャドウバン|やってはいけない|違反|チェック|確認/.test(theme)) hit -= 30
    return { type, hit, index }
  }).sort((a, b) => b.hit - a.hit || a.index - b.index)

  return ranked.map(({ type }) => ({ type, label: FIGURE_TYPE_META[type].label, emoji: FIGURE_TYPE_META[type].emoji, reason: rules[type].reason }))
}

export function detectCategory(_theme: string, figureType: FigureType): TemplateCategory {
  return TEMPLATE_CATEGORIES[figureType][0]
}

export function generateTitleIdeas(theme: string, type: FigureType): string[] {
  const titles: Record<FigureType, string[]> = {
    compare: ['迷わない選び方3軸', '後悔しない比較表', '違いがわかる比較'],
    checklist: ['見落とさない確認4つ', '投稿前チェック4項目', '忘れず準備チェック'],
    ngok: ['3NGで失敗防ぐ', '5つの失敗を防ぐ', '迷わず直すNG'],
    mindmap: ['迷わずわかる5要素', '全体像が見える6項目', '仕組みがわかる7分類'],
    breakdown: ['内訳がわかる費用表', '割合で見る構成比', '大きい項目がわかる内訳'],
    roadmap: ['5STEPで迷わず成果へ', '3STEPで最短成果', '7日で迷わず進む'],
    ranking: ['迷わずわかる5選', '5選で後悔を防ぐ', '目的別5おすすめ'],
    revenue: ['迷わず収益5構造', '売上が生まれる5流れ', '収益化まで5STEP'],
    snsflow: ['迷わず3STEP成果', '5導線で成果へ', '4ステップで購入'],
    improvement: ['見落とす改善5選', '伸びない原因3つ', '9割が見落とす改善'],
    timeline: ['30日で迷わず準備', '7日で忘れず完了', '期限ミス防ぐ計画'],
  }
  const knowledgeTitle = findTitleKnowledge(theme, type)
  return knowledgeTitle ? [knowledgeTitle, ...titles[type].filter((title) => title !== knowledgeTitle).slice(0, 2)] : titles[type]
}

export function structureToFigureType(structure: StructureKind, theme: string): FigureType {
  if (structure === 'COMPARE') return 'compare'
  if (structure === 'RANKING') return 'ranking'
  if (structure === 'CHECKLIST') return 'checklist'
  if (structure === 'ROADMAP') return 'roadmap'
  if (structure === 'FLOW') return /収益|収益化|売上|報酬|アフィリ|マネタイズ/.test(theme) ? 'revenue' : 'snsflow'
  if (structure === 'BREAKDOWN') return 'breakdown'
  if (structure === 'MINDMAP') return 'mindmap'
  return 'timeline'
}

export function generatePrompt({ theme, figureType: inputFigureType, type: inputTypeAlias, outputFormat, categoryId }: FormData): string {
  const requestedType = inputFigureType ?? inputTypeAlias ?? 'auto'
  const structureResult = requestedType === 'auto' ? scoreStructure(theme) : null
  const recommendedStructure = structureResult?.best
  const type: FigureType = recommendedStructure ? structureToFigureType(recommendedStructure, theme) : requestedType as FigureType
  const resolvedOutputFormat = outputFormat ?? RECOMMENDED_FORMAT[type]
  const category = categoryId
    ? TEMPLATE_CATEGORIES[type].find((item) => item.id === categoryId) ?? detectCategory(theme, type)
    : detectCategory(theme, type)
  const titles = generateTitleIdeas(theme, type)
  const meta = FIGURE_TYPE_META[type]
  const generatedSlots = generateSlots(theme, type)
  const slotPrompt = buildSlotPrompt(
    theme,
    type,
    resolvedOutputFormat,
    category.label,
    meta.label,
    meta.emoji,
    titles,
    generatedSlots.slotText,
    recommendedStructure,
    recommendedStructure ? explainStructure(theme, recommendedStructure) : undefined,
  )
  if (slotPrompt) return slotPrompt

  return `テーマ: ${theme}
図解タイプ: ${meta.emoji} ${meta.label}
カテゴリ: ${category.label}
出力形式: ${resolvedOutputFormat}
${recommendedStructure ? `recommendedStructure: ${recommendedStructure}
reason: ${explainStructure(theme, recommendedStructure)}` : ''}

タイトル案:
1. ${titles[0]}
2. ${titles[1]}
3. ${titles[2]}

構成ルール:
${meta.desc}

内容ルール:
1枚図解は2〜4項目、カルーセルは1スライド1項目。
視線誘導は上から下、または左から右。
CTA: あなたはどう思う？`
}
