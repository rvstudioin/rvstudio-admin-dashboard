import type { RecentWorksLayout } from '../entities/RecentWorks'

export type ResolvedRecentWorksLayout = { layout: Exclude<RecentWorksLayout, 'auto'>; columns: number }

const autoLayouts: Array<Exclude<RecentWorksLayout, 'auto'>> = ['grid-1', 'grid-2', 'grid-3', 'grid-4', 'grid-5-editorial']

const columnsByLayout: Record<Exclude<RecentWorksLayout, 'auto'>, number> = {
  'grid-1': 1,
  'grid-2': 2,
  'grid-3': 3,
  'grid-4': 4,
  'grid-5-editorial': 3,
  'grid-5-hero-quad': 4,
  'grid-5-row': 5,
}

/** Resolves the rendered grid arrangement, deriving it from the tile count when the layout is automatic. */
export function resolveRecentWorksLayout(layout: RecentWorksLayout | undefined, itemCount: number): ResolvedRecentWorksLayout {
  const resolved = !layout || layout === 'auto' ? autoLayouts[itemCount - 1] ?? 'grid-3' : layout
  return { layout: resolved, columns: columnsByLayout[resolved] }
}
