import { FullSlug, resolveRelative } from "../util/path"
import { CATEGORY_PAGES } from "./PostBreadcrumbs"
import { QuartzComponent, QuartzComponentConstructor, QuartzComponentProps } from "./types"

// leahpri.me: the links at the top of every page, in order. To change the header, edit this list.
// `to` is a page on this site or a full address. A page that doesn't exist yet is left out until
// it's made.
const LINKS: { name: string; to: string }[] = [
  { name: "Me", to: "me" },
  { name: "Writing", to: "writing" },
  { name: "Friends", to: "friends" },
  { name: "Links", to: "links" },
  { name: "Substack", to: "https://leahprime.substack.com/" },
]

const SiteHeader: QuartzComponent = ({ fileData, allFiles }: QuartzComponentProps) => {
  const slug = fileData.slug!
  // Posts and category pages light up Writing.
  const isWriting =
    fileData.frontmatter?.type === "leahpri-post" || Object.values(CATEGORY_PAGES).includes(slug)

  const link = (to: string) => {
    if (to.startsWith("https://")) return to
    // The not-found page can show up at any address, so its links start from the site's root.
    return slug === "404" ? `/${to === "index" ? "" : to}` : resolveRelative(slug, to as FullSlug)
  }

  const links = LINKS.filter(
    ({ to }) => to.startsWith("https://") || allFiles.some((f) => f.slug === to),
  )

  return (
    <nav class="site-nav" aria-label="Site">
      <a class="site-name" href={link("index")}>
        Leah (Prime)
      </a>
      <div class="site-links">
        {links.map(({ name, to }) => (
          <a
            href={link(to)}
            aria-current={to === slug ? "page" : to === "writing" && isWriting ? "true" : undefined}
          >
            {name}
          </a>
        ))}
      </div>
    </nav>
  )
}

export default (() => SiteHeader) satisfies QuartzComponentConstructor
