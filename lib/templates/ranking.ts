import type { FigureTemplate } from './types'

export const rankingTemplate: FigureTemplate = {
  '1枚図解': {
    structure: '選ぶ基準を示し、3〜5個の候補を順位順に縦へ並べる。',
    output: '各順位はおすすめ理由、向いている人、注意点で構成する。',
    audit: ['選ぶ基準が明示されている', '各順位におすすめ理由、向いている人、注意点がある'],
  },
  'カルーセル': {
    structure: '表紙 → 選ぶ基準 → 順位一覧 → 1スライド1順位の詳細 → 注意点。',
    output: '詳細ではおすすめ理由、向いている人、注意点を示す。',
    audit: ['一覧と詳細の順位が一致している', '選ぶ基準が一貫している', '各順位におすすめ理由、向いている人、注意点がある'],
  },
}
