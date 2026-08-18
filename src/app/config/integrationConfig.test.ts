import { describe, expect, it } from 'vitest'
import { resolveCloudinaryConfig, resolveFirebaseConfig } from './integrationConfig'

describe('resolveCloudinaryConfig', () => {
  it('keeps local development on mock storage when settings are absent', () => {
    expect(resolveCloudinaryConfig({})).toEqual({ cloudName: '', uploadPreset: '' })
  })

  it('trims public settings before returning them', () => {
    expect(resolveCloudinaryConfig({
      VITE_CLOUDINARY_CLOUD_NAME: ' demo ',
      VITE_CLOUDINARY_UPLOAD_PRESET: ' public-upload ',
    })).toEqual({ cloudName: 'demo', uploadPreset: 'public-upload' })
  })

  it('rejects partial configuration instead of silently falling back to mock storage', () => {
    expect(() => resolveCloudinaryConfig({ VITE_CLOUDINARY_CLOUD_NAME: 'demo' }))
      .toThrow('Cloudinary configuration requires both cloud name and upload preset')
  })

  it('requires the complete Firebase public configuration before enabling real clients', () => {
    expect(resolveFirebaseConfig({ VITE_FIREBASE_PROJECT_ID: 'rvstudio' })).toBeNull()
    expect(resolveFirebaseConfig({
      VITE_FIREBASE_API_KEY: 'key',
      VITE_FIREBASE_AUTH_DOMAIN: 'rvstudio.firebaseapp.com',
      VITE_FIREBASE_PROJECT_ID: 'rvstudio',
      VITE_FIREBASE_STORAGE_BUCKET: 'rvstudio.firebasestorage.app',
      VITE_FIREBASE_MESSAGING_SENDER_ID: '123',
      VITE_FIREBASE_APP_ID: 'app',
      VITE_ADMIN_EMAIL: 'admin@example.com',
    })).toMatchObject({ projectId: 'rvstudio' })
  })
})