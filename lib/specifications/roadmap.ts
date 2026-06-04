import type { CompletionSpecification } from './types'

export const roadmapSpecification: CompletionSpecification = {
  label: 'ロードマップ型 完成仕様',
  requiredStructure: [
    'STARTとGOALを明示する',
    '3〜7個のSTEPを順序どおりに並べる',
    '各STEPに「行動」「目安時間」「完了条件」を入れる',
    '前後のSTEPが矢印でつながっている',
  ],
  prohibited: [
    '順序を入れ替えても成立する項目をSTEPとして並べない',
    '抽象語だけのSTEP名にしない',
    'GOALや完了条件を省略しない',
    '副業・アフィリエイト・SNS運用・ブログ収益化テーマでは、GOALを初収益・初成果だけで終わらせない',
  ],
  selfAudit: [
    'STEP数が全体図と詳細で一致している',
    '読者が次に何をするか迷わない',
    '各STEPの完了を判断できる',
    '副業系テーマでは、初収益後に分析・改善・継続のループがある',
  ],
  outputExample: `START
↓
STEP1：テーマを決める
行動：発信テーマを1つ選ぶ
目安時間：30分
完了条件：テーマを1文で説明できる
↓
STEP2：最初の投稿を作る
↓
STEP3：結果を分析する
↓
STEP4：改善して継続する
↓
GOAL：改善ループに入り、継続的に成果を伸ばせる`,
}
