export type StructureKind =
  | 'COMPARE'
  | 'RANKING'
  | 'CHECKLIST'
  | 'ROADMAP'
  | 'FLOW'
  | 'BREAKDOWN'
  | 'MINDMAP'
  | 'TIMELINE'

export type StructureAnalysis = {
  structure: StructureKind
  reason: string
}

export function analyzeStructure(theme: string): StructureAnalysis {
  if (/vs|VS|比較|違い|どっち|選び方/.test(theme)) {
    return { structure: 'COMPARE', reason: '2つ以上の選択肢を比べるテーマ' }
  }
  if (/TOP|ランキング|おすすめ|人気|ベスト|選/.test(theme)) {
    return { structure: 'RANKING', reason: '候補を順位やおすすめ順で見せるテーマ' }
  }
  if (/ロードマップ|始め方|手順|ステップ|始める|進め方|入門/.test(theme)) {
    return { structure: 'ROADMAP', reason: '行動の順番を見せるテーマ' }
  }
  if (/コスト|費用|内訳| breakdown|分解|構成|年間コスト|月額|予算/.test(theme)) {
    return { structure: 'BREAKDOWN', reason: '構成要素や内訳に分解するテーマ' }
  }
  if (/タイムライン|スケジュール|日程|年間|30日|7日|期限|前日|当日/.test(theme)) {
    return { structure: 'TIMELINE', reason: '時間軸で整理するテーマ' }
  }
  if (/チェック|確認|確認事項|注意事項|違反|ミス|漏れ|準備|必須項目|必要なもの|申請|登録|手続き/.test(theme)) {
    return { structure: 'CHECKLIST', reason: '抜け漏れを防ぐ確認項目のテーマ' }
  }
  if (/流れ|導線|購入まで|申込まで|収益|収益化|売上|報酬|アフィリ|マネタイズ/.test(theme)) {
    return { structure: 'FLOW', reason: '段階的な流れを見せるテーマ' }
  }
  if (/仕組み|全体像|概要|要素|分類/.test(theme)) {
    return { structure: 'MINDMAP', reason: '全体像や関係性を理解するテーマ' }
  }
  return { structure: 'BREAKDOWN', reason: '要点を分解して整理するテーマ' }
}
