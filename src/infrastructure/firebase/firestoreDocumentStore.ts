import { addDoc, collection, deleteDoc, doc, getDocs, setDoc, type Firestore, type DocumentData } from 'firebase/firestore'

/** Removes undefined values, which Firestore rejects, while preserving arrays and nested objects. */
function stripUndefined<T>(value: T): T {
  if (Array.isArray(value)) return value.map((entry) => stripUndefined(entry)) as unknown as T
  if (value && typeof value === 'object') return Object.fromEntries(Object.entries(value as Record<string, unknown>).filter(([, entry]) => entry !== undefined).map(([key, entry]) => [key, stripUndefined(entry)])) as T
  return value
}

/** Provides small Firestore document operations without leaking Firebase APIs into feature code. */
export class FirestoreDocumentStore {
  private readonly firestore: Firestore
  private readonly cache = new Map<string, { expiresAt: number; value: Array<DocumentData & { id: string }> }>()
  private readonly pending = new Map<string, Promise<Array<DocumentData & { id: string }>>>()

  constructor(firestore: Firestore) {
    this.firestore = firestore
  }

  async list<T extends DocumentData>(path: string): Promise<Array<T & { id: string }>> {
    const cached = this.cache.get(path)
    if (cached && cached.expiresAt > Date.now()) return cached.value as Array<T & { id: string }>
    const activeRequest = this.pending.get(path)
    if (activeRequest) return activeRequest as Promise<Array<T & { id: string }>>
    const request = this.readPath(path)
    this.pending.set(path, request)
    try {
      const value = await request
      this.cache.set(path, { expiresAt: Date.now() + 15000, value })
      return value as Array<T & { id: string }>
    } finally { this.pending.delete(path) }
  }

  async create<T extends DocumentData>(path: string, value: T): Promise<string> {
    const reference = await addDoc(collection(this.firestore, path), stripUndefined(value))
    this.cache.delete(path)
    return reference.id
  }

  async set<T extends DocumentData>(path: string, id: string, value: T): Promise<void> {
    await setDoc(doc(this.firestore, path, id), stripUndefined(value))
    this.cache.delete(path)
  }

  async update<T extends DocumentData>(path: string, id: string, value: Partial<T>): Promise<void> {
    await setDoc(doc(this.firestore, path, id), stripUndefined(value), { merge: true })
    this.cache.delete(path)
  }

  async remove(path: string, id: string): Promise<void> {
    await deleteDoc(doc(this.firestore, path, id))
    this.cache.delete(path)
  }

  private async readPath(path: string): Promise<Array<DocumentData & { id: string }>> {
    const timeout = new Promise<never>((_, reject) => globalThis.setTimeout(() => reject(new Error(`Firestore request timed out for ${path}`)), 8000))
    const request = getDocs(collection(this.firestore, path)).then((snapshot) => snapshot.docs.map((item) => ({ id: item.id, ...item.data() })))
    return Promise.race([request, timeout])
  }
}