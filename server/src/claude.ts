import Anthropic from '@anthropic-ai/sdk'
import { zodOutputFormat } from '@anthropic-ai/sdk/helpers/zod'
import type { z } from 'zod'
import { env } from './env.js'

export const MODEL = 'claude-opus-5-5'

let client: Anthropic | null = null
function getClient() {
  if (!client) client = new Anthropic({ apiKey: env.claudeKey })
  return client
}

export class AiError extends Error {
  constructor(message: string, public status = 502) {
    super(message)
  }
}

/**
 * One structured-output call. Returns the parsed object or throws AiError.
 * Server-side fallbacks re-run a policy-declined request on a fallback model in the same call.
 */
export async function structured<T extends z.ZodType>(opts: {
  schema: T
  system: string
  user: string
  effort?: 'low' | 'medium' | 'high'
  maxTokens?: number
}): Promise<z.infer<T>> {
  if (!env.claudeKey) throw new AiError('CLAUDE_LLM_API sozlanmagan', 500)
  const res = await getClient().beta.messages.parse({
    model: MODEL,
    max_tokens: opts.maxTokens ?? 8000,
    betas: ['server-side-fallback-2026-07-01'],
    fallbacks: 'default',
    system: opts.system,
    messages: [{ role: 'user', content: opts.user }],
    output_config: { format: zodOutputFormat(opts.schema), effort: opts.effort ?? 'medium' },
  })
  if (res.stop_reason === 'refusal') throw new AiError('AI bu so\'rovga javob bermadi', 422)
  if (res.stop_reason === 'max_tokens') throw new AiError('AI javobi juda uzun bo\'lib ketdi', 502)
  if (!res.parsed_output) throw new AiError('AI javobini o\'qib bo\'lmadi', 502)
  return res.parsed_output as z.infer<T>
}
