import { loadQuartzConfig, loadQuartzLayout } from "./quartz/plugins/loader/config-loader"
import { componentRegistry } from "./quartz/components/registry"
import { darkByDefault } from "./quartz/components/DarkByDefault"
import { withCategory } from "./quartz/components/PostBreadcrumbs"
import { sentenceCase, sentenceCasePages } from "./quartz/components/SentenceCase"
import PostMeta from "./quartz/components/PostMeta"
import SiteHeader from "./quartz/components/SiteHeader"
import SourceBox from "./quartz/components/SourceBox"
import type { QuartzComponentConstructor } from "./quartz/components/types"
import { ReferenceList } from "./quartz/plugins/referenceList"

const config = await loadQuartzConfig()

// The heading and links in the reference list (see quartz/plugins/referenceList.ts). It goes last,
// after the citations plugin has made the list.
config.plugins.transformers.push(ReferenceList())

// Show each post's category in its breadcrumbs (see quartz/components/PostBreadcrumbs.tsx).
const breadcrumbs = [...componentRegistry.getAll()].filter(([name]) => /breadcrumbs$/i.test(name))
if (breadcrumbs.length > 0) {
  const wrapped = withCategory(breadcrumbs[0][1].component as QuartzComponentConstructor)
  for (const [name, { source, manifest }] of breadcrumbs) {
    componentRegistry.register(name, wrapped, source, manifest)
  }
}

// Start in dark mode (see quartz/components/DarkByDefault.tsx).
for (const [name, { component, source, manifest }] of [...componentRegistry.getAll()]) {
  if (/darkmode$/i.test(name)) {
    const wrapped = darkByDefault(component as QuartzComponentConstructor)
    componentRegistry.register(name, wrapped, source, manifest)
  }
}

// Labels in sentence case (see quartz/components/SentenceCase.tsx).
for (const [name, { component, source, manifest }] of [...componentRegistry.getAll()]) {
  if (/(tableofcontents|table-of-contents)$/i.test(name)) {
    const wrapped = sentenceCase(component as QuartzComponentConstructor)
    componentRegistry.register(name, wrapped, source, manifest)
  }
}
config.plugins.pageTypes = config.plugins.pageTypes?.map(sentenceCasePages)

export default config
// loadQuartzConfig already built the layout; passing overrides (even none) rebuilds it, so the
// breadcrumbs and dark mode above are used.
export const layout = await loadQuartzLayout({})

// The row of links at the top of every page (see quartz/components/SiteHeader.tsx).
layout.defaults.header = [SiteHeader(), ...(layout.defaults.header ?? [])]
// The date and tags under a post's title (see quartz/components/PostMeta.tsx), and the box that
// shows a citation's source on hover (see quartz/components/SourceBox.tsx).
layout.defaults.beforeBody = [...(layout.defaults.beforeBody ?? []), PostMeta(), SourceBox()]
// The not-found page has a bare layout by default, with no header.
layout.byPageType["404"] = { ...layout.byPageType["404"], frame: "default" }
