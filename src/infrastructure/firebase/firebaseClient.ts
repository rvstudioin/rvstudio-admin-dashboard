import { getApps, initializeApp, type FirebaseApp } from 'firebase/app'
import { getAuth, type Auth } from 'firebase/auth'
import { getFirestore, type Firestore } from 'firebase/firestore'
import type { FirebasePublicConfig } from '../../app/config/integrationConfig'

export type FirebaseClient = {
  app: FirebaseApp
  auth: Auth
  firestore: Firestore
  adminEmail: string
}

/** Creates Firebase browser clients only from public runtime configuration. */
export function createFirebaseClient(config: FirebasePublicConfig): FirebaseClient {
  const app = getApps().find((candidate) => candidate.name === 'rvstudio-admin') ?? initializeApp(config, 'rvstudio-admin')
  return { app, auth: getAuth(app), firestore: getFirestore(app), adminEmail: config.adminEmail.toLowerCase() }
}