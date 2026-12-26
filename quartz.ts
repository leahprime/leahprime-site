import { loadQuartzConfig, loadQuartzLayout } from "./quartz/plugins/loader/config-loader"
import { componentRegistry } from "./quartz/components/registry"
import { withCategory } from "./quartz/components/PostBreadcrumbs"
import type { QuartzComponentConstructor } from "./quartz/components/types"

const config = await loadQuartzConfig()

// Show each post's category in its breadcrumbs (see quartz/components/PostBreadcrumbs.tsx).
const breadcrumbs = [...componentRegistry.getAll()].filter(([name]) => /breadcrumbs$/i.test(name))
if (breadcrumbs.length > 0) {
  const wrapped = withCategory(breadcrumbs[0][1].component as QuartzComponentConstructor)
  for (const [name, { source, manifest }] of breadcrumbs) {
    componentRegistry.register(name, wrapped, source, manifest)
  }
}

export default config
// loadQuartzConfig already built the layout; passing overrides (even none) rebuilds it, so the
// breadcrumbs above are used.
export const layout = await loadQuartzLayout({})
