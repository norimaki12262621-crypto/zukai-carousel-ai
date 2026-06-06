import type { ThemeKnowledge } from './types'

export function getBlogKnowledge(theme: string): ThemeKnowledge | null {
  if (!/ブログ|アフィリエイト|記事|SEO|ASP/.test(theme)) return null

  const candidates = ['ジャンルを決める', 'ASPに登録する', 'キーワードを選ぶ', '記事を書く', '集客導線を作る', '収益記事を改善する']
  return {
    domain: 'blog',
    candidates,
    checklistItems: [
      { category: 'ジャンル', text: 'ジャンルを決める' },
      { category: 'ASP', text: 'ASPに登録する' },
      { category: 'キーワード', text: 'キーワードを選ぶ' },
      { category: '記事', text: '記事を書く' },
    ],
    axes: ['始めやすさ', '収益性', '継続コスト', '集客導線'],
  }
}
