import { analyzeThemeKnowledge, type ThemeKnowledge } from './knowledge/index'

export type StructureKind =
  | 'COMPARE'
  | 'RANKING'
  | 'CHECKLIST'
  | 'ROADMAP'
  | 'FLOW'
  | 'BREAKDOWN'
  | 'MINDMAP'
  | 'TIMELINE'

export type StructureScores = Record<StructureKind, number>

export type StructureScoreResult = {
  best: StructureKind
  scores: StructureScores
}

const STRUCTURES: StructureKind[] = [
  'COMPARE',
  'RANKING',
  'CHECKLIST',
  'ROADMAP',
  'FLOW',
  'BREAKDOWN',
  'MINDMAP',
  'TIMELINE',
]

const baseScores = (): StructureScores => ({
  COMPARE: 20,
  RANKING: 20,
  CHECKLIST: 20,
  ROADMAP: 20,
  FLOW: 20,
  BREAKDOWN: 20,
  MINDMAP: 20,
  TIMELINE: 20,
})

function add(scores: StructureScores, structure: StructureKind, value: number) {
  scores[structure] = Math.min(100, scores[structure] + value)
}

function clampScores(scores: StructureScores): StructureScores {
  return Object.fromEntries(
    STRUCTURES.map((structure) => [structure, Math.max(0, Math.min(100, Math.round(scores[structure])))]),
  ) as StructureScores
}

function scoreByTheme(theme: string, scores: StructureScores) {
  if (/vs|VS|比較|違い|どっち|選び方/.test(theme)) {
    add(scores, 'COMPARE', 70)
    add(scores, 'CHECKLIST', 10)
  }

  if (/TOP|ランキング|おすすめ|人気|ベスト|選/.test(theme)) {
    add(scores, 'RANKING', 65)
    add(scores, 'COMPARE', 15)
  }

  if (/チェック|確認|注意事項|違反|ミス|漏れ|準備|必須項目|必要なもの|ルール/.test(theme)) {
    add(scores, 'CHECKLIST', 55)
  }

  if (/ロードマップ|始め方|手順|ステップ|始める|進め方|入門/.test(theme)) {
    add(scores, 'ROADMAP', 65)
    add(scores, 'FLOW', 20)
  }

  if (/流れ|導線|申請|手続き|登録|購入まで|申し込みまで|出産後|退職後|開業届/.test(theme)) {
    add(scores, 'FLOW', 60)
    add(scores, 'CHECKLIST', 20)
    add(scores, 'TIMELINE', 10)
  }

  if (/内訳|コスト|費用|年間|月額|予算|家計|売上構造|収益構造|構造|分解/.test(theme)) {
    add(scores, 'BREAKDOWN', 65)
    add(scores, 'FLOW', 10)
  }

  if (/仕組み|全体像|概要|要素|分類|マップ/.test(theme)) {
    add(scores, 'MINDMAP', 65)
    add(scores, 'BREAKDOWN', 15)
  }

  if (/タイムライン|スケジュール|日程|期限|前日|当日|30日|7日|時系列|歴史|変遷/.test(theme)) {
    add(scores, 'TIMELINE', 65)
    add(scores, 'FLOW', 15)
  }
}

function scoreByKnowledge(knowledge: ThemeKnowledge, scores: StructureScores) {
  if (knowledge.candidates.length >= 5) {
    add(scores, 'CHECKLIST', 20)
    add(scores, 'BREAKDOWN', 15)
  }

  if (knowledge.checklistItems?.length) add(scores, 'CHECKLIST', 20)
  if (knowledge.axes?.length) add(scores, 'COMPARE', 12)

  if (knowledge.domain === 'home') {
    add(scores, 'CHECKLIST', 18)
    add(scores, 'BREAKDOWN', 10)
  }

  if (knowledge.domain === 'investment') {
    add(scores, 'COMPARE', 12)
    add(scores, 'MINDMAP', 10)
  }

  if (knowledge.domain === 'sns' || knowledge.domain === 'blog' || knowledge.domain === 'sideBusiness') {
    add(scores, 'ROADMAP', 10)
    add(scores, 'FLOW', 10)
  }
}

function applyTieBreak(scores: StructureScores, theme: string): StructureKind {
  const priority: StructureKind[] = /仕組み|全体像/.test(theme)
    ? ['MINDMAP', 'BREAKDOWN', 'FLOW', 'CHECKLIST', 'COMPARE', 'ROADMAP', 'RANKING', 'TIMELINE']
    : /手続き|申請|登録|出産後|退職後|開業届/.test(theme)
      ? ['FLOW', 'CHECKLIST', 'TIMELINE', 'ROADMAP', 'BREAKDOWN', 'MINDMAP', 'COMPARE', 'RANKING']
      : ['COMPARE', 'RANKING', 'CHECKLIST', 'ROADMAP', 'FLOW', 'BREAKDOWN', 'MINDMAP', 'TIMELINE']

  return STRUCTURES
    .map((structure) => ({ structure, score: scores[structure], priority: priority.indexOf(structure) }))
    .sort((a, b) => b.score - a.score || a.priority - b.priority)[0].structure
}

export function scoreStructure(theme: string, knowledge: ThemeKnowledge = analyzeThemeKnowledge(theme)): StructureScoreResult {
  const scores = baseScores()
  scoreByTheme(theme, scores)
  scoreByKnowledge(knowledge, scores)

  const normalized = clampScores(scores)
  return {
    best: applyTieBreak(normalized, theme),
    scores: normalized,
  }
}

export function explainStructure(theme: string, structure: StructureKind): string {
  if (structure === 'COMPARE') return '比較・違いのテーマなので比較表が最適'
  if (structure === 'RANKING') return 'おすすめ・順位のテーマなのでランキングが最適'
  if (structure === 'CHECKLIST') return '確認項目やルールを整理するテーマなのでチェックリストが最適'
  if (structure === 'ROADMAP') return '手順や進め方のテーマなのでロードマップが最適'
  if (structure === 'FLOW') return '手続きや導線の流れを追うテーマなのでフロー図が最適'
  if (structure === 'BREAKDOWN') return '内訳・コスト・割合のテーマなので内訳図が最適'
  if (structure === 'MINDMAP') return '仕組みや全体像のテーマなのでマップ型が最適'
  if (structure === 'TIMELINE') return '日程や時系列のテーマなのでタイムラインが最適'
  return `${theme}の構造に合わせて最適な図解型を選択`
}
