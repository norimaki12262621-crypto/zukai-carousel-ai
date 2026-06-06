import type { ThemeKnowledge } from './types'

export function getInvestmentKnowledge(theme: string): ThemeKnowledge | null {
  if (!/NISA|iDeCo|投資|オルカン|S&P500|NASDAQ|ETF|株|債券|積立/.test(theme)) return null

  if (/NISA/.test(theme) && /おすすめ|ランキング|選|TOP|Top|top/.test(theme)) {
    const candidates = ['オルカン', 'S&P500', 'NASDAQ100', '高配当ETF', '先進国株式']
    return {
      domain: 'investment',
      candidates,
      axes: ['リスク', '期待リターン', '分散性', '長期の続けやすさ'],
    }
  }

  if (/NISA/.test(theme)) {
    const candidates = ['非課税枠を理解する', '投資目的を決める', '商品を選ぶ', '積立額を決める', '長期運用を前提にする']
    return {
      domain: 'investment',
      candidates,
      checklistItems: [
        { category: '制度', text: '非課税枠を理解する' },
        { category: '目的', text: '投資目的を決める' },
        { category: '商品', text: '商品を選ぶ' },
        { category: '積立', text: '積立額を決める' },
      ],
      axes: ['非課税枠', '引き出しやすさ', '商品選び', '運用期間'],
    }
  }

  const candidates = ['目的を決める', 'リスク許容度を知る', '分散投資を考える', '手数料を見る', '長期で続ける']
  return { domain: 'investment', candidates, axes: ['リスク', '手数料', '分散性', '続けやすさ'] }
}
