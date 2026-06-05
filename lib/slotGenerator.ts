import type { FigureType } from './generatePrompt'

export type GeneratedSlots = {
  slotText: string
  names: string[]
  axes: string[]
}

type Domain = 'investment' | 'ai' | 'sns' | 'affiliate' | 'sidejob' | 'life' | 'procedure' | 'gift' | 'career' | 'study' | 'general'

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
  if (/申請|手続|届|確定申告|書類|登録/.test(theme)) return 'procedure'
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

export function generateSlots(theme: string, type: FigureType): GeneratedSlots {
  const domain = detectDomain(theme)
  const axes = domainAxes[domain].slice(0, type === 'compare' ? 5 : 4)
  const items = rankingItems(theme, domain)

  if (type === 'compare') {
    const [a, b] = extractCompareTargets(theme, domain)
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
forA: ${a}は分散性や続けやすさを重視する人向け
forB: ${b}は成長性や攻めの運用を重視する人向け`,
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
    return {
      names: items.slice(0, 3),
      axes: [],
      slotText: `START: 何から始めるか迷っている状態
start: 何から始めるか迷っている状態
steps:
- stepNumber: 1 / label: 目的決定 / action: ${theme}のゴールを1つ決める / estimatedTime: 30分 / completionCondition: 1文で説明できる / nextStep: 準備へ
- stepNumber: 2 / label: 準備 / action: 必要な情報と道具をそろえる / estimatedTime: 1日 / completionCondition: すぐ実行できる / nextStep: 実行へ
- stepNumber: 3 / label: 初回実行 / action: 小さく1回試す / estimatedTime: 1日 / completionCondition: 結果を記録する / nextStep: 改善へ
- stepNumber: 4 / label: 改善 / action: うまくいった点を残す / estimatedTime: 30分 / completionCondition: 次回の型が決まる / nextStep: 継続へ
GOAL: 迷わず次の行動へ進める状態
goal: 迷わず次の行動へ進める状態`,
    }
  }

  if (type === 'ngok') {
    return {
      names: ['目的', '情報量', 'CTA'],
      axes: [],
      slotText: `ngItems:
- ng: NG: 目的が曖昧 / ok: OK: ${theme}の目的を1つに絞る / point: 迷いを減らす
- ng: NG: 情報を詰め込む / ok: OK: 1スライド1項目にする / point: 読みやすくする
- ng: NG: 次の行動がない / ok: OK: 保存や確認のCTAを入れる / point: 行動につなげる
finalMessage: 迷わず直すと成果につながる`,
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
    return {
      names: ['導入文', 'CTA', '情報量'],
      axes: [],
      slotText: `problem: 伸びない原因を見える化
improvements:
- cause: 原因: 導入文が弱い / action: 改善策: 最初に悩みを書く / expectedChange: 期待できる変化: 読み進めやすくなる
- cause: 原因: 次の行動が不明 / action: 改善策: CTAを明確にする / expectedChange: 期待できる変化: 行動につながる
- cause: 原因: 情報量が多い / action: 改善策: 1ブロック1行に絞る / expectedChange: 期待できる変化: 保存されやすくなる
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
    return {
      names: ['30日前', '7日前', '前日'],
      axes: [],
      slotText: `timelineItems:
- period: 30日前 / action: 必要項目を確認 / completionCondition: 一覧化できた
- period: 7日前 / action: 手続きを進める / completionCondition: 主要項目が完了
- period: 前日 / action: 最終確認する / completionCondition: 漏れがない
benefit: 期限ミスを防げる`,
    }
  }

  return {
    names: items.slice(0, 5),
    axes: [],
    slotText: `centralTheme: ${compact(theme) || '全体像'}
branches:
${items.slice(0, 5).map((item) => `- label: ${item} / summary: 役割を1行で整理`).join('\n')}`,
  }
}
