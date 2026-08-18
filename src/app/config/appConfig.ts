import { resolveApiConfig, resolveCloudinaryConfig, resolveFirebaseConfig, type ApiPublicConfig, type FirebasePublicConfig } from './integrationConfig'

export type FeatureKey =
  | 'portfolio'
  | 'media'
  | 'home'
  | 'services'
  | 'packages'
  | 'videos'
  | 'blog'
  | 'about'
  | 'team'
  | 'testimonials'
  | 'contact'
  | 'enquiries'
  | 'seo'
  | 'settings'

export type AppConfig = {
  appName: string
  environment: string
  features: Record<FeatureKey, boolean>
  cloudinary: {
    cloudName: string
    uploadPreset: string
  }
  firebase: FirebasePublicConfig | null
  api: ApiPublicConfig
}

export const appConfig: AppConfig = {
  appName: 'RV Studio Admin',
  environment: import.meta.env.MODE,
  cloudinary: resolveCloudinaryConfig(import.meta.env),
  firebase: resolveFirebaseConfig(import.meta.env),
  api: resolveApiConfig(import.meta.env),
  features: {
    portfolio: true,
    media: true,
    home: true,
    services: true,
    packages: true,
    videos: true,
    blog: true,
    about: true,
    team: true,
    testimonials: true,
    contact: true,
    enquiries: true,
    seo: true,
    settings: true,
  },
}
