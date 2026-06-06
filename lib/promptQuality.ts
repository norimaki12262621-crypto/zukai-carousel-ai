import { DIAGNOSIS_THEMES, type DiagnosisCase } from '@/lib/batchDiagnosis'
import {
  FIGURE_TYPE_META,
  RECOMMENDED_FORMAT,
  detectFigureTypes,
  generatePrompt,
  generateTitleIdeas,
  type FigureType,
} from '@/lib/generatePrompt'

export type QualityStatus = 'PASS' | 'WARN' | 'FAIL'

export type QualityFinding = {
  check: string
  status: QualityStatus
  reason: string
  file: string
  improvement: string
}

export type PromptQualityResult = {
  genre: string
  theme: string
  expectedType: FigureType
  detectedType: FigureType
  detectedFormat: string
  titleIdeas: string[]
  status: QualityStatus
  findings: QualityFinding[]
}

const TYPE_FILE: Record<FigureType, string> = {
  compare: 'lib/slotSchemas.ts',
  checklist: 'lib/slotSchemas.ts',
  ngok: 'lib/slotSchemas.ts',
  mindmap: 'lib/slotSchemas.ts',
  breakdown: 'lib/slotSchemas.ts',
  roadmap: 'lib/slotSchemas.ts',
  ranking: 'lib/slotSchemas.ts',
  revenue: 'lib/slotSchemas.ts',
  snsflow: 'lib/slotSchemas.ts',
  improvement: 'lib/slotSchemas.ts',
  timeline: 'lib/slotSchemas.ts',
}

function finding(
  check: string,
  status: QualityStatus,
  reason: string,
  file: string,
  improvement: string,
): QualityFinding {
  return { check, status, reason, file, improvement }
}

function extractSlots(prompt: string): string {
  return prompt.match(/slots:\n([\s\S]*?)(?=\n\nタイトル案:|\n\nCanva用プロンプト:|$)/)?.[1] ?? prompt
}

function countSlotItems(slotText: string, slotName: string): number {
  const match = slotText.match(new RegExp(`${slotName}:\\n([\\s\\S]*?)(?=\\n[a-zA-Z][a-zA-Z0-9]*:|\\n[A-Z]+:|$)`))
  if (!match) return 0
  return (match[1].match(/^- /gm) ?? []).length
}

function checkFormat(prompt: string, format: string): QualityFinding {
  const hasRequestedFormat = prompt.includes(`出力形式: ${format}`)
  const hasSchemaFormat = prompt.includes(`outputFormat: ${format}`)
  const valid = hasRequestedFormat && hasSchemaFormat

  return valid
    ? finding('出力形式のschema一致', 'PASS', `${format}が入力値とschemaに含まれている`, 'lib/slotSchemas.ts', '')
    : finding(
      '出力形式のschema一致',
      'FAIL',
      `${format}が入力値またはschemaに不足している`,
      'lib/slotSchemas.ts',
      'slot schema promptの出力形式を入力値とschema定義で検査する',
    )
}

function hasAll(text: string, words: string[]): boolean {
  return words.every((word) => text.includes(word))
}

function checkTypeSpecific(type: FigureType, prompt: string): QualityFinding[] {
  const slotText = extractSlots(prompt)
  const file = TYPE_FILE[type]

  if (type === 'compare') {
    const targetValid = hasAll(slotText, ['compareTargets:', 'A:', 'B:'])
    const axesValid = slotText.includes('axes:') && countSlotItems(slotText, 'axes') >= 3
    const tableValid = slotText.includes('table:') && /\| 比較軸 \|/.test(slotText)
    return [
      targetValid
        ? finding('比較型のcompareTargets', 'PASS', 'compareTargetsにA/Bが含まれている', file, '')
        : finding('比較型のcompareTargets', 'FAIL', 'compareTargetsまたはA/Bが不足している', file, 'compare slotにcompareTargets.A/Bを含める'),
      axesValid
        ? finding('比較型のaxes', 'PASS', 'axesが3件以上ある', file, '')
        : finding('比較型のaxes', 'FAIL', 'axesが不足している', file, 'compare slotに3件以上のaxesを含める'),
      tableValid
        ? finding('比較型のtable', 'PASS', 'tableが含まれている', file, '')
        : finding('比較型のtable', 'FAIL', 'tableが不足している', file, 'compare slotにtableを含める'),
    ]
  }

  if (type === 'ranking') {
    const valid = slotText.includes('rankingItems:') && countSlotItems(slotText, 'rankingItems') >= 3
    return [valid
      ? finding('ランキング型のrankingItems', 'PASS', 'rankingItemsが3件以上ある', file, '')
      : finding('ランキング型のrankingItems', 'FAIL', 'rankingItemsが3件未満', file, 'ranking slotに3件以上のrankingItemsを含める')]
  }

  if (type === 'checklist') {
    const itemCount = countSlotItems(slotText, 'items')
    const valid = slotText.includes('items:') && itemCount >= 2 && itemCount <= 4
    return [valid
      ? finding('チェックリスト型のitems', 'PASS', 'itemsが2〜4件ある', file, '')
      : finding('チェックリスト型のitems', 'FAIL', `items件数が範囲外: ${itemCount}`, file, 'checklist slotに2〜4件のitemsを含める')]
  }

  if (type === 'roadmap') {
    const stepCount = countSlotItems(slotText, 'steps')
    const valid = slotText.includes('steps:') && stepCount >= 3 && /completionCondition:/.test(slotText)
    return [valid
      ? finding('ロードマップ型のsteps', 'PASS', 'stepsが3件以上ありcompletionConditionを含む', file, '')
      : finding('ロードマップ型のsteps', 'FAIL', 'stepsまたはcompletionConditionが不足している', file, 'roadmap slotにstepsとcompletionConditionを含める')]
  }

  if (type === 'revenue') {
    const valid = slotText.includes('revenueFlow:') && countSlotItems(slotText, 'revenueFlow') === 5 && hasAll(slotText, ['role:', 'example:', 'nextFlow:'])
    return [valid
      ? finding('収益構造型のrevenueFlow', 'PASS', 'revenueFlowが5件ありrole/example/nextFlowを含む', file, '')
      : finding('収益構造型のrevenueFlow', 'FAIL', 'revenueFlowの件数または必須slotが不足している', file, 'revenue slotに5件のrevenueFlowを含める')]
  }

  if (type === 'improvement') {
    const count = countSlotItems(slotText, 'improvements')
    const valid = slotText.includes('improvements:') && count >= 3 && count <= 5 && hasAll(slotText, ['cause:', 'action:', 'expectedChange:'])
    return [valid
      ? finding('改善型のimprovements', 'PASS', 'improvementsが3〜5件ありcause/action/expectedChangeを含む', file, '')
      : finding('改善型のimprovements', 'FAIL', 'improvementsの件数または必須slotが不足している', file, 'improvement slotに3〜5件のimprovementsを含める')]
  }

  if (type === 'ngok') {
    const valid = slotText.includes('ngItems:') && countSlotItems(slotText, 'ngItems') >= 3 && hasAll(slotText, ['ng:', 'ok:', 'point:'])
    return [valid
      ? finding('NGOK型のngItems', 'PASS', 'ngItemsが3件以上ありng/ok/pointを含む', file, '')
      : finding('NGOK型のngItems', 'FAIL', 'ngItemsの件数または必須slotが不足している', file, 'ngok slotにng/ok/pointを含める')]
  }

  if (type === 'snsflow') {
    const valid = slotText.includes('flow:') && countSlotItems(slotText, 'flow') === 5 && hasAll(slotText, ['stage:', 'role:', 'nextAction:'])
    return [valid
      ? finding('SNS導線型のflow', 'PASS', 'flowが5件ありstage/role/nextActionを含む', file, '')
      : finding('SNS導線型のflow', 'FAIL', 'flowの件数または必須slotが不足している', file, 'snsflow slotに5件のflowを含める')]
  }

  if (type === 'timeline') {
    const valid = slotText.includes('timelineItems:') && countSlotItems(slotText, 'timelineItems') >= 3 && hasAll(slotText, ['period:', 'action:', 'completionCondition:'])
    return [valid
      ? finding('タイムライン型のtimelineItems', 'PASS', 'timelineItemsが3件以上ありperiod/action/completionConditionを含む', file, '')
      : finding('タイムライン型のtimelineItems', 'FAIL', 'timelineItemsの件数または必須slotが不足している', file, 'timeline slotにtimelineItemsを含める')]
  }

  if (type === 'mindmap') {
    const valid = slotText.includes('centralTheme:') && slotText.includes('branches:') && countSlotItems(slotText, 'branches') >= 5
    return [valid
      ? finding('マインドマップ型のbranches', 'PASS', 'centralThemeとbranchesが含まれている', file, '')
      : finding('マインドマップ型のbranches', 'FAIL', 'centralThemeまたはbranchesが不足している', file, 'mindmap slotにcentralThemeとbranchesを含める')]
  }

  if (type === 'breakdown') {
    const count = countSlotItems(slotText, 'breakdownItems')
    const valid = slotText.includes('totalLabel:') &&
      slotText.includes('totalValue:') &&
      slotText.includes('breakdownItems:') &&
      count >= 4 &&
      count <= 8 &&
      hasAll(slotText, ['name:', 'value:', 'ratio:', 'note:', 'summary:'])
    return [valid
      ? finding('内訳図型のbreakdownItems', 'PASS', 'breakdownItemsが4〜8件あり必須項目を含む', file, '')
      : finding('内訳図型のbreakdownItems', 'FAIL', 'breakdownItemsまたは必須slotが不足している', file, 'breakdown slotにtotalと4〜8件のbreakdownItemsを含める')]
  }

  return []
}

function resolveStatus(findings: QualityFinding[]): QualityStatus {
  if (findings.some((item) => item.status === 'FAIL')) return 'FAIL'
  if (findings.some((item) => item.status === 'WARN')) return 'WARN'
  return 'PASS'
}

export function auditPromptQuality(cases: DiagnosisCase[] = DIAGNOSIS_THEMES): PromptQualityResult[] {
  return cases.map(({ genre, theme, expectedType }) => {
    const detectedType = detectFigureTypes(theme)[0].type
    const detectedFormat = RECOMMENDED_FORMAT[detectedType]
    const prompt = generatePrompt({ theme, figureType: detectedType, outputFormat: detectedFormat })
    const titleIdeas = generateTitleIdeas(theme, detectedType)
    const findings: QualityFinding[] = []

    findings.push(detectedType === expectedType
      ? finding('テーマと図解型の一致', 'PASS', `${FIGURE_TYPE_META[detectedType].label}として判定された`, 'lib/generatePrompt.ts', '')
      : finding(
        'テーマと図解型の一致',
        'FAIL',
        `期待型は${FIGURE_TYPE_META[expectedType].label}だが、${FIGURE_TYPE_META[detectedType].label}として判定された`,
        'lib/generatePrompt.ts',
        '型判定キーワードと優先順位を見直す',
      ))

    findings.push(checkFormat(prompt, detectedFormat))
    findings.push(...checkTypeSpecific(detectedType, prompt))

    const titleValid = titleIdeas.length === 3 && titleIdeas.every((title) => title.length > 0 && title !== theme)
    findings.push(titleValid
      ? finding('タイトル変換', 'PASS', 'タイトル案がテーマの丸写しになっていない', 'lib/generatePrompt.ts', '')
      : finding(
        'タイトル変換',
        'FAIL',
        'タイトル案にテーマの丸写しまたは空文字が含まれている',
        'lib/generatePrompt.ts',
        '型ごとのタイトル変換ロジックを見直す',
      ))

    const forbidden = prompt.match(/点数|スコア|評価点|100点満点|採点|星評価/g) ?? []
    findings.push(forbidden.length === 0
      ? finding('禁止語の除去', 'PASS', '禁止語は含まれていない', 'lib/generatePrompt.ts', '')
      : finding(
        '禁止語の除去',
        'FAIL',
        `禁止語が残っている: ${Array.from(new Set(forbidden)).join('、')}`,
        detectedType === 'compare' || detectedType === 'ranking'
          ? `lib/specifications/${detectedType}.ts`
          : 'lib/generatePrompt.ts',
        '禁止語を生成プロンプトに含めず、意味を保った別表現へ置き換える',
      ))

    return {
      genre,
      theme,
      expectedType,
      detectedType,
      detectedFormat,
      titleIdeas,
      status: resolveStatus(findings),
      findings,
    }
  })
}
