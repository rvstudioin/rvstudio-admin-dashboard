const accessTokenKey = 'rvstudio.api.access-token'

/** Provides the API-mode session token without exposing it through application logs or UI state. */
export function getApiAccessToken(): string | null {
  return globalThis.sessionStorage?.getItem(accessTokenKey) ?? null
}

export function setApiAccessToken(token: string): void {
  globalThis.sessionStorage?.setItem(accessTokenKey, token)
}

export function clearApiAccessToken(): void {
  globalThis.sessionStorage?.removeItem(accessTokenKey)
}