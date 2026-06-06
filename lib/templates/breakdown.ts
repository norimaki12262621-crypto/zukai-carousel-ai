import type { FigureTemplate } from './types'

export const breakdownTemplate: FigureTemplate = {
  '1枚図解': {
    structure: '合計を上部に置き、内訳カードを4〜8件で並べる',
    output: '各カードは名称、値、割合、短い補足だけを表示する。大きい項目ほど目立たせる。',
    audit: ['totalLabelとtotalValueがある', 'breakdownItemsが4〜8件ある', '各itemにname/value/ratio/noteがある'],
  },
  'カルーセル': {
    structure: '1枚目で合計、以降は内訳項目を1枚ずつ見せる',
    output: '各スライドは名称、値、割合、短い補足だけに絞る。',
    audit: ['totalLabelとtotalValueがある', 'breakdownItemsが4〜8件ある', 'summaryがある'],
  },
}
