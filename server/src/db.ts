import pg from 'pg'
import { env } from './env.js'

export interface StoredResult {
  id: string
  studentId: string
  subject: string
  kind: 'official' | 'practice'
  createdAt: string
  history: unknown
  result: unknown
}

/**
 * Results store. Uses PostgreSQL when DATABASE_URL is set; otherwise an in-memory
 * store so the demo still runs (data is lost on restart).
 */
interface Store {
  init(): Promise<void>
  save(r: Omit<StoredResult, 'id' | 'createdAt'>): Promise<StoredResult>
  get(id: string): Promise<StoredResult | null>
  latest(studentId: string, kind?: StoredResult['kind']): Promise<StoredResult | null>
  list(kind?: StoredResult['kind'], limit?: number): Promise<StoredResult[]>
  saveAudio(data: Buffer, mime: string): Promise<string>
  getAudio(id: string): Promise<{ data: Buffer; mime: string } | null>
  mode: 'postgres' | 'memory'
}

function memoryStore(): Store {
  const rows: StoredResult[] = []
  const audio: { data: Buffer; mime: string }[] = []
  return {
    mode: 'memory',
    async init() {},
    async save(r) {
      const row = { ...r, id: String(rows.length + 1), createdAt: new Date().toISOString() }
      rows.push(row)
      return row
    },
    async get(id) { return rows.find((r) => r.id === id) ?? null },
    async latest(studentId, kind) {
      return [...rows].reverse().find((r) => r.studentId === studentId && (!kind || r.kind === kind)) ?? null
    },
    async list(kind, limit = 50) {
      return [...rows].reverse().filter((r) => !kind || r.kind === kind).slice(0, limit)
    },
    async saveAudio(data, mime) {
      audio.push({ data, mime })
      return String(audio.length)
    },
    async getAudio(id) { return audio[Number(id) - 1] ?? null },
  }
}

function pgStore(url: string): Store {
  const pool = new pg.Pool({ connectionString: url })
  const map = (r: Record<string, unknown>): StoredResult => ({
    id: String(r.id),
    studentId: r.student_id as string,
    subject: r.subject as string,
    kind: r.kind as StoredResult['kind'],
    createdAt: (r.created_at as Date).toISOString(),
    history: r.history,
    result: r.result,
  })
  return {
    mode: 'postgres',
    async init() {
      await pool.query(`
        create table if not exists diagnostic_results (
          id serial primary key,
          student_id text not null,
          subject text not null,
          kind text not null default 'official',
          history jsonb not null,
          result jsonb not null,
          created_at timestamptz not null default now()
        );
        create index if not exists diagnostic_results_student on diagnostic_results (student_id, created_at desc);
        create table if not exists answer_audio (
          id serial primary key,
          mime text not null,
          data bytea not null,
          created_at timestamptz not null default now()
        );
      `)
    },
    async save(r) {
      const { rows } = await pool.query(
        'insert into diagnostic_results (student_id, subject, kind, history, result) values ($1,$2,$3,$4,$5) returning *',
        [r.studentId, r.subject, r.kind, JSON.stringify(r.history), JSON.stringify(r.result)],
      )
      return map(rows[0])
    },
    async get(id) {
      const { rows } = await pool.query('select * from diagnostic_results where id = $1', [Number(id)])
      return rows[0] ? map(rows[0]) : null
    },
    async latest(studentId, kind) {
      const { rows } = await pool.query(
        `select * from diagnostic_results where student_id = $1 ${kind ? 'and kind = $2' : ''} order by created_at desc limit 1`,
        kind ? [studentId, kind] : [studentId],
      )
      return rows[0] ? map(rows[0]) : null
    },
    async list(kind, limit = 50) {
      const { rows } = await pool.query(
        `select * from diagnostic_results ${kind ? 'where kind = $2' : ''} order by created_at desc limit $1`,
        kind ? [limit, kind] : [limit],
      )
      return rows.map(map)
    },
    async saveAudio(data, mime) {
      const { rows } = await pool.query('insert into answer_audio (mime, data) values ($1, $2) returning id', [mime, data])
      return String(rows[0].id)
    },
    async getAudio(id) {
      const { rows } = await pool.query('select mime, data from answer_audio where id = $1', [Number(id)])
      return rows[0] ? { data: rows[0].data as Buffer, mime: rows[0].mime as string } : null
    },
  }
}

export let store: Store = memoryStore()

export async function initStore() {
  if (!env.databaseUrl) {
    console.warn('[db] DATABASE_URL yo\'q — natijalar xotirada saqlanadi (qayta ishga tushganda yo\'qoladi)')
    return
  }
  try {
    const s = pgStore(env.databaseUrl)
    await s.init()
    store = s
    console.log('[db] PostgreSQL ulandi')
  } catch (e) {
    console.error('[db] PostgreSQLga ulanib bo\'lmadi, xotira rejimi:', (e as Error).message)
  }
}
