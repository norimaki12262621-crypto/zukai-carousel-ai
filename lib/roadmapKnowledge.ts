export type RoadmapStepKnowledge = {
  label: string
  action: string
  time: string
  done: string
}

export type RoadmapKnowledge = {
  match: RegExp
  steps: RoadmapStepKnowledge[]
}

const ROADMAP_KNOWLEDGE: RoadmapKnowledge[] = [
  {
    match: /ブログ.*収益化|ブログ.*ロードマップ/,
    steps: [
      { label: 'ジャンル選定', action: '読者の悩みと収益商品がつながるジャンルを選ぶ', time: '1日', done: '狙う読者とテーマを1文で言える' },
      { label: 'ASP登録', action: 'A8.netなどに登録して紹介できる商品を探す', time: '1日', done: '紹介候補の商品が3つ見つかる' },
      { label: '記事作成', action: '悩み解決から商品紹介につながる記事を書く', time: '2日', done: '紹介リンク入りの記事を公開できる' },
      { label: '集客導線', action: '検索キーワードやSNSから記事へ流す入口を作る', time: '1日', done: '流入元が1つできる' },
      { label: '収益化', action: 'クリックと成約を見て記事と導線を直す', time: '週1回', done: '改善する記事が決まる' },
    ],
  },
  {
    match: /SNS.*運用|Instagram.*運用|TikTok.*運用/,
    steps: [
      { label: 'テーマ決定', action: '誰に何を届けるアカウントか決める', time: '30分', done: '発信テーマを1文で言える' },
      { label: 'プロフ設計', action: '実績・対象者・導線が伝わるプロフィールにする', time: '1日', done: '見た人がフォロー理由を理解できる' },
      { label: '投稿開始', action: '悩み起点の投稿をまず5本出す', time: '1週間', done: '投稿型ごとの反応を見られる' },
      { label: '分析改善', action: 'コメント・クリック・フォロー率を見て型を直す', time: '週1回', done: '伸ばす投稿型が決まる' },
      { label: 'マネタイズ', action: '商品・相談・ブログなどの導線を置く', time: '1日', done: '次の行動先が明確になる' },
    ],
  },
  {
    match: /アフィリエイト/,
    steps: [
      { label: 'ASP登録', action: '主要ASPに登録して案件を見られる状態にする', time: '1日', done: 'ASPにログインできる' },
      { label: '商品選定', action: '読者の悩みと報酬条件が合う商品を選ぶ', time: '1日', done: '紹介商品が1つ決まる' },
      { label: '記事作成', action: '比較・体験・悩み解決の記事を書く', time: '2日', done: '商品につながる記事が公開できる' },
      { label: '集客', action: 'SEOやSNSから記事へ流す入口を作る', time: '1週間', done: 'アクセス元ができる' },
      { label: '成約', action: 'クリック率と申込率を見て訴求を直す', time: '週1回', done: '改善箇所が1つ決まる' },
    ],
  },
  {
    match: /投資|NISA|資産運用|積立/,
    steps: [
      { label: '証券口座', action: '手数料と使いやすさを見て証券口座を開く', time: '1日', done: '口座開設の申込が完了する' },
      { label: 'NISA設定', action: 'NISA口座と積立枠の設定を確認する', time: '30分', done: 'NISAで買える状態になる' },
      { label: '商品選定', action: 'リスクと手数料を見て投資商品を選ぶ', time: '1日', done: '買う商品が1つ決まる' },
      { label: '積立開始', action: '毎月の積立額と引落日を設定する', time: '30分', done: '自動積立が始まる' },
      { label: '継続', action: '半年ごとに配分と生活資金を確認する', time: '半年ごと', done: '売らずに続ける条件が決まる' },
    ],
  },
  {
    match: /生成AI|AI|ChatGPT|Claude|Gemini/,
    steps: [
      { label: 'ツール選定', action: '用途に合うAIツールを1つ選ぶ', time: '30分', done: '使うツールが決まる' },
      { label: '基本操作', action: '指示文・条件指定・出力形式を試す', time: '1時間', done: '基本の入力方法がわかる' },
      { label: '実践利用', action: '実際の作業を1つAIに任せる', time: '1日', done: '使える出力が1つできる' },
      { label: '自動化', action: '繰り返す作業をテンプレ化する', time: '1日', done: '再利用できる指示ができる' },
      { label: '改善', action: '出力の確認と修正ルールを決める', time: '30分', done: '安心して使う流れができる' },
    ],
  },
]

export function findRoadmapKnowledge(theme: string): RoadmapKnowledge | null {
  return ROADMAP_KNOWLEDGE.find((item) => item.match.test(theme)) ?? null
}
