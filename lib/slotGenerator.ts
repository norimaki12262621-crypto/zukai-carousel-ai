import type { FigureType } from './generatePrompt'

export type GeneratedSlots = {
  slotText: string
  names: string[]
  axes: string[]
}

type Domain = 'investment' | 'ai' | 'sns' | 'affiliate' | 'sidejob' | 'life' | 'procedure' | 'gift' | 'career' | 'study' | 'general'

type Step = {
  label: string
  action: string
  time: string
  done: string
}

type Improvement = {
  cause: string
  action: string
  change: string
}

type NgOk = {
  ng: string
  ok: string
  point: string
}

type TimelineItem = {
  period: string
  action: string
  done: string
}

const domainItems: Record<Domain, string[]> = {
  investment: ['オルカン', 'S&P500', 'NASDAQ100', '高配当ETF', '先進国株式'],
  ai: ['ChatGPT', 'Claude', 'Gemini', 'Notion AI', 'Canva AI'],
  sns: ['Canva', 'CapCut', 'Meta Business Suite', 'Notion', 'Google Analytics'],
  affiliate: ['A8.net', 'もしもアフィリエイト', 'バリューコマース', 'afb', 'アクセストレード'],
  sidejob: ['ブログ', 'Webライター', '動画編集', 'SNS運用', 'せどり'],
  life: ['家計簿アプリ', '固定費見直し', '作り置き', '時短家電', '不要品整理'],
  procedure: ['本人確認書類', '申請フォーム', '控え書類', '期限確認', '提出先確認'],
  gift: ['花束', 'スイーツギフト', '実用雑貨', '体験ギフト', 'カタログギフト'],
  career: ['転職サイト', '転職エージェント', '職務経歴書', '面接対策', '年収交渉'],
  study: ['参考書', '動画講座', '過去問', '学習アプリ', 'スクール'],
  general: ['王道プラン', '時短プラン', '低コストプラン', '初心者向けプラン', '継続重視プラン'],
}

const domainAxes: Record<Domain, string[]> = {
  investment: ['リスク', '期待リターン', '分散性', '手数料', '向いている人'],
  ai: ['得意作業', '日本語の自然さ', '資料作成', '連携機能', '無料枠'],
  sns: ['伸ばしやすさ', '編集のしやすさ', '分析機能', '継続コスト', '向いている投稿'],
  affiliate: ['案件数', '報酬単価', '審査の通りやすさ', '初心者向き', '注意点'],
  sidejob: ['始めやすさ', '初期費用', '収益化までの速さ', '必要スキル', '継続しやすさ'],
  life: ['節約効果', '始めやすさ', '手間の少なさ', '続けやすさ', '家族への影響'],
  procedure: ['必要書類', '手続き時間', 'オンライン対応', '期限', 'ミスしやすい点'],
  gift: ['予算', '相手の好み', '実用性', '特別感', '渡しやすさ'],
  career: ['求人数', 'サポート量', '準備の手間', '年収アップ', '向いている人'],
  study: ['費用', '続けやすさ', '理解しやすさ', '質問しやすさ', '成果の出やすさ'],
  general: ['始めやすさ', '費用', '効果', '続けやすさ', '注意点'],
}

function compact(value: string): string {
  return value
    .replace(/^[\s:：・\-]+|[\s:：・\-]+$/g, '')
    .replace(/^(新|おすすめ|人気|初心者向け)/, '')
    .replace(/(の違い|違い|比較|どっち|選び方|おすすめランキング|ランキング|TOP\s*\d+|Top\s*\d+|top\s*\d+)$/i, '')
    .trim()
}

function detectDomain(theme: string): Domain {
  if (/NISA|S&P|NASDAQ|ETF|投資|オルカン|配当|積立|株|信託/.test(theme)) return 'investment'
  if (/AI|ChatGPT|Gemini|Claude|生成/.test(theme)) return 'ai'
  if (/SNS|Instagram|TikTok|投稿|フォロワー|プロフィール/.test(theme)) return 'sns'
  if (/ASP|Amazon|楽天|アフィリ|ブログ.*収益|案件/.test(theme)) return 'affiliate'
  if (/副業|在宅|ブログ|ライター|動画編集|せどり/.test(theme)) return 'sidejob'
  if (/家計|節約|固定費|引っ越し|片付け|生活/.test(theme)) return 'life'
  if (/申請|手続|届|確定申告|書類|登録|窓口|電子/.test(theme)) return 'procedure'
  if (/ギフト|プレゼント|母の日|父の日|誕生日|出産祝い/.test(theme)) return 'gift'
  if (/転職|面接|職務経歴|退職|年収/.test(theme)) return 'career'
  if (/勉強|資格|学習|試験|独学|スクール/.test(theme)) return 'study'
  return 'general'
}

function extractCompareTargets(theme: string, domain: Domain): string[] {
  const match = theme.match(/(.+?)\s*(?:vs|VS|ＶＳ|対)\s*(.+)/)
  if (!match) return domainItems[domain].slice(0, 2)
  const left = compact(match[1])
  const right = compact(match[2])
  return [left, right].filter(Boolean).slice(0, 2)
}

function rankingItems(theme: string, domain: Domain): string[] {
  if (/新NISA|NISA/.test(theme)) return ['オルカン', 'S&P500', 'NASDAQ100', '高配当ETF', '先進国株式']
  if (/ASP/.test(theme)) return ['A8.net', 'もしもアフィリエイト', 'バリューコマース', 'afb', 'アクセストレード']
  return domainItems[domain]
}

function checklistItems(theme: string, domain: Domain): string[] {
  if (/副業/.test(theme)) return ['目標金額を決める', '作業時間を確保する', '初期費用を確認する', '税金の記録を残す']
  if (domain === 'investment') return ['生活防衛資金を分ける', '毎月の積立額を決める', '手数料を確認する', '売らない条件を決める']
  if (domain === 'ai') return ['目的を1つに絞る', '入力データを準備する', '出力形式を指定する', '事実確認を行う']
  if (domain === 'procedure') return ['必要書類をそろえる', '申請期限を確認する', '入力内容を見直す', '控えを保存する']
  if (domain === 'sns') return ['投稿目的を決める', '冒頭1行を磨く', '画像サイズを確認する', 'CTAを入れる']
  return ['目的を決める', '必要なものをそろえる', '期限を確認する', '最後に見直す']
}

function symbolsFor(index: number): [string, string] {
  const pairs: [string, string][] = [['○', '△'], ['△', '○'], ['○', '○'], ['△', '○'], ['○', '△']]
  return pairs[index] ?? ['○', '△']
}

function compareAudience(theme: string, domain: Domain, a: string, b: string): [string, string] {
  if (/副業.*vs|vs.*本業/.test(theme)) return ['小さく始めたい人向け', '安定収入を重視する人向け']
  if (/Instagram.*TikTok|TikTok.*Instagram/.test(theme)) return ['世界観で見せたい人向け', '拡散を狙いたい人向け']
  if (/電子申請.*窓口申請|窓口申請.*電子申請/.test(theme)) return ['自宅で済ませたい人向け', '対面で確認したい人向け']
  if (/ChatGPT.*Gemini|Gemini.*ChatGPT/.test(theme)) return ['文章作成を幅広く任せたい人向け', 'Google連携で調べたい人向け']
  if (/オルカン.*S&P500|S&P500.*オルカン/.test(theme)) return ['世界分散で続けたい人向け', '米国成長に寄せたい人向け']
  if (domain === 'affiliate') return [`${a}は物販を広く扱いたい人向け`, `${b}は購入率を重視したい人向け`]
  if (domain === 'procedure') return [`${a}は手間を減らしたい人向け`, `${b}は不明点を確認したい人向け`]
  if (domain === 'sns') return [`${a}は関係性を深めたい人向け`, `${b}は短期で認知を広げたい人向け`]
  if (domain === 'gift') return [`${a}は相手の好みを重視する人向け`, `${b}は失敗を避けたい人向け`]
  return [`${a}は手軽さを重視する人向け`, `${b}は確実性を重視する人向け`]
}

function roadmapSteps(theme: string, domain: Domain): Step[] {
  if (/ブログ.*収益化|アフィリエイト/.test(theme)) {
    return [
      { label: 'テーマ決定', action: '読者の悩みと発信テーマを決める', time: '30分', done: '狙う読者を1文で言える' },
      { label: '記事設計', action: '検索キーワードと記事構成を作る', time: '1日', done: '見出し案がそろう' },
      { label: '収益記事', action: '商品につながる記事を書く', time: '2日', done: '紹介リンクを置ける' },
      { label: '集客導線', action: 'SNSや内部リンクから記事へ流す', time: '1日', done: '入口が1つできる' },
      { label: '改善', action: 'クリックと成約を見て直す', time: '週1回', done: '直す箇所が決まる' },
    ]
  }
  if (domain === 'sidejob') {
    return [
      { label: '目標設定', action: '月いくら稼ぎたいか決める', time: '30分', done: '目標金額が決まる' },
      { label: '副業選び', action: '時間と得意分野に合う方法を選ぶ', time: '1日', done: '候補が1つに絞れる' },
      { label: '準備', action: '必要な道具と作業時間を確保する', time: '1日', done: '初回作業ができる' },
      { label: '初案件', action: '小さな案件や投稿を1つ出す', time: '3日', done: '実績が1つできる' },
      { label: '継続改善', action: '単価と作業時間を見直す', time: '週1回', done: '次の改善点が決まる' },
    ]
  }
  if (domain === 'ai') {
    return [
      { label: '用途決定', action: 'AIで任せる作業を1つ決める', time: '30分', done: '用途が明確になる' },
      { label: '入力準備', action: '必要な資料や条件をまとめる', time: '30分', done: 'プロンプト素材がそろう' },
      { label: '初回生成', action: '小さく出力して品質を見る', time: '30分', done: '使える出力が出る' },
      { label: '型化', action: 'よかった指示をテンプレ化する', time: '1時間', done: '再利用できる' },
      { label: '確認運用', action: '事実確認と修正手順を決める', time: '30分', done: '安心して使える' },
    ]
  }
  return [
    { label: 'ゴール確認', action: '最終状態を1つ決める', time: '30分', done: 'ゴールを説明できる' },
    { label: '現状整理', action: '足りないものを一覧化する', time: '1日', done: '不足が見える' },
    { label: '初回実行', action: '一番小さい行動から始める', time: '1日', done: '結果を記録する' },
    { label: '見直し', action: 'つまずいた点を直す', time: '30分', done: '改善点が決まる' },
    { label: '継続', action: '次回の予定に落とし込む', time: '週1回', done: '続ける条件が決まる' },
  ]
}

function improvementItems(theme: string, domain: Domain): Improvement[] {
  if (domain === 'investment') {
    return [
      { cause: '銘柄を増やしすぎる', action: '配分と保有期間を先に決める', change: '売買の迷いが減る' },
      { cause: '値動きだけで判断する', action: 'リスク許容度を見直す', change: '下落時も続けやすい' },
      { cause: '手数料を見落とす', action: '低コスト商品を比較する', change: '長期の差が小さくなる' },
    ]
  }
  if (domain === 'life') {
    return [
      { cause: '支出を全部責める', action: '固定費と変動費を分ける', change: '削る場所が見える' },
      { cause: '記録が続かない', action: '週1回だけ見直す', change: '負担が軽くなる' },
      { cause: '目標が曖昧', action: '月の残す金額を決める', change: '判断しやすくなる' },
    ]
  }
  if (domain === 'sns' || /SNS|投稿/.test(theme)) {
    return [
      { cause: '冒頭で悩みが伝わらない', action: '1行目に読者の悩みを書く', change: '読み始めやすくなる' },
      { cause: '保存理由が弱い', action: '後で見返す用途を入れる', change: '保存されやすくなる' },
      { cause: 'CTAが曖昧', action: '次の行動を1つに絞る', change: '反応につながる' },
    ]
  }
  return [
    { cause: '成果を見る場所が曖昧', action: '重要な指標を1つ決める', change: '改善点が見える' },
    { cause: '作業が続かない', action: '小さく試す単位に分ける', change: '継続しやすくなる' },
    { cause: '見直しが遅い', action: '週1回の確認日を決める', change: '早めに直せる' },
  ]
}

function ngokItems(theme: string, domain: Domain): NgOk[] {
  if (domain === 'investment') {
    return [
      { ng: '値上がりだけ見て買う', ok: 'リスクと保有期間を決めてから買う', point: '焦った売買を防ぐ' },
      { ng: '一括で大きく入れる', ok: '積立額を決めて分散する', point: '下落時の不安を減らす' },
      { ng: '話題の商品に飛びつく', ok: '手数料と分散性を確認する', point: '長期で続けやすい' },
    ]
  }
  if (domain === 'gift') {
    return [
      { ng: '自分の好みで選ぶ', ok: '相手の生活と好みから選ぶ', point: '外しにくくなる' },
      { ng: '直前に探し始める', ok: '渡す日から逆算して準備する', point: '品切れを防ぐ' },
      { ng: '値段だけで決める', ok: '使う場面まで考える', point: '印象に残りやすい' },
    ]
  }
  if (domain === 'sns') {
    return [
      { ng: '言いたいことを詰め込む', ok: '1投稿1メッセージに絞る', point: '最後まで読まれやすい' },
      { ng: '冒頭が説明から始まる', ok: '読者の悩みから始める', point: 'スクロールを止める' },
      { ng: '保存理由がない', ok: '見返す場面を入れる', point: '保存につながる' },
    ]
  }
  return [
    { ng: '目的を決めずに始める', ok: '避けたい失敗を先に決める', point: '判断がぶれにくい' },
    { ng: '情報を集め続ける', ok: 'まず1回試して記録する', point: '改善に進める' },
    { ng: '次の行動が曖昧', ok: '今日やる1つを決める', point: '行動につながる' },
  ]
}

function timelineItems(theme: string, domain: Domain): TimelineItem[] {
  if (/市場|変遷|歴史/.test(theme)) {
    return [
      { period: '導入期', action: '市場が生まれた背景を確認', done: '始まりがわかる' },
      { period: '拡大期', action: '利用者や商品が増えた理由を見る', done: '伸びた要因がわかる' },
      { period: '現在', action: '今の選び方と注意点を整理', done: '今後の判断軸が持てる' },
    ]
  }
  if (domain === 'sns' || /収益化|運用/.test(theme)) {
    return [
      { period: '1週目', action: 'テーマと投稿型を決める', done: '投稿の軸ができる' },
      { period: '2週目', action: '反応が出た投稿を見直す', done: '伸ばす型が見える' },
      { period: '1ヶ月目', action: '導線とCTAを整える', done: '次の行動につながる' },
    ]
  }
  if (domain === 'gift' || domain === 'procedure') {
    return [
      { period: '30日前', action: '必要項目と予算を決める', done: '準備範囲が決まる' },
      { period: '7日前', action: '購入や申請を済ませる', done: '主要項目が完了' },
      { period: '前日', action: '控えと持ち物を確認する', done: '漏れがない' },
    ]
  }
  return [
    { period: '開始前', action: '目的と必要項目を確認', done: 'やることが見える' },
    { period: '実行中', action: '進み具合を記録する', done: '遅れに気づける' },
    { period: '完了前', action: '最終確認する', done: '抜け漏れを防げる' },
  ]
}

function mindmapBranches(theme: string, domain: Domain): string[] {
  if (/NISA/.test(theme)) return ['制度の目的', '投資枠', '商品選び', '運用期間', '注意点']
  if (/生成AI|AI/.test(theme)) return ['入力内容', '生成結果', '確認作業', '活用場面', '注意点']
  if (/SNS/.test(theme)) return ['発信テーマ', '投稿設計', 'プロフィール', '導線', '分析改善']
  if (/家計/.test(theme)) return ['収入', '固定費', '変動費', '貯蓄目標', '見直し日']
  if (domain === 'investment') return ['目的', '商品', '積立額', 'リスク', '見直し']
  return ['目的', '主要要素', '流れ', '注意点', '次の行動']
}

export function generateSlots(theme: string, type: FigureType): GeneratedSlots {
  const domain = detectDomain(theme)
  const axes = domainAxes[domain].slice(0, type === 'compare' ? 5 : 4)
  const items = rankingItems(theme, domain)

  if (type === 'compare') {
    const [a, b] = extractCompareTargets(theme, domain)
    const [forA, forB] = compareAudience(theme, domain, a, b)
    return {
      names: [a, b],
      axes,
      slotText: `compareTargets:
- A: ${a}
- B: ${b}
axes:
${axes.map((axis) => `- ${axis}`).join('\n')}
table:
| 比較軸 | ${a} | ${b} |
${axes.slice(0, 4).map((axis, index) => {
  const [left, right] = symbolsFor(index)
  return `| ${axis} | ${left} | ${right} |`
}).join('\n')}
forA: ${forA}
forB: ${forB}`,
    }
  }

  if (type === 'ranking') {
    const ranked = items.slice(0, 5)
    return {
      names: ranked,
      axes: axes.slice(0, 3),
      slotText: `criteria:
${axes.slice(0, 3).map((axis) => `- ${axis}`).join('\n')}
rankingItems:
${ranked.slice(0, 5).map((name, index) => `- rank: ${index + 1}位 / name: ${name} / reason: ${index === 0 ? '迷った時の軸にしやすい' : '目的に合わせて選びやすい'} / forWhom: ${index === 0 ? '初心者' : '比較して決めたい人'} / caution: 条件を確認`).join('\n')}
finalCheck: 目的とコストを確認して選ぶ`,
    }
  }

  if (type === 'checklist') {
    const checks = checklistItems(theme, domain)
    return {
      names: checks,
      axes: [],
      slotText: `items:
${checks.slice(0, 4).map((text, index) => `- category: ${index === 0 ? '最初' : index === checks.length - 1 ? '確認' : '準備'} / text: ${text} / badge: ${index === 0 ? '最重要' : '必須'}`).join('\n')}
mostImportant: ${checks[0]}`,
    }
  }

  if (type === 'roadmap') {
    const steps = roadmapSteps(theme, domain)
    return {
      names: steps.map((step) => step.label),
      axes: [],
      slotText: `START: 何から始めるか迷っている状態
start: 何から始めるか迷っている状態
steps:
${steps.map((step, index) => `- stepNumber: ${index + 1} / label: ${step.label} / action: ${step.action} / estimatedTime: ${step.time} / completionCondition: ${step.done} / nextStep: ${index === steps.length - 1 ? 'GOALへ' : `${steps[index + 1].label}へ`}`).join('\n')}
GOAL: 迷わず次の行動へ進める状態
goal: 迷わず次の行動へ進める状態`,
    }
  }

  if (type === 'ngok') {
    const pairs = ngokItems(theme, domain)
    return {
      names: pairs.map((item) => item.ng),
      axes: [],
      slotText: `ngItems:
${pairs.map((item) => `- ng: NG: ${item.ng} / ok: OK: ${item.ok} / point: ${item.point}`).join('\n')}
finalMessage: 先に失敗を避けると成果につながる`,
    }
  }

  if (type === 'revenue') {
    return {
      names: ['集客', 'クリック', '成約', '報酬', '収益'],
      axes: [],
      slotText: `revenueFlow:
- stageName: 集客 / 役割: 読者を集める / role: 読者を集める / 具体例: ${domain === 'affiliate' ? 'ブログ記事' : 'SNS投稿'} / example: ${domain === 'affiliate' ? 'ブログ記事' : 'SNS投稿'} / 次の流れ: クリックへ / nextFlow: クリックへ
- stageName: クリック / 役割: 商品ページへ移動 / role: 商品ページへ移動 / 具体例: プロフィールリンク / example: プロフィールリンク / 次の流れ: 成約へ / nextFlow: 成約へ
- stageName: 成約 / 役割: 購入が決まる / role: 購入が決まる / 具体例: 商品購入 / example: 商品購入 / 次の流れ: 報酬へ / nextFlow: 報酬へ
- stageName: 報酬 / 役割: 紹介報酬が発生 / role: 紹介報酬が発生 / 具体例: 成果承認 / example: 成果承認 / 次の流れ: 収益へ / nextFlow: 収益へ
- stageName: 収益 / 役割: 売上として残る / role: 売上として残る / 具体例: 振込 / example: 振込 / 次の流れ: 完了 / nextFlow: 完了
summary: 1ブロック1行で5ステージを整理`,
    }
  }

  if (type === 'improvement') {
    const improvements = improvementItems(theme, domain)
    return {
      names: improvements.map((item) => item.cause),
      axes: [],
      slotText: `problem: 伸びない原因を見える化
improvements:
${improvements.map((item) => `- cause: 原因: ${item.cause} / action: 改善策: ${item.action} / expectedChange: 期待できる変化: ${item.change}`).join('\n')}
finalMessage: 原因から直すと成果につながる`,
    }
  }

  if (type === 'snsflow') {
    return {
      names: ['投稿', 'プロフィール', 'リンク', '商品ページ', '購入'],
      axes: [],
      slotText: `flow:
- stage: 投稿 / role: 興味を作る / nextAction: プロフィールへ
- stage: プロフィール / role: 信頼を作る / nextAction: リンクへ
- stage: リンク / role: 移動先を示す / nextAction: 商品ページへ
- stage: 商品ページ / role: 内容を伝える / nextAction: 購入へ
- stage: 購入 / role: 申し込み完了 / nextAction: 完了
summary: 1ブロック1行で導線を整理`,
    }
  }

  if (type === 'timeline') {
    const timeline = timelineItems(theme, domain)
    return {
      names: timeline.map((item) => item.period),
      axes: [],
      slotText: `timelineItems:
${timeline.map((item) => `- period: ${item.period} / action: ${item.action} / completionCondition: ${item.done}`).join('\n')}
benefit: 流れを先に見て抜け漏れを防げる`,
    }
  }

  const branches = mindmapBranches(theme, domain)
  return {
    names: branches,
    axes: [],
    slotText: `centralTheme: ${compact(theme) || '全体像'}
branches:
${branches.map((branch) => `- label: ${branch} / summary: ${branch}の役割を1行で整理`).join('\n')}`,
  }
}
