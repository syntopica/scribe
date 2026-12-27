import { spreadConversationSegments } from './spreadConversationSegments'
import type { ConversationPlanScan } from './types/ConversationPlanScan'
import type { ConversationSegmentPass } from './types/ConversationSegmentPass'
import type { PlanScanSegmentContext } from './types/PlanScanSegmentContext'

/** The first pass of a plan over every segment, merged in segment order. */
export const scanConversationSegmentsForPlan = async (
  pass: ConversationSegmentPass,
  context: PlanScanSegmentContext,
) => {
  const scan: ConversationPlanScan = {
    entries: [],
    matched: new Set(),
    redactable: new Set(),
    unredactable: new Set(),
    values: new Set(),
    clean: new Set(),
    rewritten: new Set(),
  }
  for await (const found of spreadConversationSegments({
    ...pass,
    task: 'planScan',
    context,
  })) {
    for (const entry of found.entries) scan.entries.push(entry)
    for (const id of found.matched) scan.matched.add(id)
    for (const hash of found.redactable) scan.redactable.add(hash)
    for (const id of found.unredactable) scan.unredactable.add(id)
    for (const value of found.values) scan.values.add(value)
    for (const hash of found.clean) scan.clean.add(hash)
    for (const hash of found.rewritten) scan.rewritten.add(hash)
  }
  return scan
}
