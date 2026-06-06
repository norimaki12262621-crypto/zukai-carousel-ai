export type CompareAxisKnowledge = {
  label: string
  a: string
  b: string
}

export type CompareKnowledge = {
  targets: [string, string]
  axes: CompareAxisKnowledge[]
  forA: string
  forB: string
  finalDecision: string
  cta: string
}

const KNOWLEDGE: CompareKnowledge[] = [
  {
    targets: ['NISA', 'iDeCo'],
    axes: [
      { label: '引き出しやすさ', a: '○', b: '×' },
      { label: '節税効果', a: '○', b: '◎' },
      { label: '始めやすさ', a: '○', b: '△' },
      { label: '老後資金向き', a: '○', b: '◎' },
      { label: '自由度', a: '◎', b: '△' },
    ],
    forA: '迷ったらまずNISAから始めたい人向け',
    forB: '老後資金と節税を重視する人向け',
    finalDecision: '迷ったらNISAから。余裕があればiDeCoも併用',
    cta: '今選ぶならどっち？',
  },
  {
    targets: ['オルカン', 'S&P500'],
    axes: [
      { label: 'リスク', a: '○', b: '△' },
      { label: '期待リターン', a: '○', b: '◎' },
      { label: '分散性', a: '◎', b: '○' },
      { label: '長期の続けやすさ', a: '◎', b: '○' },
      { label: '迷いにくさ', a: '◎', b: '○' },
    ],
    forA: '世界分散で安心して続けたい人向け',
    forB: '米国成長に寄せて攻めたい人向け',
    finalDecision: '迷ったらオルカン。米国に強く賭けたいならS&P500',
    cta: 'あなたはどっち派？',
  },
  {
    targets: ['Instagram', 'TikTok'],
    axes: [
      { label: '世界観づくり', a: '◎', b: '○' },
      { label: '拡散力', a: '○', b: '◎' },
      { label: '信頼形成', a: '◎', b: '△' },
      { label: '短期で伸びる可能性', a: '△', b: '◎' },
      { label: '商品導線の作りやすさ', a: '◎', b: '○' },
    ],
    forA: '世界観と信頼で見せたい人向け',
    forB: '拡散と認知を狙いたい人向け',
    finalDecision: '信頼づくりはInstagram、認知拡大はTikTok',
    cta: 'Instagram派？TikTok派？',
  },
  {
    targets: ['副業', '本業'],
    axes: [
      { label: '収入の安定性', a: '△', b: '◎' },
      { label: '始めやすさ', a: '○', b: '△' },
      { label: '伸びしろ', a: '◎', b: '○' },
      { label: '時間の自由度', a: '○', b: '△' },
      { label: '責任範囲', a: '○', b: '△' },
    ],
    forA: '小さく始めて収入源を増やしたい人向け',
    forB: '安定収入とキャリアを重視する人向け',
    finalDecision: '安定は本業、伸びしろは副業。最初は両立がおすすめ',
    cta: '本業派？副業派？',
  },
  {
    targets: ['電子申請', '窓口申請'],
    axes: [
      { label: '移動の少なさ', a: '◎', b: '△' },
      { label: '対面確認', a: '△', b: '◎' },
      { label: '待ち時間', a: '○', b: '△' },
      { label: '入力ミスの気づきやすさ', a: '△', b: '○' },
      { label: '時間の自由度', a: '◎', b: '△' },
    ],
    forA: '自宅で早めに済ませたい人向け',
    forB: '対面で確認しながら進めたい人向け',
    finalDecision: '慣れているなら電子申請。不安が強いなら窓口申請',
    cta: 'あなたならどちらを選ぶ？',
  },
]

function normalize(value: string): string {
  return value
    .replace(/\s+/g, '')
    .replace(/の違い|違い|比較|選び方/g, '')
    .toLowerCase()
}

export function findCompareKnowledge(theme: string, a: string, b: string): CompareKnowledge | undefined {
  const haystack = normalize(`${theme} ${a} ${b}`)
  return KNOWLEDGE.find((item) => item.targets.every((target) => haystack.includes(normalize(target))))
}
