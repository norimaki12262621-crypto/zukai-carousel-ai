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
    validationRules: ['revenueFlow.length === 5', '固定ステージが順番通り', '各stageにrole/example/nextFlowがある', '禁止語なし'],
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
    exampleOutputs: 'title: 30日で迷わず準備',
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
- cause: 原因: 情報量が多い / action: 改善策: 1ブロック1行に絞る / expectedChange: 期待できる変化: 保存されやすくなる
finalMessage: 原因から直すと成果につながる`
  }
  if (type === 'roadmap') {
    return `START: 何も決まっていない状態
start: 何も決まっていない状態
steps:
- stepNumber: 1 / label: テーマ決定 / action: テーマを1つ選ぶ / estimatedTime: 30分 / completionCondition: 1文で説明できる / nextStep: 準備へ
- stepNumber: 2 / label: 準備 / action: 必要な素材を集める / estimatedTime: 1日 / completionCondition: 素材がそろう / nextStep: 実行へ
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
- period: 30日前 / action: 必要項目を確認 / completionCondition: 一覧化できた
- period: 7日前 / action: 手続きを進める / completionCondition: 主要項目が完了
- period: 前日 / action: 最終確認する / completionCondition: 漏れがない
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
- category: 投稿内容 / text: 再確認する / badge: 最重要
- category: 準備 / text: 必要項目を見る / badge: 必須
mostImportant: 投稿前に再確認する`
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

function buildSlotExtras(type: FigureType): string {
  if (type === 'revenue') return 'finalCheck: 比較して収益の流れを確認\ncta: 保存して収益の流れを確認 / 1ブロック1行'
  if (type === 'improvement') return 'finalCheck: 比較して改善前に見直す\ncta: 保存して改善前に見直す'
  return 'finalCheck: 比較して選ぶ基準を確認\ncta: 保存して毎回チェック'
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
): string | null {
  const schema = SLOT_SCHEMAS[type]
  if (!schema) return null
  const title = titles[0]
  const slotText = generatedSlotText ?? pickItems(type)
  const extras = buildSlotExtras(type)
  return `あなたはSNS向け図解の構成編集者です。自由文ではなく、型スロット方式でCanva用プロンプトを作成してください。
テーマ: ${theme}
図解タイプ: ${typeEmoji} ${typeLabel}
カテゴリ: ${categoryLabel}
出力形式: ${outputFormat}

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
purpose: ${theme}を保存して見直せる図解にする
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
  const revenueStages = ['集客', 'クリック', '成約', '報酬', '収益']
  const checks: { ok: boolean; message: string }[] = [
    { ok: missing.length === 0, message: missing.length === 0 ? 'requiredSlots OK' : `不足slot: ${missing.join(', ')}` },
    { ok: forbidden.length === 0, message: forbidden.length === 0 ? 'forbiddenWords OK' : `禁止語あり: ${forbidden.join(', ')}` },
  ]
  if (type === 'revenue') {
    checks.push(
      { ok: revenueStages.every((stage) => slotText.includes(`stageName: ${stage}`)), message: 'revenueFlow.length === 5' },
      { ok: revenueStages.map((stage) => slotText.indexOf(`stageName: ${stage}`)).every((value, index, values) => value >= 0 && (index === 0 || values[index - 1] < value)), message: '固定ステージが順番通り' },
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
  return { passed: checks.every((check) => check.ok), messages: checks.map((check) => check.message) }
}
