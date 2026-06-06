import { getBlogKnowledge } from './blog'
import { getHomeKnowledge } from './home'
import { getInvestmentKnowledge } from './investment'
import { getSideBusinessKnowledge } from './sideBusiness'
import { getSnsKnowledge } from './sns'
import type { ThemeKnowledge } from './types'

const fallback: ThemeKnowledge = {
  domain: 'general',
  candidates: [],
}

export function analyzeThemeKnowledge(theme: string): ThemeKnowledge {
  return (
    getHomeKnowledge(theme) ??
    getInvestmentKnowledge(theme) ??
    getSnsKnowledge(theme) ??
    getBlogKnowledge(theme) ??
    getSideBusinessKnowledge(theme) ??
    fallback
  )
}

export type { KnowledgeChecklistItem, KnowledgeDomain, ThemeKnowledge } from './types'
