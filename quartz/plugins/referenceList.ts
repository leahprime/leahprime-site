import type { Element, ElementContent, Root } from "hast"
import { SKIP, visit } from "unist-util-visit"
import type { QuartzTransformerPlugin } from "./types"

// A web address, without the punctuation that ends a sentence.
const ADDRESS = /(https?:\/\/\S*[^\s.,;)])/

const hasClass = (el: Element, name: string) =>
  Array.isArray(el.properties.className) && el.properties.className.includes(name)

function linkAddresses(list: Element) {
  visit(list, "text", (text, index, parent) => {
    if (index === undefined || !parent || (parent as Element).tagName === "a") return
    const parts = text.value.split(ADDRESS)
    if (parts.length === 1) return
    const linked = parts.map((value, i): ElementContent =>
      i % 2 === 0
        ? { type: "text", value }
        : {
            type: "element",
            tagName: "a",
            properties: { href: value, className: ["external"] },
            children: [{ type: "text", value }],
          },
    )
    parent.children.splice(index, 1, ...linked)
    return [SKIP, index + linked.length]
  })
}

/**
 * leahpri.me: gives the reference list at the end of a post a heading, and makes its web addresses
 * links. The citations plugin makes the list, so this has to run after it (see quartz.ts).
 */
export const ReferenceList: QuartzTransformerPlugin = () => ({
  name: "ReferenceList",
  htmlPlugins: () => [
    () => (tree: Root) => {
      visit(tree, "element", (el, index, parent) => {
        if (index === undefined || !parent || !hasClass(el, "references")) return
        linkAddresses(el)
        parent.children.splice(index, 0, {
          type: "element",
          tagName: "h2",
          properties: { id: "references" },
          children: [{ type: "text", value: "References" }],
        })
        return [SKIP, index + 2]
      })
    },
  ],
})
