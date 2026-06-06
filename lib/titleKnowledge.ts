import type { FigureType } from './generatePrompt'

type TitleKnowledge = {
  type: FigureType
  match: RegExp
  title: string
}

const TITLE_KNOWLEDGE: TitleKnowledge[] = [
  { type: 'compare', match: /Instagram.*TikTok|TikTok.*Instagram/, title: '迷わず伸びる3軸比較' },
  { type: 'compare', match: /オルカン.*S&P500|S&P500.*オルカン/, title: '3軸で迷わず違いがわかる' },
  { type: 'compare', match: /NISA.*iDeCo|iDeCo.*NISA/, title: '3分で迷わず比較' },

  { type: 'ranking', match: /父の日.*(プレゼント|ギフト)/, title: '父の日5選で後悔防ぐ' },
  { type: 'ranking', match: /母の日.*(プレゼント|ギフト)/, title: '母の日5選で後悔防ぐ' },
  { type: 'ranking', match: /副業.*(ランキング|おすすめ|TOP|選)/, title: '初心者向けおすすめ5選' },
  { type: 'ranking', match: /(AI|ChatGPT|Claude|Gemini|生成AI).*(ランキング|おすすめ|TOP|選)/, title: 'AI5選で迷わず時短' },

  { type: 'roadmap', match: /ブログ.*収益化.*ロードマップ/, title: '5STEPで迷わず収益化' },
  { type: 'roadmap', match: /SNS.*運用.*ロードマップ|Instagram.*運用.*ロードマップ|TikTok.*運用.*ロードマップ/, title: '5STEPで迷わず成果へ' },

  { type: 'mindmap', match: /NISA.*(仕組み|全体像)/, title: '3分でわかるNISA' },
  { type: 'mindmap', match: /生成AI.*仕組み|AI.*仕組み/, title: '図でわかる生成AI' },
]

export function findTitleKnowledge(theme: string, type: FigureType): string | null {
  return TITLE_KNOWLEDGE.find((item) => item.type === type && item.match.test(theme))?.title ?? null
}
