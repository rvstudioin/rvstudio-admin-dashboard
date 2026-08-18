import { signInWithEmailAndPassword, signOut, type Auth, type UserCredential } from 'firebase/auth'

/** Provides explicit Firebase access operations without coupling presentation code to the SDK. */
export class FirebaseAccessService {
  private readonly auth: Auth

  constructor(auth: Auth) {
    this.auth = auth
  }

  async signIn(email: string, password: string): Promise<UserCredential> {
    if (!email.trim() || !password) throw new Error('Email and password are required')
    return signInWithEmailAndPassword(this.auth, email.trim(), password)
  }

  async signOut(): Promise<void> {
    await signOut(this.auth)
  }
}
