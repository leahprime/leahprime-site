import { FullSlug, resolveRelative } from "../util/path"
import { QuartzComponent, QuartzComponentConstructor, QuartzComponentProps } from "./types"

// leahpri.me: each post's category page, by the post's `form` property.
export const CATEGORY_PAGES: Record<string, FullSlug> = {
  "field-note": "field-notes" as FullSlug,
  reflection: "reflections" as FullSlug,
  essay: "essays" as FullSlug,
  review: "reviews" as FullSlug,
  reading: "reading" as FullSlug,
  film: "film" as FullSlug,
}

const HOME = "Leah (Prime)"

/**
 * Wraps the breadcrumbs plugin so posts and category pages show where they belong:
 * Leah (Prime) > Writing > Field Notes > Title. Every page sits directly in content/, so the
 * plugin can't tell. Every other page keeps the plugin's own breadcrumbs.
 */
export const withCategory =
  (original: QuartzComponentConstructor<any>): QuartzComponentConstructor<any> =>
  (opts) => {
    const Original = original({ ...opts, rootName: HOME, spacerSymbol: ">" })
    const PostBreadcrumbs: QuartzComponent = (props: QuartzComponentProps) => {
      const { fileData, allFiles, displayClass } = props
      const { type, form, title } = (fileData.frontmatter ?? {}) as Record<string, unknown>
      const slug = fileData.slug!
      const category = type === "leahpri-post" ? CATEGORY_PAGES[String(form)] : undefined
      if (!category && !Object.values(CATEGORY_PAGES).includes(slug)) return <Original {...props} />

      const parents = ["writing" as FullSlug, category].flatMap((page) => {
        const file = page && allFiles.find((f) => f.slug === page)
        return file
          ? [{ name: file.frontmatter?.title ?? page, href: resolveRelative(slug, page) }]
          : []
      })
      const crumbs = [
        { name: HOME, href: resolveRelative(slug, "index" as FullSlug) },
        ...parents,
        { name: String(title), href: "" },
      ]
      return (
        <nav class={`${displayClass ?? ""} breadcrumb-container`.trim()} aria-label="breadcrumbs">
          {crumbs.map(({ name, href }, i) => (
            <div class="breadcrumb-element">
              <a href={href}>{name}</a>
              {i < crumbs.length - 1 && <p>{" > "}</p>}
            </div>
          ))}
        </nav>
      )
    }
    PostBreadcrumbs.css = Original.css
    PostBreadcrumbs.beforeDOMLoaded = Original.beforeDOMLoaded
    PostBreadcrumbs.afterDOMLoaded = Original.afterDOMLoaded
    return PostBreadcrumbs
  }
