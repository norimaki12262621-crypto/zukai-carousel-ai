import type { ThemeKnowledge } from './types'

export function getSnsKnowledge(theme: string): ThemeKnowledge | null {
  if (!/SNS|Instagram|TikTok|X|YouTube|投稿|フォロワー|プロフィール|発信/.test(theme)) return null

  const candidates = ['発信テーマを決める', '届ける相手を決める', 'プロフィールを整える', '投稿頻度を決める', '反応を見て改善する']
  return {
    domain: 'sns',
    candidates,
    checklistItems: [
      { category: 'テーマ', text: '発信テーマを決める' },
      { category: '相手', text: '届ける相手を決める' },
      { category: 'プロフィール', text: 'プロフィールを整える' },
      { category: '頻度', text: '投稿頻度を決める' },
    ],
    axes: ['拡散力', '関係性', '継続しやすさ', '分析しやすさ'],
  }
}
