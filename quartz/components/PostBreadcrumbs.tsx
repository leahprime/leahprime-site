import { FullSlug, resolveRelative } from "../util/path"
import { QuartzComponent, QuartzComponentConstructor, QuartzComponentProps } from "./types"

// leahpri.me: each post's category page, by the post's `form` property.
export const CATEGORY_PAGES: Record<string, FullSlug> = {
  "field-note": "field-notes" as FullSlug,
  reflection: "reflections" as FullSlug,
  essay: "essays" as FullSlug,
  review: "reviews" as FullSlug,
}

/**
 * Wraps the breadcrumbs plugin so posts show their category: Home ❯ Field Notes ❯ Title.
 * Posts all sit directly in content/, so the plugin can't tell which category they're in.
 * Every other page keeps the plugin's own breadcrumbs.
 */
export const withCategory =
  (original: QuartzComponentConstructor<any>): QuartzComponentConstructor<any> =>
  (opts) => {
    const Original = original(opts)
    const PostBreadcrumbs: QuartzComponent = (props: QuartzComponentProps) => {
      const { fileData, allFiles, displayClass } = props
      const { type, form, title } = (fileData.frontmatter ?? {}) as Record<string, unknown>
      const page = type === "leahpri-post" ? CATEGORY_PAGES[String(form)] : undefined
      const category = page && allFiles.find((f) => f.slug === page)
      if (!page || !category) return <Original {...props} />

      const slug = fileData.slug!
      const crumbs = [
        { name: "Home", href: resolveRelative(slug, "index" as FullSlug) },
        { name: category.frontmatter?.title ?? page, href: resolveRelative(slug, page) },
        { name: String(title), href: "" },
      ]
      return (
        <nav class={`${displayClass ?? ""} breadcrumb-container`.trim()} aria-label="breadcrumbs">
          {crumbs.map(({ name, href }, i) => (
            <div class="breadcrumb-element">
              <a href={href}>{name}</a>
              {i < crumbs.length - 1 && <p> ❯ </p>}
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
