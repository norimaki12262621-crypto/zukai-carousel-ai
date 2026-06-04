export type CompletionSpecification = {
  label: string
  requiredStructure: string[]
  prohibited: string[]
  selfAudit: string[]
  outputExample: string
}

export type SpecificationKey =
  | 'roadmap'
  | 'checklist'
  | 'compare'
  | 'revenue'
  | 'improvement'
  | 'timeline'
  | 'ranking'
