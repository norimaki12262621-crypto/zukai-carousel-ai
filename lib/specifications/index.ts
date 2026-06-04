import type { CompletionSpecification, SpecificationKey } from './types'
import { roadmapSpecification } from './roadmap'
import { checklistSpecification } from './checklist'
import { compareSpecification } from './compare'
import { revenueSpecification } from './revenue'
import { improvementSpecification } from './improvement'
import { timelineSpecification } from './timeline'
import { rankingSpecification } from './ranking'

export const COMPLETION_SPECIFICATIONS: Record<SpecificationKey, CompletionSpecification> = {
  roadmap: roadmapSpecification,
  checklist: checklistSpecification,
  compare: compareSpecification,
  revenue: revenueSpecification,
  improvement: improvementSpecification,
  timeline: timelineSpecification,
  ranking: rankingSpecification,
}

export type { CompletionSpecification, SpecificationKey } from './types'
