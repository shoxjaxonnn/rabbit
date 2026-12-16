import { students } from '../data/mock'
import { api } from './api'

/**
 * Overlay the latest real (official) diagnostic result from the backend onto the seeded
 * students, so staff pages reflect interviews taken during the demo.
 */
export async function syncLive(): Promise<boolean> {
  let changed = false
  await Promise.all(
    students.map(async (s) => {
      const r = await api.latest(s.id, 'official').catch(() => null)
      if (!r) return
      if (s.verified !== r.result.verified || s.diagnostic !== 'done') changed = true
      s.verified = r.result.verified
      s.diagnostic = 'done'
    }),
  )
  return changed
}
