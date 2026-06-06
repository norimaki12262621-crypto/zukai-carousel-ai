import type { ThemeKnowledge } from './types'

export function getSideBusinessKnowledge(theme: string): ThemeKnowledge | null {
  if (!/副業|在宅|ライター|動画編集|せどり|スキル販売|クラウドソーシング/.test(theme)) return null

  const candidates = ['目標金額を決める', '作業時間を確保する', '得意分野を選ぶ', '小さく案件を受ける', '実績を残す', '単価を見直す']
  return {
    domain: 'sideBusiness',
    candidates,
    checklistItems: [
      { category: '目標', text: '目標金額を決める' },
      { category: '時間', text: '作業時間を確保する' },
      { category: '分野', text: '得意分野を選ぶ' },
      { category: '初回', text: '小さく案件を受ける' },
    ],
    axes: ['始めやすさ', '初期費用', '収益化速度', '必要スキル'],
  }
}
