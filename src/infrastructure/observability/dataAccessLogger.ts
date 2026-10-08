export type DataAccessLogEntry = {
  source: 'api' | 'firestore'
  operation: 'read' | 'create' | 'set' | 'update' | 'delete'
  path: string
  outcome: 'started' | 'succeeded' | 'failed' | 'cache-hit' | 'deduplicated'
  durationMs?: number
  status?: number
  error?: string
}

const enabled = import.meta.env.DEV || import.meta.env.VITE_DATA_ACCESS_LOGGING === 'true'

/** Emits payload-free data-access diagnostics for API and Firestore operations. */
export function logDataAccess(entry: DataAccessLogEntry): void {
  if (!enabled) return
  const prefix = `[RV Studio ${entry.source}]`
  const detail = { operation: entry.operation, path: entry.path, outcome: entry.outcome, durationMs: entry.durationMs, status: entry.status, error: entry.error }
  if (entry.outcome === 'failed') console.error(prefix, detail)
  else console.info(prefix, detail)
}
