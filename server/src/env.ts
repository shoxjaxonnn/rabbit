import { config } from 'dotenv'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

// The .env lives at the repo root, one level above /server.
const here = path.dirname(fileURLToPath(import.meta.url))
config({ path: path.resolve(here, '../../.env') })

export const env = {
  claudeKey: process.env.CLAUDE_LLM_API ?? '',
  // prefer a vlk_ key (api.voicelab.uz); VLK is accepted as an alias
  voicelabKey: [process.env.VOICELAB_API, process.env.VLK].find((k) => k?.startsWith('vlk_')) ?? process.env.VOICELAB_API ?? '',
  databaseUrl: process.env.DATABASE_URL ?? '',
  port: Number(process.env.PORT ?? 8787),
}

export function assertKeys() {
  const missing = [
    !env.claudeKey && 'CLAUDE_LLM_API',
    !env.voicelabKey && 'VOICELAB_API',
  ].filter(Boolean)
  if (missing.length) console.warn(`[env] missing: ${missing.join(', ')} — related endpoints will fail`)
}
