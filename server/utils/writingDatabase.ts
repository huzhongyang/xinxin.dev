import type { H3Event } from 'h3'

const COLLECTION_TABLE = '_content_writing'
const INFO_TABLE = '_content_writing_info'
const CHECKSUM_ID = 'checksum_writing'

interface D1PreparedStatement {
  bind: (...values: unknown[]) => D1PreparedStatement
  all: () => Promise<{ results: Record<string, unknown>[] }>
  first: <T = Record<string, unknown>>() => Promise<T | null>
  run: () => Promise<unknown>
}

interface D1Database {
  prepare: (sql: string) => D1PreparedStatement
}

function getDatabase(event: H3Event): D1Database | undefined {
  return event.context.cloudflare?.env?.DB as D1Database | undefined
}

async function tableExists(db: D1Database, table: string) {
  const row = await db
    .prepare(`SELECT name FROM sqlite_master WHERE type = 'table' AND name = ?`)
    .bind(table)
    .first()
  return row !== null
}

async function clearChecksum(db: D1Database) {
  await db.prepare(`DELETE FROM ${INFO_TABLE} WHERE id = ?`).bind(CHECKSUM_ID).run()
}

export async function repairPartialWritingInit(event: H3Event) {
  const db = getDatabase(event)
  if (!db || !(await tableExists(db, INFO_TABLE))) return

  const row = await db
    .prepare(`SELECT ready FROM ${INFO_TABLE} WHERE id = ?`)
    .bind(CHECKSUM_ID)
    .first<{ ready: number | boolean }>()
  if (!row) return

  if (!row.ready || !(await tableExists(db, COLLECTION_TABLE))) {
    await clearChecksum(db)
  }
}

export async function assertWritingInitialized(event: H3Event, posts: unknown[]) {
  if (posts.length > 0) return

  const db = getDatabase(event)
  if (!db) return

  const count = await db
    .prepare(`SELECT COUNT(*) as count FROM ${COLLECTION_TABLE}`)
    .first<{ count: number }>()
    .catch(() => null)
  if (count && count.count > 0) return

  if (await tableExists(db, INFO_TABLE)) {
    await clearChecksum(db)
  }
  throw createError({
    statusCode: 503,
    statusMessage: 'Content database is not initialized yet, please retry',
  })
}
