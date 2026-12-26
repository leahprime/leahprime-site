import { FullSlug, resolveRelative, slugTag } from "../util/path"
import { QuartzComponent, QuartzComponentConstructor, QuartzComponentProps } from "./types"

/**
 * leahpri.me: two quiet lines under a post's title, the description and then the date and tags.
 * The category is already in the breadcrumbs. Pages that aren't posts show nothing.
 */
const PostMeta: QuartzComponent = ({ fileData }: QuartzComponentProps) => {
  const { type, description, published, tags } = (fileData.frontmatter ?? {}) as Record<
    string,
    unknown
  >
  if (type !== "leahpri-post") return null
  const date = published ? new Date(published as string | Date) : undefined
  const tagList = Array.isArray(tags) ? tags.map(String) : []
  return (
    <div class="post-meta">
      {description && <p class="post-description">{String(description)}</p>}
      <p class="post-details">
        {date && (
          <time datetime={date.toISOString().slice(0, 10)}>
            {date.toLocaleDateString("en-US", { dateStyle: "medium", timeZone: "UTC" })}
          </time>
        )}
        {date && tagList.length > 0 && " · "}
        {tagList.map((tag, i) => (
          <>
            {i > 0 && ", "}
            <a href={resolveRelative(fileData.slug!, `tags/${slugTag(tag)}` as FullSlug)}>{tag}</a>
          </>
        ))}
      </p>
    </div>
  )
}

export default (() => PostMeta) satisfies QuartzComponentConstructor
