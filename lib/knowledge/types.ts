export type KnowledgeDomain = 'home' | 'investment' | 'sns' | 'blog' | 'sideBusiness' | 'general'

export type KnowledgeChecklistItem = {
  category: string
  text: string
}

export type ThemeKnowledge = {
  domain: KnowledgeDomain
  candidates: string[]
  checklistItems?: KnowledgeChecklistItem[]
  axes?: string[]
}
