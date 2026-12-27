import { cloneElement, ComponentChildren, isValidElement } from "preact"
import { PageTypePluginEntry, VirtualPage } from "../plugins/types"
import { QuartzComponent, QuartzComponentConstructor } from "./types"

// leahpri.me: every label on the site is in sentence case. Quartz and its plugins have a few in
// title case, and no setting for them, so they're changed here.
const LABELS: Record<string, string> = {
  "Table of Contents": "Table of contents",
  "Tag Index": "Tag index",
  "Not Found": "Not found",
  "Return to Homepage": "Return to homepage",
}
const relabel = (text: string) => LABELS[text] ?? text

const relabelAll = (node: ComponentChildren): ComponentChildren => {
  if (typeof node === "string") return relabel(node)
  if (Array.isArray(node)) return node.map(relabelAll)
  if (!isValidElement(node)) return node
  const { children } = node.props as { children?: ComponentChildren }
  return children === undefined ? node : cloneElement(node, {}, relabelAll(children))
}

/** Wraps a component, such as the table of contents. */
export const sentenceCase =
  (original: QuartzComponentConstructor<any>): QuartzComponentConstructor<any> =>
  (opts) => {
    const Original = original(opts)
    const SentenceCase: QuartzComponent = (props) => <>{relabelAll(Original(props))}</>
    return Object.assign(SentenceCase, Original)
  }

/** Wraps a page type that makes its own pages, such as the tag index and the not-found page. */
export const sentenceCasePages = (pageType: PageTypePluginEntry): PageTypePluginEntry => {
  const { generate, body } = pageType
  return {
    ...pageType,
    generate:
      generate &&
      (async (...args: never[]) =>
        (await generate(...args)).map((page: VirtualPage) => {
          const data = page.data as { description?: string; frontmatter?: { title?: string } }
          if (data.description) data.description = relabel(data.description)
          if (data.frontmatter?.title) data.frontmatter.title = relabel(data.frontmatter.title)
          return { ...page, title: relabel(page.title) }
        })),
    body: sentenceCase(body as QuartzComponentConstructor),
  }
}
