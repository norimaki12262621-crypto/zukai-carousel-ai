import type { FigureType, OutputFormat } from './generatePrompt'

export type SlotSchema = {
  layoutName: string
  outputFormat: OutputFormat
  requiredSlots: string[]
  maxItems: number
  forbiddenWords: string[]
  validationRules: string[]
  exampleOutputs: string
}

export const SLOT_SCHEMAS: Partial<Record<FigureType, SlotSchema>> = {
  checklist: {
    layoutName: '投稿前チェックリスト',
    outputFormat: '1枚図解',
    requiredSlots: ['title', 'purpose', 'items[2〜4].category', 'items[2〜4].text', 'items[2〜4].badge', 'mostImportant', 'cta'],
    maxItems: 4,
    forbiddenWords: ['理由', '解説', '詳細', '意識する', '気をつける'],
    validationRules: ['itemsは2〜4項目', '各項目は1行', 'ctaあり'],
    exampleOutputs: 'title: 投稿前チェック4項目',
  },
  ranking: {
    layoutName: '順位付きランキング',
    outputFormat: 'カルーセル',
    requiredSlots: ['title', 'criteria[3〜4]', 'rankingItems[3〜5].rank', 'rankingItems[3〜5].name', 'rankingItems[3〜5].reason', 'rankingItems[3〜5].forWhom', 'rankingItems[3〜5].caution', 'finalCheck', 'cta'],
    maxItems: 5,
    forbiddenWords: ['点数', '星評価', 'スコア', '★', '評価点', '採点'],
    validationRules: ['rankingItemsは3〜5項目', '順位/おすすめ理由/向いている人/注意点を含む'],
    exampleOutputs: 'title: 迷わずわかる5選',
  },
  compare: {
    layoutName: '3カラム比較表',
    outputFormat: '1枚図解',
    requiredSlots: ['title', 'compareTargets.A', 'compareTargets.B', 'axes[3〜5]', 'table.axis', 'table.A', 'table.B', 'forA', 'forB', 'cta'],
    maxItems: 5,
    forbiddenWords: ['点数', 'スコア', '評価点', '100点満点', '採点'],
    validationRules: ['比較軸/A/Bの3カラム', '評価記号は◎○△×のみ'],
    exampleOutputs: 'title: 迷わない比較3軸',
  },
  roadmap: {
    layoutName: '順序固定ロードマップ',
    outputFormat: 'カルーセル',
    requiredSlots: ['title', 'start', 'steps[3〜7].stepNumber', 'steps[3〜7].label', 'steps[3〜7].action', 'steps[3〜7].estimatedTime', 'steps[3〜7].completionCondition', 'steps[3〜7].nextStep', 'goal', 'cta'],
    maxItems: 7,
    forbiddenWords: ['抽象語だけのSTEP名', '完了条件なし', 'GOALなし', '長文説明'],
    validationRules: ['steps.length >= 3 && steps.length <= 7', '全STEPにaction/estimatedTime/completionConditionがある'],
    exampleOutputs: 'title: 5STEPで迷わず開始',
  },
  revenue: {
    layoutName: '収益構造5ステージ',
    outputFormat: 'カルーセル',
    requiredSlots: ['title', 'revenueFlow[5].stageName', 'revenueFlow[5].role', 'revenueFlow[5].example', 'revenueFlow[5].nextFlow', 'summary', 'cta'],
    maxItems: 5,
    forbiddenWords: ['改善ポイント', 'よくある失敗', 'KPI改善', 'クリック率改善', '成約率改善', '改善策', 'チェック項目', '原因', '変化'],
    validationRules: ['revenueFlow.length === 5', 'テーマに合うステージ名', '各stageにrole/example/nextFlowがある', '禁止語なし'],
    exampleOutputs: 'title: 迷わず収益5構造',
  },
  improvement: {
    layoutName: '改善ポイントステップ',
    outputFormat: 'カルーセル',
    requiredSlots: ['title', 'problem', 'improvements[3〜5].cause', 'improvements[3〜5].action', 'improvements[3〜5].expectedChange', 'finalMessage', 'cta'],
    maxItems: 5,
    forbiddenWords: ['集客→クリック→成約→報酬→収益', '収益構造の5ステージ', '長文説明'],
    validationRules: ['improvements.length >= 3 && improvements.length <= 5', '各改善にcause/action/expectedChangeがある', 'revenue型の固定フローが混ざっていない'],
    exampleOutputs: 'title: 見落とす改善5選',
  },
  ngok: {
    layoutName: 'NG→OK改善カード',
    outputFormat: 'カルーセル',
    requiredSlots: ['title', 'ngItems[3〜5].ng', 'ngItems[3〜5].ok', 'ngItems[3〜5].point', 'finalMessage', 'cta'],
    maxItems: 5,
    forbiddenWords: ['点数', 'スコア', '星評価', '採点'],
    validationRules: ['NGとOKを必ず対にする', '1スライド1改善', '長文説明にしない'],
    exampleOutputs: 'title: 3NGで失敗防ぐ',
  },
  snsflow: {
    layoutName: 'SNS導線5ブロック',
    outputFormat: '1枚図解',
    requiredSlots: ['title', 'flow[5].stage', 'flow[5].role', 'flow[5].nextAction', 'cta'],
    maxItems: 5,
    forbiddenWords: ['改善策', '原因', '点数', 'スコア'],
    validationRules: ['投稿→プロフィール→リンク→商品ページ→購入の順番', '各ブロックは1行', 'CTAあり'],
    exampleOutputs: 'title: 迷わず3STEP成果',
  },
  timeline: {
    layoutName: '期限つき行動表',
    outputFormat: '1枚図解',
    requiredSlots: ['title', 'timelineItems[3〜5].period', 'timelineItems[3〜5].action', 'timelineItems[3〜5].completionCondition', 'benefit', 'cta'],
    maxItems: 5,
    forbiddenWords: ['年表だけ', '歴史だけ', '長文説明'],
    validationRules: ['期間/行動/完了条件を含む', '期限ミスを防ぐベネフィットを入れる', '1ブロック1行'],
    exampleOutputs: 'title: 30日で迷わず完了',
  },
  mindmap: {
    layoutName: '全体像マップ',
    outputFormat: '1枚図解',
    requiredSlots: ['title', 'centralTheme', 'branches[5〜7].label', 'branches[5〜7].summary', 'cta'],
    maxItems: 7,
    forbiddenWords: ['点数', 'スコア', 'ランキング', '採点'],
    validationRules: ['中央テーマから5〜7項目へ分岐', '各項目は1行', '全体像が見える'],
    exampleOutputs: 'title: 迷わずわかる5要素',
  },
  breakdown: {
    layoutName: '内訳カード図',
    outputFormat: '1枚図解',
    requiredSlots: ['title', 'totalLabel', 'totalValue', 'breakdownItems[4〜8].name', 'breakdownItems[4〜8].value', 'breakdownItems[4〜8].ratio', 'breakdownItems[4〜8].note', 'summary', 'cta'],
    maxItems: 8,
    forbiddenWords: ['点数', 'スコア', 'ランキング', '採点', '長文説明'],
    validationRules: ['breakdownItemsは4〜8項目', 'name/value/ratio/noteを含む', 'summaryあり'],
    exampleOutputs: 'title: 推し活年間コスト内訳',
  },
}

function pickItems(type: FigureType): string {
  if (type === 'revenue') {
    return `revenueFlow:
- stageName: 集客 / 役割: 読者を集める / role: 読者を集める / 具体例: SNS投稿 / example: SNS投稿 / 次の流れ: クリックへ / nextFlow: クリックへ
- stageName: クリック / 役割: 商品ページへ移動 / role: 商品ページへ移動 / 具体例: プロフィールリンク / example: プロフィールリンク / 次の流れ: 成約へ / nextFlow: 成約へ
- stageName: 成約 / 役割: 購入が決まる / role: 購入が決まる / 具体例: 商品購入 / example: 商品購入 / 次の流れ: 報酬へ / nextFlow: 報酬へ
- stageName: 報酬 / 役割: 紹介報酬が発生 / role: 紹介報酬が発生 / 具体例: 成果承認 / example: 成果承認 / 次の流れ: 収益へ / nextFlow: 収益へ
- stageName: 収益 / 役割: 売上として残る / role: 売上として残る / 具体例: 振込 / example: 振込 / 次の流れ: 完了 / nextFlow: 完了
summary: 1ブロック1行で5ステージを整理`
  }
  if (type === 'improvement') {
    return `problem: 伸びない原因を見える化
improvements:
- cause: 原因: 導入文が弱い / action: 改善策: 最初に悩みを書く / expectedChange: 期待できる変化: 読み進めやすくなる
- cause: 原因: 次の行動が不明 / action: 改善策: CTAを明確にする / expectedChange: 期待できる変化: 行動につながる
- cause: 原因: 情報量が多い / action: 改善策: 1ブロック1行に絞る / expectedChange: 期待できる変化: 読まれやすくなる
finalMessage: 原因から直すと成果につながる`
  }
  if (type === 'roadmap') {
    return `START: 何も決まっていない状態
start: 何も決まっていない状態
steps:
- stepNumber: 1 / label: テーマ決定 / action: テーマを1つ選ぶ / estimatedTime: 30分 / completionCondition: 1文で説明できる / nextStep: 素材整理へ
- stepNumber: 2 / label: 素材整理 / action: 使う素材を選ぶ / estimatedTime: 1日 / completionCondition: 素材がそろう / nextStep: 実行へ
- stepNumber: 3 / label: 実行 / action: 1回試す / estimatedTime: 1日 / completionCondition: 結果を記録する / nextStep: 改善へ
GOAL: 迷わず次の行動へ進める状態
goal: 迷わず次の行動へ進める状態`
  }
  if (type === 'ngok') {
    return `ngItems:
- ng: NG: 目的が曖昧 / ok: OK: 目的を1つに絞る / point: 失敗を防ぐ
- ng: NG: 情報を詰め込む / ok: OK: 1スライド1項目 / point: 読みやすくする
- ng: NG: CTAが弱い / ok: OK: 次の行動を書く / point: 行動につなげる
finalMessage: 迷わず直すと成果につながる`
  }
  if (type === 'snsflow') {
    return `flow:
- stage: 投稿 / role: 興味を作る / nextAction: プロフィールへ
- stage: プロフィール / role: 信頼を作る / nextAction: リンクへ
- stage: リンク / role: 移動先を示す / nextAction: 商品ページへ
- stage: 商品ページ / role: 内容を伝える / nextAction: 購入へ
- stage: 購入 / role: 申し込み完了 / nextAction: 完了
summary: 1ブロック1行で導線を整理`
  }
  if (type === 'timeline') {
    return `timelineItems:
- period: 開始時 / action: 全体像を把握 / completionCondition: 範囲が見える
- period: 中盤 / action: 主要タスクを進める / completionCondition: 中核部分が完了
- period: 完了前 / action: 仕上げを整える / completionCondition: 漏れがない
benefit: 期限ミスを防げる`
  }
  if (type === 'mindmap') {
    return `centralTheme: 全体像
branches:
- label: 要素1 / summary: 役割を1行で整理
- label: 要素2 / summary: 関係性を1行で整理
- label: 要素3 / summary: 注意点を1行で整理
- label: 要素4 / summary: 流れを1行で整理
- label: 要素5 / summary: 次の行動を1行で整理`
  }
  if (type === 'breakdown') {
    return `totalLabel: 合計
totalValue: 全体
breakdownItems:
- name: 主要項目A / value: 大きい割合 / ratio: 40% / note: 最も大きい項目
- name: 主要項目B / value: 中くらいの割合 / ratio: 25% / note: 次に大きい項目
- name: 主要項目C / value: 小さめの割合 / ratio: 20% / note: 増減しやすい項目
- name: その他 / value: 残り / ratio: 15% / note: 細かい項目
summary: 大きい項目から見ると全体像がわかる`
  }
  if (type === 'ranking') {
    return `criteria:
- 選ぶ基準
- おすすめ理由
- 注意点
rankingItems:
- rank: 1位 / name: 候補A / reason: 始めやすい / forWhom: 初心者 / caution: 条件を確認
- rank: 2位 / name: 候補B / reason: 続けやすい / forWhom: 継続したい人 / caution: 費用を確認
- rank: 3位 / name: 候補C / reason: 比較しやすい / forWhom: 迷っている人 / caution: 目的を確認`
  }
  if (type === 'checklist') {
    return `items:
- category: 要点 / text: 重要ポイントを確認する / badge: 最重要
- category: 判断 / text: 優先順位を決める / badge: 必須
mostImportant: 重要ポイントを確認する`
  }
  return `compareTargets:
- A: 選択肢A
- B: 選択肢B
table:
| 比較軸 | A | B |
| 始めやすさ | ○ | △ |
| 続けやすさ | ○ | ○ |
| 注意点 | △ | ○ |`
}

function rankingCta(theme: string): string {
  if (/ギフト|プレゼント|父の日|母の日|誕生日|贈り/.test(theme)) return 'どれを贈りたい？'
  if (/NISA|投資|オルカン|S&P500|NASDAQ|ETF|株|資産運用/.test(theme)) return 'あなたならどれを選ぶ？'
  if (/副業|在宅|ブログ|ライター|動画編集|せどり/.test(theme)) return '気になるものはある？'
  if (/AI|ChatGPT|Claude|Gemini|生成AI/.test(theme)) return '使ってみたいのはどれ？'
  return 'あなたならどれを選ぶ？'
}

function roadmapCta(theme: string): string {
  if (/ブログ.*収益化|ブログ.*ロードマップ/.test(theme)) return '今どこで止まってる？'
  if (/SNS|Instagram|TikTok/.test(theme)) return '次はどのSTEP？'
  if (/NISA|投資|オルカン|S&P500|NASDAQ|ETF|株|資産運用/.test(theme)) return '今どこで止まってる？'
  return '次はどのSTEP？'
}

function checklistCta(theme: string): string {
  if (/NISA/.test(theme)) return 'まず1つ理解しよう'
  if (/副業|ブログ/.test(theme)) return '最初の1歩はどれ？'
  if (/SNS|Instagram|TikTok/.test(theme)) return '足りないのはどれ？'
  return '見落としはない？'
}

function mindmapCta(theme: string): string {
  if (/仕組み|全体像|概要|要素|分類/.test(theme)) return 'まず理解するならどれ？'
  return 'どこが一番気になった？'
}

function revenueCta(theme: string): string {
  if (/収益化|副業|ブログ|アフィリエイト|SNS/.test(theme)) return '収益化の壁はどこ？'
  return 'どこで止まってる？'
}

function buildPurpose(theme: string, type: FigureType): string {
  if (type === 'compare') return `${theme}の違いをひと目で理解する`
  if (type === 'ranking') return 'おすすめ候補を比較できる'
  if (type === 'roadmap') return '次の行動が分かる'
  if (type === 'checklist') return '見落としを防ぐ'
  if (type === 'mindmap') return '全体像を理解する'
  if (type === 'breakdown') return '内訳と割合を理解する'
  if (type === 'revenue') return '仕組みを理解する'
  return `${theme}の要点を理解する`
}

function buildSlotExtras(type: FigureType, theme: string): string {
  if (type === 'revenue') return `finalCheck: 比較して収益の流れを確認\ncta: ${revenueCta(theme)} / 1ブロック1行`
  if (type === 'improvement') return 'finalCheck: 比較して改善前に確認\ncta: どれが気になる？'
  if (type === 'compare') return ''
  if (type === 'checklist') return `finalCheck: 見落としを確認し、優先項目を比較して選ぶ\ncta: ${checklistCta(theme)}`
  if (type === 'roadmap') return `finalCheck: STEP順に進める\ncta: ${roadmapCta(theme)}`
  if (type === 'ranking') return `finalCheck: 比較して選ぶ基準を確認\ncta: ${rankingCta(theme)}`
  if (type === 'mindmap') return `finalCheck: 全体像を見て気になる項目を選ぶ\ncta: ${mindmapCta(theme)}`
  if (type === 'breakdown') return 'finalCheck: 大きい項目から確認する'
  return 'finalCheck: 比較して選ぶ基準を確認\ncta: あなたはどう思う？'
}

export function buildSlotPrompt(
  theme: string,
  type: FigureType,
  outputFormat: OutputFormat,
  categoryLabel: string,
  typeLabel: string,
  typeEmoji: string,
  titles: string[],
  generatedSlotText?: string,
  recommendedStructure?: string,
  recommendationReason?: string,
): string | null {
  const schema = SLOT_SCHEMAS[type]
  if (!schema) return null
  const title = titles[0]
  const slotText = generatedSlotText ?? pickItems(type)
  const extras = buildSlotExtras(type, theme)
  const purpose = buildPurpose(theme, type)
  return `あなたはSNS向け図解の構成編集者です。自由文ではなく、型スロット方式でCanva用プロンプトを作成してください。
テーマ: ${theme}
図解タイプ: ${typeEmoji} ${typeLabel}
カテゴリ: ${categoryLabel}
出力形式: ${outputFormat}
${recommendedStructure ? `recommendedStructure: ${recommendedStructure}` : ''}
${recommendationReason ? `reason: ${recommendationReason}` : ''}

schema:
layoutName: ${schema.layoutName}
outputFormat: ${schema.outputFormat}
requiredSlots:
${schema.requiredSlots.map((slot) => `- ${slot}`).join('\n')}
maxItems: ${schema.maxItems}
forbiddenWords: schema定義を参照
validationRules:
${schema.validationRules.map((rule) => `- ${rule}`).join('\n')}

slots:
title: ${title}
purpose: ${purpose}
${slotText}
${extras}

タイトル案:
1. ${titles[0]}
2. ${titles[1]}
3. ${titles[2]}

Canva用プロンプト:
レイアウト名: ${schema.layoutName}
slotsだけを使って作成する。各slotは短いラベルで表示し、文章を追加しない。視線誘導は上から下、または左から右。CTAは最後に大きく配置する。

schema validation:
${validateSlotPrompt(type, `${title}\n${slotText}\n${extras}\n${schema.requiredSlots.join('\n')}`).messages.map((message) => `□ ${message}`).join('\n')}

出力例:
${schema.exampleOutputs}`
}

export function validateSlotPrompt(type: FigureType, text: string): { passed: boolean; messages: string[] } {
  const schema = SLOT_SCHEMAS[type]
  if (!schema) return { passed: true, messages: ['schema未実装'] }
  const missing = schema.requiredSlots.filter((slot) => !text.includes(slot.split('.')[0].replace(/\[.+\]/, '')))
  const slotText = text.match(/slots:\n([\s\S]*?)(?=\n\nタイトル案:|\n\nCanva用プロンプト:|$)/)?.[1] ?? text
  const forbidden = schema.forbiddenWords.filter((word) => slotText.includes(word))
  const checks: { ok: boolean; message: string }[] = [
    { ok: missing.length === 0, message: missing.length === 0 ? 'requiredSlots OK' : `不足slot: ${missing.join(', ')}` },
    { ok: forbidden.length === 0, message: forbidden.length === 0 ? 'forbiddenWords OK' : `禁止語あり: ${forbidden.join(', ')}` },
  ]
  if (type === 'revenue') {
    const revenueFlowCount = (slotText.match(/^- stageName:/gm) ?? []).length
    checks.push(
      { ok: revenueFlowCount === 5, message: 'revenueFlow.length === 5' },
      { ok: revenueFlowCount === 5 && /stageName:/.test(slotText), message: 'テーマに合うステージ名' },
      { ok: /role:/.test(slotText) && /example:/.test(slotText) && /nextFlow:/.test(slotText), message: '各stageにrole/example/nextFlowがある' },
    )
  }
  if (type === 'improvement') {
    checks.push(
      { ok: (slotText.match(/cause:/g) ?? []).length >= 3 && (slotText.match(/cause:/g) ?? []).length <= 5, message: 'improvements.length >= 3 && improvements.length <= 5' },
      { ok: /cause:/.test(slotText) && /action:/.test(slotText) && /expectedChange:/.test(slotText), message: '各改善にcause/action/expectedChangeがある' },
      { ok: !slotText.includes('集客→クリック→成約→報酬→収益'), message: 'revenue型の固定フローが混ざっていない' },
    )
  }
  if (type === 'breakdown') {
    const itemCount = (slotText.match(/^- name:/gm) ?? []).length
    checks.push(
      { ok: itemCount >= 4 && itemCount <= 8, message: 'breakdownItems.length >= 4 && breakdownItems.length <= 8' },
      { ok: /totalLabel:/.test(slotText) && /totalValue:/.test(slotText), message: 'totalLabel/totalValueあり' },
      { ok: /name:/.test(slotText) && /value:/.test(slotText) && /ratio:/.test(slotText) && /note:/.test(slotText), message: '各itemにname/value/ratio/noteがある' },
      { ok: /summary:/.test(slotText), message: 'summaryあり' },
    )
  }
  return { passed: checks.every((check) => check.ok), messages: checks.map((check) => check.message) }
}
