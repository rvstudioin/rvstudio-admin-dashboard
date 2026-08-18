import { onAuthStateChanged, signInWithEmailAndPassword, signOut, type User } from 'firebase/auth'
import { useEffect, useState, type FormEvent, type PropsWithChildren } from 'react'
import type { FirebaseClient } from '../../infrastructure/firebase/firebaseClient'
import { AppContext } from './appContext'
import { hasPermission, permissionsForRole } from '../../core/permissions/permissions'

type FirebaseAuthProviderProps = PropsWithChildren<{ client: FirebaseClient }>

/** Bridges Firebase Auth state into the existing permission-ready application context. */
export function FirebaseAuthProvider({ client, children }: FirebaseAuthProviderProps) {
  const [user, setUser] = useState<User | null>(null)
  const [ready, setReady] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [signingIn, setSigningIn] = useState(false)
  useEffect(() => onAuthStateChanged(client.auth, (nextUser) => { if (nextUser && nextUser.email?.toLowerCase() !== client.adminEmail) { void signOut(client.auth); setError('This Firebase account is not authorized for the development admin.') ; setUser(null) } else setUser(nextUser); setReady(true) }), [client])
  const signIn = async (event: FormEvent) => { event.preventDefault(); setSigningIn(true); setError(null); try { const credential = await signInWithEmailAndPassword(client.auth, email.trim(), password); setUser(credential.user) } catch (caught) { setError(firebaseAuthErrorMessage(caught)) } finally { setSigningIn(false) } }
  if (!ready) return <div className="loading-state" role="status">Checking access</div>
  if (!user) return <main className="access-page"><form className="panel access-form" onSubmit={(event) => void signIn(event)}><p className="eyebrow">RV Studio Admin</p><h1>Sign in</h1><p className="page-description">Use your Firebase account to access the content workspace.</p><label className="field"><span className="field-label">Email</span><input className="input" type="email" value={email} onChange={(event) => setEmail(event.target.value)} required autoComplete="username" /></label><label className="field"><span className="field-label">Password</span><input className="input" type="password" value={password} onChange={(event) => setPassword(event.target.value)} required autoComplete="current-password" /></label>{error ? <p className="form-error" role="alert">{error}</p> : null}<button className="button button-primary" type="submit" disabled={signingIn}>{signingIn ? 'Signing in...' : 'Sign in'}</button></form></main>
  const permissions = permissionsForRole('admin')
  const value = { session: { userId: user.uid, displayName: user.displayName ?? user.email ?? 'Firebase user', role: 'admin' as const }, permissions, can: (permission: Parameters<typeof hasPermission>[1]) => hasPermission(permissions, permission) }
  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

function firebaseAuthErrorMessage(error: unknown): string {
  const code = error instanceof Error && 'code' in error ? String(error.code) : ''
  const suffix = code ? ` [${code}]` : ''
  if (code.includes('invalid-credential') || code.includes('wrong-password') || code.includes('user-not-found')) return `Firebase rejected these credentials${suffix}. Confirm the user exists in this Firebase project and reset the password if needed.`
  if (code.includes('operation-not-allowed')) return `Firebase Email/Password sign-in is not enabled for this project${suffix}.`
  if (code.includes('invalid-api-key') || code.includes('app-not-authorized')) return `The Firebase API key or authorized domain configuration is invalid${suffix}.`
  if (code.includes('network-request-failed')) return `Firebase could not be reached${suffix}. Check the development server network connection.`
  return `Firebase sign-in failed${suffix}. Check the Firebase Console configuration and try again.`
}