import type { FigureType } from '@/lib/generatePrompt'
import type { FigureTemplate } from './types'
import { compareTemplate } from './compare'
import { checklistTemplate } from './checklist'
import { ngokTemplate } from './ngok'
import { mindmapTemplate } from './mindmap'
import { roadmapTemplate } from './roadmap'
import { rankingTemplate } from './ranking'
import { revenueTemplate } from './revenue'
import { snsflowTemplate } from './snsflow'
import { improvementTemplate } from './improvement'
import { timelineTemplate } from './timeline'
import { breakdownTemplate } from './breakdown'

export const FIGURE_TEMPLATES: Record<FigureType, FigureTemplate> = {
  compare: compareTemplate,
  checklist: checklistTemplate,
  ngok: ngokTemplate,
  mindmap: mindmapTemplate,
  breakdown: breakdownTemplate,
  roadmap: roadmapTemplate,
  ranking: rankingTemplate,
  revenue: revenueTemplate,
  snsflow: snsflowTemplate,
  improvement: improvementTemplate,
  timeline: timelineTemplate,
}
