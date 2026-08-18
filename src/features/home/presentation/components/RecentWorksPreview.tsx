import type { RecentWorksItem, RecentWorksLayout } from '../../domain/entities/RecentWorks'
import { recentWorksLayoutLabels } from '../../domain/entities/RecentWorks'
import { resolveRecentWorksLayout } from '../../domain/usecases/RecentWorksLayoutResolver'

/** Renders the resolved Recent Works grid so administrators can verify the public arrangement. */
export function RecentWorksPreview({ items, layout }: { items: RecentWorksItem[]; layout: RecentWorksLayout }) {
  const resolved = resolveRecentWorksLayout(layout, items.length)
  if (items.length === 0) return <p className="row-meta">Add tiles to preview the grid.</p>
  return <section aria-label={`Recent works preview using ${resolved.layout}`}>
    <p className="row-meta">{recentWorksLayoutLabels[resolved.layout]} · {resolved.columns} columns</p>
    <div className={`recent-works-preview ${resolved.layout}`}>
      {items.map((item) => <article className="recent-works-tile" key={item.id} style={{ backgroundImage: item.source.type === 'external' && item.source.url ? `url(${item.source.url})` : undefined }}>
        <div className="recent-works-tile-copy"><span>{item.label}</span><strong>{item.title}</strong></div>
      </article>)}
    </div>
  </section>
}
