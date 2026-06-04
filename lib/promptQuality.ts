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
  compare: 'lib/templates/compare.ts',
  checklist: 'lib/templates/checklist.ts',
  ngok: 'lib/templates/ngok.ts',
  mindmap: 'lib/templates/mindmap.ts',
  roadmap: 'lib/templates/roadmap.ts',
  ranking: 'lib/templates/ranking.ts',
  revenue: 'lib/templates/revenue.ts',
  snsflow: 'lib/templates/snsflow.ts',
  improvement: 'lib/templates/improvement.ts',
  timeline: 'lib/templates/timeline.ts',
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

function checkFormat(prompt: string, format: string): QualityFinding {
  const carouselWords = /スライド1（表紙）|スライド2（全体像）|最終スライド（まとめ・CTA）/
  const singleImageWords = /【出力フォーマット：1枚図解】|1枚の中で完結/
  const valid = format === '1枚図解'
    ? singleImageWords.test(prompt) && !carouselWords.test(prompt)
    : carouselWords.test(prompt) && !singleImageWords.test(prompt)

  return valid
    ? finding('出力形式の分離', 'PASS', `${format}の指示だけが含まれている`, 'lib/generatePrompt.ts', '')
    : finding(
      '出力形式の分離',
      'FAIL',
      `${format}の生成プロンプトに、別形式の指示が混在している`,
      'lib/generatePrompt.ts',
      '1枚図解とカルーセルの出力フォーマットを完全に分離する',
    )
}

function checkTypeSpecific(type: FigureType, prompt: string): QualityFinding[] {
  const file = TYPE_FILE[type]

  if (type === 'compare') {
    const targetValid = /比較対象A/.test(prompt) && /比較対象B/.test(prompt) && /共通比較軸|同じ比較軸/.test(prompt)
    const columnsValid = /「比較軸」「A」「B」の3カラム/.test(prompt)
    const symbolsValid = /◎ ○ △ ×のみ/.test(prompt)
    return [
      targetValid
        ? finding('比較型のA/B明確化', 'PASS', 'A/B比較対象と共通比較軸が明示されている', file, '')
        : finding(
          '比較型のA/B明確化',
          'FAIL',
          '比較対象A・比較対象B・共通比較軸のいずれかが不足している',
          file,
          '比較型の必須構成にA/B対象名と共通比較軸を明記する',
        ),
      columnsValid
        ? finding('比較型の3カラム構成', 'PASS', '比較軸・A・Bの3カラム構成が明示されている', file, '')
        : finding(
          '比較型の3カラム構成',
          'FAIL',
          '比較軸・A・Bの3カラム構成が明示されていない',
          file,
          '比較型を比較軸・A・Bの3カラム構成に統一する',
        ),
      symbolsValid
        ? finding('比較型の許可記号', 'PASS', '評価記号が◎ ○ △ ×のみに限定されている', file, '')
        : finding(
          '比較型の許可記号',
          'FAIL',
          '評価記号が◎ ○ △ ×のみに限定されていない',
          file,
          '比較型で使う評価記号を◎ ○ △ ×のみに固定する',
        ),
    ]
  }

  if (type === 'checklist') {
    const singleImageValid = /1枚図解は2〜4項目|1枚に2〜4項目|項目数は2〜4項目/.test(prompt)
    const carouselValid = /カルーセルは.*1スライド1項目|1スライド1項目に固定/.test(prompt)
    return [
      singleImageValid
        ? finding('チェックリスト型の1枚図解項目数', 'PASS', '1枚図解を2〜4項目に固定する指示がある', file, '')
        : finding(
          'チェックリスト型の1枚図解項目数',
          'FAIL',
          '1枚図解を2〜4項目に固定する指示がない',
          file,
          '1枚図解用テンプレートの項目数を2〜4項目に固定する',
        ),
      carouselValid
        ? finding('チェックリスト型のカルーセル項目数', 'PASS', 'カルーセルを1スライド1項目に固定する指示がある', file, '')
        : finding(
          'チェックリスト型のカルーセル項目数',
          'FAIL',
          'カルーセルを1スライド1項目に固定する指示がない',
          file,
          'カルーセル用テンプレートを1スライド1項目に固定する',
        ),
    ]
  }

  if (type === 'roadmap') {
    const required = ['START', 'GOAL', 'STEP', '完了条件']
    const missing = required.filter((word) => !prompt.includes(word))
    return [missing.length === 0
      ? finding('ロードマップ型の必須要素', 'PASS', 'START・GOAL・STEP・完了条件が含まれている', file, '')
      : finding(
        'ロードマップ型の必須要素',
        'FAIL',
        `不足している要素: ${missing.join('、')}`,
        file,
        'ロードマップ型の構成ルールと完成仕様に不足要素を追加する',
      )]
  }

  if (type === 'revenue') {
    const flowValid = ['集客', 'クリック', '成約', '報酬', '収益'].every((word) => prompt.includes(word))
    const contentValid = ['役割', '具体例', '次の流れ'].every((word) => prompt.includes(word))
    const prohibited = prompt.match(/改善|失敗|KPI|対策|診断|チェック/g) ?? []
    return [flowValid && contentValid && prohibited.length === 0
      ? finding('収益構造型と改善ポイント型の分離', 'PASS', '収益発生までの構造に集中している', file, '')
      : finding(
        '収益構造型と改善ポイント型の分離',
        'FAIL',
        [
          flowValid ? '' : '集客・クリック・成約・報酬・収益の流れが不足している',
          contentValid ? '' : '役割・具体例・次の流れのいずれかが不足している',
          prohibited.length === 0 ? '' : `禁止語が残っている: ${Array.from(new Set(prohibited)).join('、')}`,
        ].filter(Boolean).join(' / '),
        file,
        '収益構造型は集客、クリック、成約、報酬、収益と、役割、具体例、次の流れだけで構成する',
      )]
  }

  if (type === 'improvement') {
    const valid = /原因/.test(prompt) && /改善策/.test(prompt) && /期待できる変化/.test(prompt)
    const mixed = /集客から収益|収益発生まで/.test(prompt)
    return [
      valid && !mixed
        ? finding('収益構造型と改善ポイント型の分離', 'PASS', '原因と改善策の改善構造に集中している', file, '')
        : finding(
          '収益構造型と改善ポイント型の分離',
          'FAIL',
          '改善ポイント型に必要な要素が不足しているか、収益構造型の要素が混在している',
          file,
          '原因・改善策・期待できる変化に限定し、収益フローの説明を分離する',
        ),
    ]
  }

  if (type === 'ranking') {
    const required = ['順位', 'おすすめ理由', '向いている人', '選ぶ基準', '注意点']
    const missing = required.filter((word) => !prompt.includes(word))
    return [missing.length === 0
      ? finding('ランキング型の許可表現', 'PASS', '許可されたランキング表現がそろっている', file, '')
      : finding(
        'ランキング型の許可表現',
        'FAIL',
        `不足している表現: ${missing.join('、')}`,
        file,
        'ランキング型を順位、おすすめ理由、向いている人、選ぶ基準、注意点で構成する',
      )]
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

    const forbidden = prompt.match(/ふぃっしゅん式|点数|スコア|評価点|100点満点|採点|星評価/g) ?? []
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
