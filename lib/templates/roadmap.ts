import type { FigureTemplate } from './types'

export const roadmapTemplate: FigureTemplate = {
  '1枚図解': {
    structure: 'STARTからGOALまでを3〜5STEPの縦フローで示す。',
    output: '各STEPは行動、目安時間、到達状態を短く示す。',
    audit: ['STEPが順番に依存している', 'GOALが具体的'],
  },
  'カルーセル': {
    structure: '表紙 → 全体ロードマップ → 1スライド1STEPの詳細 → GOAL。',
    output: '各STEPに行動、目安時間、完了条件、次STEPへの接続を入れる。副業系テーマでは初成果後の分析・改善・継続まで描く。',
    audit: ['全体図と詳細のSTEP数が一致している', '各STEPに完了条件がある', '副業系テーマでは初成果後の改善ループがある'],
  },
}
