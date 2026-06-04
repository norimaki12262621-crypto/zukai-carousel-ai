import type { FigureTemplate } from './types'

export const ngokTemplate: FigureTemplate = {
  '1枚図解': {
    structure: '左にNG、右にOKを並べた対比図。中央に変換矢印を置く。',
    output: 'NGとOKを3組までに絞り、それぞれ理由を1行で示す。',
    audit: ['NGとOKが対応している', '改善理由が短く明確'],
  },
  'カルーセル': {
    structure: '表紙 → NG一覧 → 1スライド1つのNG→OK改善 → まとめ。',
    output: '各スライドでNG、原因、OK、改善効果を示す。',
    audit: ['各NGに具体的なOK案がある', '改善効果が説明されている'],
  },
}
