import {
  RECOMMENDED_FORMAT,
  detectCategory,
  detectFigureTypes,
  generatePrompt,
  generateTitleIdeas,
  type FigureType,
  type OutputFormat,
} from '@/lib/generatePrompt'

export type DiagnosisGenre =
  | '副業'
  | 'アフィリエイト'
  | 'SNS運用'
  | '投資'
  | '生活'
  | '手続き'
  | 'ギフト'
  | 'AI活用'

export type DiagnosisCase = {
  genre: DiagnosisGenre
  theme: string
  expectedType: FigureType
  expectedCategoryId: string
  expectedFormat: OutputFormat
}

export type DiagnosisResult = {
  genre: DiagnosisGenre
  theme: string
  expectedType: FigureType
  detectedType: FigureType
  expectedCategoryId: string
  detectedCategoryId: string
  detectedCategoryLabel: string
  expectedFormat: OutputFormat
  detectedFormat: OutputFormat
  titleIdeas: string[]
  checks: {
    typeMatch: boolean
    categoryMatch: boolean
    formatMatch: boolean
    formatSeparated: boolean
    titleTransformed: boolean
    forbiddenWordsAbsent: boolean
    specificationReferenced: boolean
    recurringRevenueRuleApplied: boolean
  }
  passed: boolean
}

export const DIAGNOSIS_THEMES: DiagnosisCase[] = [
  // 副業
  { genre: '副業', theme: '副業を始めるロードマップ', expectedType: 'roadmap', expectedCategoryId: 'sidejob', expectedFormat: 'カルーセル' },
  { genre: '副業', theme: 'ブログ収益化ロードマップ', expectedType: 'roadmap', expectedCategoryId: 'sidejob', expectedFormat: 'カルーセル' },
  { genre: '副業', theme: '副業でやりがちな失敗', expectedType: 'ngok', expectedCategoryId: 'general', expectedFormat: 'カルーセル' },
  { genre: '副業', theme: '副業収益の仕組み', expectedType: 'revenue', expectedCategoryId: 'simple', expectedFormat: 'カルーセル' },
  { genre: '副業', theme: '副業方法おすすめTOP5', expectedType: 'ranking', expectedCategoryId: 'methods', expectedFormat: 'カルーセル' },
  { genre: '副業', theme: '副業に必要なものチェック', expectedType: 'checklist', expectedCategoryId: 'preparation', expectedFormat: '1枚図解' },
  { genre: '副業', theme: '副業 vs 本業の違い', expectedType: 'compare', expectedCategoryId: 'ab', expectedFormat: '1枚図解' },

  // アフィリエイト
  { genre: 'アフィリエイト', theme: '楽天アフィリエイトの売上構造', expectedType: 'revenue', expectedCategoryId: 'simple', expectedFormat: 'カルーセル' },
  { genre: 'アフィリエイト', theme: 'アフィリエイト収益の改善ポイント', expectedType: 'improvement', expectedCategoryId: 'kpi', expectedFormat: 'カルーセル' },
  { genre: 'アフィリエイト', theme: '楽天アフィリエイト vs Amazonアソシエイト', expectedType: 'compare', expectedCategoryId: 'ab', expectedFormat: '1枚図解' },
  { genre: 'アフィリエイト', theme: 'アフィリエイトを始める手順', expectedType: 'roadmap', expectedCategoryId: 'sidejob', expectedFormat: 'カルーセル' },
  { genre: 'アフィリエイト', theme: 'アフィリエイト登録に必要なもの', expectedType: 'checklist', expectedCategoryId: 'procedure', expectedFormat: '1枚図解' },
  { genre: 'アフィリエイト', theme: 'アフィリエイト初心者の失敗例', expectedType: 'ngok', expectedCategoryId: 'general', expectedFormat: 'カルーセル' },

  // SNS運用
  { genre: 'SNS運用', theme: 'SNS投稿でやりがちな失敗', expectedType: 'ngok', expectedCategoryId: 'sns_post', expectedFormat: 'カルーセル' },
  { genre: 'SNS運用', theme: 'Instagramからブログへの導線', expectedType: 'snsflow', expectedCategoryId: 'sns_link', expectedFormat: '1枚図解' },
  { genre: 'SNS運用', theme: 'SNS運用を始めるロードマップ', expectedType: 'roadmap', expectedCategoryId: 'sns', expectedFormat: 'カルーセル' },
  { genre: 'SNS運用', theme: 'SNS集客から購入までの流れ', expectedType: 'snsflow', expectedCategoryId: 'sns_sales', expectedFormat: '1枚図解' },
  { genre: 'SNS運用', theme: 'SNS運用ツールおすすめTOP5', expectedType: 'ranking', expectedCategoryId: 'tools', expectedFormat: 'カルーセル' },
  { genre: 'SNS運用', theme: 'SNS運用の全体像', expectedType: 'mindmap', expectedCategoryId: 'overview', expectedFormat: '1枚図解' },
  { genre: 'SNS運用', theme: 'Instagram vs TikTokの違い', expectedType: 'compare', expectedCategoryId: 'ab', expectedFormat: '1枚図解' },

  // 投資
  { genre: '投資', theme: 'オルカン vs S&P500', expectedType: 'compare', expectedCategoryId: 'ab', expectedFormat: '1枚図解' },
  { genre: '投資', theme: 'NISAの仕組みと全体像', expectedType: 'mindmap', expectedCategoryId: 'overview', expectedFormat: '1枚図解' },
  { genre: '投資', theme: '投資初心者の始め方', expectedType: 'roadmap', expectedCategoryId: 'beginner', expectedFormat: 'カルーセル' },
  { genre: '投資', theme: '投資でやりがちな失敗', expectedType: 'ngok', expectedCategoryId: 'general', expectedFormat: 'カルーセル' },
  { genre: '投資', theme: '投資前に確認するチェックリスト', expectedType: 'checklist', expectedCategoryId: 'preparation', expectedFormat: '1枚図解' },
  { genre: '投資', theme: '投資方法おすすめTOP5', expectedType: 'ranking', expectedCategoryId: 'methods', expectedFormat: 'カルーセル' },

  // 生活
  { genre: '生活', theme: '引っ越し準備チェック', expectedType: 'checklist', expectedCategoryId: 'preparation', expectedFormat: '1枚図解' },
  { genre: '生活', theme: '片付けを始める手順', expectedType: 'roadmap', expectedCategoryId: 'beginner', expectedFormat: 'カルーセル' },
  { genre: '生活', theme: '節約でやりがちな失敗', expectedType: 'ngok', expectedCategoryId: 'general', expectedFormat: 'カルーセル' },
  { genre: '生活', theme: '家計管理の全体像', expectedType: 'mindmap', expectedCategoryId: 'overview', expectedFormat: '1枚図解' },
  { genre: '生活', theme: '電気代プランの選び方比較', expectedType: 'compare', expectedCategoryId: 'choice', expectedFormat: '1枚図解' },
  { genre: '生活', theme: '時短家事方法おすすめTOP5', expectedType: 'ranking', expectedCategoryId: 'methods', expectedFormat: 'カルーセル' },

  // 手続き
  { genre: '手続き', theme: '確定申告に必要なもの', expectedType: 'checklist', expectedCategoryId: 'procedure', expectedFormat: '1枚図解' },
  { genre: '手続き', theme: '転入届の手続き', expectedType: 'checklist', expectedCategoryId: 'procedure', expectedFormat: '1枚図解' },
  { genre: '手続き', theme: '開業届を出す手順', expectedType: 'roadmap', expectedCategoryId: 'beginner', expectedFormat: 'カルーセル' },
  { genre: '手続き', theme: 'マイナンバーカード申請の失敗例', expectedType: 'ngok', expectedCategoryId: 'general', expectedFormat: 'カルーセル' },
  { genre: '手続き', theme: '電子申請 vs 窓口申請', expectedType: 'compare', expectedCategoryId: 'ab', expectedFormat: '1枚図解' },
  { genre: '手続き', theme: '確定申告の仕組みと全体像', expectedType: 'mindmap', expectedCategoryId: 'overview', expectedFormat: '1枚図解' },

  // ギフト
  { genre: 'ギフト', theme: '父の日ギフトおすすめTOP5', expectedType: 'ranking', expectedCategoryId: 'gifts', expectedFormat: 'カルーセル' },
  { genre: 'ギフト', theme: '母の日プレゼント人気ランキング', expectedType: 'ranking', expectedCategoryId: 'gifts', expectedFormat: 'カルーセル' },
  { genre: 'ギフト', theme: '出産祝いギフトの選び方', expectedType: 'compare', expectedCategoryId: 'choice', expectedFormat: '1枚図解' },
  { genre: 'ギフト', theme: 'ギフト選びでやりがちな失敗', expectedType: 'ngok', expectedCategoryId: 'general', expectedFormat: 'カルーセル' },
  { genre: 'ギフト', theme: '誕生日プレゼント準備チェック', expectedType: 'checklist', expectedCategoryId: 'preparation', expectedFormat: '1枚図解' },
  { genre: 'ギフト', theme: 'ギフト市場の変遷タイムライン', expectedType: 'timeline', expectedCategoryId: 'history', expectedFormat: '1枚図解' },

  // AI活用
  { genre: 'AI活用', theme: '生成AIを始めるロードマップ', expectedType: 'roadmap', expectedCategoryId: 'beginner', expectedFormat: 'カルーセル' },
  { genre: 'AI活用', theme: 'ChatGPT vs Geminiの違い', expectedType: 'compare', expectedCategoryId: 'ab', expectedFormat: '1枚図解' },
  { genre: 'AI活用', theme: 'AI活用でやりがちな失敗', expectedType: 'ngok', expectedCategoryId: 'general', expectedFormat: 'カルーセル' },
  { genre: 'AI活用', theme: 'AIツールおすすめTOP5', expectedType: 'ranking', expectedCategoryId: 'tools', expectedFormat: 'カルーセル' },
  { genre: 'AI活用', theme: '生成AIの仕組みと全体像', expectedType: 'mindmap', expectedCategoryId: 'overview', expectedFormat: '1枚図解' },
  { genre: 'AI活用', theme: 'AI導入前に必要なものチェック', expectedType: 'checklist', expectedCategoryId: 'preparation', expectedFormat: '1枚図解' },
]

export function diagnoseThemes(cases: DiagnosisCase[] = DIAGNOSIS_THEMES): DiagnosisResult[] {
  return cases.map(({ genre, theme, expectedType, expectedCategoryId, expectedFormat }) => {
    const detectedType = detectFigureTypes(theme)[0].type
    const category = detectCategory(theme, detectedType)
    const detectedFormat = RECOMMENDED_FORMAT[detectedType]
    const prompt = generatePrompt({ theme, figureType: detectedType, outputFormat: detectedFormat })
    const titleIdeas = generateTitleIdeas(theme, detectedType)
    const formatSeparated = detectedFormat === '1枚図解'
      ? !/スライド1（表紙）|スライド2（全体像）|最終スライド（まとめ/.test(prompt)
      : /スライド1（表紙）/.test(prompt)
    const specificationTypes: FigureType[] = ['roadmap', 'checklist', 'compare', 'revenue', 'improvement', 'timeline', 'ranking']
    const recurringRevenueRoadmap = detectedType === 'roadmap' && /副業|アフィリエイト|SNS運用|ブログ収益化|ブログ収益|収益化/.test(theme)
    const checks = {
      typeMatch: detectedType === expectedType,
      categoryMatch: category.id === expectedCategoryId,
      formatMatch: detectedFormat === expectedFormat,
      formatSeparated,
      titleTransformed: titleIdeas.length === 3 && titleIdeas.every((title) => title !== theme && title.length > 0),
      forbiddenWordsAbsent: !/保存率予測|バズり予測|[SABC]評価/.test(prompt),
      specificationReferenced: specificationTypes.includes(detectedType)
        ? /【参照必須：.+完成仕様】/.test(prompt)
          && /【必須構成】/.test(prompt)
          && /【禁止事項】/.test(prompt)
          && /【出力例】/.test(prompt)
          && /【自己監査】/.test(prompt)
        : true,
      recurringRevenueRuleApplied: recurringRevenueRoadmap
        ? /【副業向けロードマップ追加ルール】/.test(prompt) && /分析/.test(prompt) && /改善/.test(prompt) && /継続/.test(prompt)
        : !/【副業向けロードマップ追加ルール】/.test(prompt),
    }
    return {
      genre,
      theme,
      expectedType,
      detectedType,
      expectedCategoryId,
      detectedCategoryId: category.id,
      detectedCategoryLabel: category.label,
      expectedFormat,
      detectedFormat,
      titleIdeas,
      checks,
      passed: Object.values(checks).every(Boolean),
    }
  })
}
