import { masteryGrid, students, topics, type Mastery } from '../data/mock'
import { api } from './api'

/**
 * Overlay the latest real (official) diagnostic result from the backend onto the seeded
 * students: verified score, result id and per-topic mastery. Staff pages (dashboard,
 * profile, heatmap, teacher map) then show what the interview actually found.
 */
export async function syncLive(): Promise<boolean> {
  let changed = false
  await Promise.all(
    students.map(async (s) => {
      const r = await api.latest(s.id, 'official').catch(() => null)
      if (!r) return
      if (s.resultId !== r.id) changed = true
      s.verified = r.result.verified
      s.diagnostic = 'done'
      s.resultId = r.id
      // a real result replaces the seeded map entirely: topics it did not test show as untested
      const grid: Record<string, Mastery> = Object.fromEntries(topics.map((t) => [t.id, 'untested' as Mastery]))
      masteryGrid[s.id] = grid
      for (const t of r.result.topicStatus) {
        const topic = topics.find((x) => x.name === t.topic)
        if (topic) grid[topic.id] = t.status as Mastery
      }
    }),
  )
  return changed
}
