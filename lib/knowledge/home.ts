import type { ThemeKnowledge } from './types'

export function getHomeKnowledge(theme: string): ThemeKnowledge | null {
  if (!/部屋|収納|インテリア|家具|片付け|掃除|暮らし|家事/.test(theme)) return null

  if (/広く見える|広く使う|狭い部屋|ワンルーム/.test(theme)) {
    const candidates = ['家具を低くする', '床を見せる', '色数を減らす', '鏡を使う', '収納を隠す', '縦を強調する', '照明を明るくする']
    return {
      domain: 'home',
      candidates,
      checklistItems: [
        { category: '家具', text: '家具を低くする' },
        { category: '床面', text: '床を見せる' },
        { category: '配色', text: '色数を減らす' },
        { category: '光', text: '照明を明るくする' },
      ],
      axes: ['圧迫感', '床の見え方', '色数', '光の入り方'],
    }
  }

  if (/収納|片付け/.test(theme)) {
    const candidates = ['定位置を決める', '使う頻度で分ける', '見える量を減らす', '同じ箱で揃える', '床置きをなくす']
    return {
      domain: 'home',
      candidates,
      checklistItems: [
        { category: '定位置', text: '定位置を決める' },
        { category: '頻度', text: '使う頻度で分ける' },
        { category: '見た目', text: '見える量を減らす' },
        { category: '床', text: '床置きをなくす' },
      ],
    }
  }

  const candidates = ['置く場所を決める', '使う物だけ残す', '見える量を減らす', '動線を空ける', '明るさを整える']
  return { domain: 'home', candidates }
}
