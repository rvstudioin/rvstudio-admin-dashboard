import { useEffect, useState, type FormEvent, type PropsWithChildren } from 'react'
import { hasPermission, permissionsForRole } from '../../core/permissions/permissions'
import { AdminApiService } from '../../infrastructure/api/adminApiService'
import { ApiClient } from '../../infrastructure/api/apiClient'
import { clearApiAccessToken, getApiAccessToken, setApiAccessToken } from '../../infrastructure/api/apiSession'
import { AppContext } from './appContext'

type ApiLoginResponse = {
  accessToken: string
  user: { id: string; name: string; email: string; status: 'active' | 'disabled' }
}

type ApiAuthProviderProps = PropsWithChildren<{ baseUrl: string }>

/** Provides the documented backend JWT session only when explicit API mode is enabled. */
export function ApiAuthProvider({ baseUrl, children }: ApiAuthProviderProps) {
  const [session, setSession] = useState<ApiLoginResponse['user'] | null>(null)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [signingIn, setSigningIn] = useState(false)

  useEffect(() => {
    if (!getApiAccessToken()) return
    void createAuthApi(baseUrl).getCurrentAdmin<ApiLoginResponse['user']>().then((response) => setSession(response.data ?? null)).catch(() => clearApiAccessToken())
  }, [baseUrl])

  const signIn = async (event: FormEvent) => {
    event.preventDefault()
    setSigningIn(true)
    setError(null)
    try {
      const response = await createAuthApi(baseUrl).login<ApiLoginResponse>({ email: email.trim(), password })
      if (!response.data?.accessToken) throw new Error('The API returned no access token')
      setApiAccessToken(response.data.accessToken)
      setSession(response.data.user)
    } catch (caught) { setError(caught instanceof Error ? caught.message : 'API sign-in failed') } finally { setSigningIn(false) }
  }

  if (!session) return <main className="access-page"><form className="panel access-form" onSubmit={(event) => void signIn(event)}><p className="eyebrow">RV Studio Admin</p><h1>Sign in</h1><p className="page-description">Use your admin API account to access the content workspace.</p><label className="field"><span className="field-label">Email</span><input className="input" type="email" value={email} onChange={(event) => setEmail(event.target.value)} required autoComplete="username" /></label><label className="field"><span className="field-label">Password</span><input className="input" type="password" value={password} onChange={(event) => setPassword(event.target.value)} required autoComplete="current-password" /></label>{error ? <p className="form-error" role="alert">{error}</p> : null}<button className="button button-primary" type="submit" disabled={signingIn}>{signingIn ? 'Signing in...' : 'Sign in'}</button></form></main>
  const role = 'admin' as const
  const permissions = permissionsForRole(role)
  const value = { session: { userId: session.id, displayName: session.name || session.email, role }, permissions, can: (permission: Parameters<typeof hasPermission>[1]) => hasPermission(permissions, permission) }
  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

function createAuthApi(baseUrl: string): AdminApiService {
  return new AdminApiService(new ApiClient({ baseUrl, getToken: getApiAccessToken }))
}