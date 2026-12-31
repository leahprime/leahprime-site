#!/usr/bin/env node
// Checks every page in content/ before it goes live. Run it with:
//   node scripts/check-posts.mjs
// The pre-push hook in .githooks runs it on every push. It changes nothing; it
// lists problems and exits with an error if there are any.
// The rules it enforces are written up in planning/site-guide.md.

import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"
import * as yaml from "js-yaml"

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..")
const contentDir = path.resolve(process.argv[2] ?? path.join(root, "content"))

// Each category and the page that lists it.
const CATEGORIES = {
  "field-note": "field-notes",
  reflection: "reflections",
  essay: "essays",
  review: "reviews",
  reading: "reading",
  film: "film",
}

const problems = []
const files = fs
  .readdirSync(contentDir, { recursive: true })
  .filter((f) => f.endsWith(".md"))
  .sort()
const slugs = new Set(files.map((f) => f.replace(/\.md$/, "").split(path.sep).join("/")))

const bibFile = path.join(contentDir, "..", "bibliography.bib")
const citeKeys = new Set(
  fs.existsSync(bibFile)
    ? [...fs.readFileSync(bibFile, "utf8").matchAll(/^@\w+\{([^,\s]+),/gm)].map((m) => m[1])
    : [],
)

const isDate = (v) => {
  if (typeof v !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(v)) return false
  const d = new Date(`${v}T00:00:00Z`)
  return !Number.isNaN(d.getTime()) && d.toISOString().startsWith(v)
}
const now = new Date()
const today = [now.getFullYear(), now.getMonth() + 1, now.getDate()]
  .map((n) => String(n).padStart(2, "0"))
  .join("-")
const linkTarget = (link) => link.split("|")[0].split("#")[0].trim()

for (const file of files) {
  const slug = file.replace(/\.md$/, "").split(path.sep).join("/")
  const add = (message) => problems.push(`${file}: ${message}`)
  const raw = fs.readFileSync(path.join(contentDir, file), "utf8")
  const parts = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/)
  if (!parts) {
    add("has no properties block at the top")
    continue
  }

  let props
  try {
    // JSON_SCHEMA keeps dates as the text that was typed.
    props = yaml.load(parts[1], { schema: yaml.JSON_SCHEMA }) ?? {}
  } catch (e) {
    add(`properties can't be read (${e.reason ?? e.message})`)
    continue
  }
  const body = parts[2]
  const prose = body.replace(/```[\s\S]*?```/g, "").replace(/`[^`\n]*`/g, "")

  // Every page
  for (const key of ["title", "description"]) {
    if (typeof props[key] !== "string" || !props[key].trim()) add(`${key} is missing`)
  }
  if (props.type !== "leahpri-post" && props.type !== "page") {
    add(`type is "${props.type ?? ""}"; use leahpri-post for posts and page for other pages`)
  }
  for (const key of ["created", "modified", "published"]) {
    if (props[key] && !isDate(props[key])) add(`${key} should be a real date as YYYY-MM-DD`)
  }
  if (/<!--|%%/.test(prose)) add("still has a template comment (<!-- --> or %%)")
  if (/\{\{.*?\}\}/.test(raw)) add("still has a template placeholder ({{ }})")
  if (/Quotation, if any/.test(prose)) add("still has the template's epigraph")
  if (/^#{1,6}[ \t]*$/m.test(prose)) add("has an empty heading")
  if (/^#{1,6} .*:[ \t]*$/m.test(prose)) add("has a heading that ends with a colon")
  if (/^[ \t]*[-*][ \t]*$/m.test(prose)) add("has an empty bullet")
  if (!body.trim()) add("has no text")

  // Links
  for (const [, link] of prose.matchAll(/\[\[([^\]]+)\]\]/g)) {
    const target = linkTarget(link)
    if (target && !slugs.has(target)) add(`links to [[${target}]], which isn't a page on the site`)
  }
  if (/\[https?:\/\/[^\]\s]+\](?!\()/.test(prose)) add("has a web address in brackets with no link")
  for (const [, url] of prose.matchAll(/!\[[^\]]*\]\((https:\/\/(?:x|twitter)\.com\/[^)]*)\)/g)) {
    if (!/\/status\/\d+$/.test(url)) add(`post embed should end after the status number: ${url}`)
  }

  for (const [, src] of prose.matchAll(/!\[[^\]]*\]\(<?([^)>\s]+)[^)]*\)/g)) {
    if (/^https?:/.test(src)) continue
    const image = path.join(contentDir, src.startsWith("/") ? "" : path.dirname(file), src)
    if (!fs.existsSync(image) && !fs.existsSync(decodeURI(image))) {
      add(`shows an image that isn't on the site: ${src}`)
    }
  }

  // Footnotes and citations
  const defined = new Set([...prose.matchAll(/^\[\^([^\]]+)\]:/gm)].map((m) => m[1]))
  const used = new Set([...prose.matchAll(/\[\^([^\]]+)\](?!:)/g)].map((m) => m[1]))
  for (const n of used) if (!defined.has(n)) add(`footnote [^${n}] has no text`)
  for (const n of defined) if (!used.has(n)) add(`footnote [^${n}] is never used`)
  for (const [, cite] of prose.matchAll(/\[([^\]]*@[^\]]*)\](?!\()/g)) {
    for (const [, key] of cite.matchAll(/(?:^|[\s;-])@([\w:-]+)/g)) {
      if (!citeKeys.has(key)) add(`cites @${key}, which isn't in bibliography.bib`)
    }
  }

  if (props.type !== "leahpri-post") continue

  // Posts only
  if (!(props.form in CATEGORIES)) {
    add(`form is "${props.form ?? ""}"; use one of: ${Object.keys(CATEGORIES).join(", ")}`)
  } else if (!slugs.has(CATEGORIES[props.form])) {
    add(`its category page, ${CATEGORIES[props.form]}.md, is missing`)
  }
  if (props.status !== "posted") add(`status is "${props.status ?? ""}"; it should be posted`)
  for (const key of ["created", "published"]) if (!props[key]) add(`${key} is missing`)
  if (isDate(props.published) && props.published > today) add("published is in the future")
  if (props.slug !== slug) add(`slug is "${props.slug ?? ""}" but the file is ${slug}.md`)
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) add("file name should be lowercase with hyphens")
  if (/^field note\b/i.test(props.title ?? "")) add('title should leave out "Field Note"')

  for (const key of ["tags", "aliases", "related", "sources"]) {
    if (props[key] != null && !Array.isArray(props[key])) add(`${key} should be a list`)
  }
  const list = (key) => (Array.isArray(props[key]) ? props[key].map(String) : [])
  if (list("tags").length === 0) add("has no tags")
  for (const tag of list("tags")) {
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(tag)) add(`tag "${tag}" should be lowercase with hyphens`)
  }

  // "See also" shows the same posts as the related property.
  const related = list("related").map((r) => linkTarget(r.replace(/^\[\[|\]\]$/g, "")))
  for (const r of related) if (!slugs.has(r)) add(`related post "${r}" isn't a page on the site`)
  const seeAlso = prose.split(/^## See also[ \t]*$/m)[1]?.split(/^(?:#{1,2} |\[\^)/m)[0]
  const shown = [...(seeAlso ?? "").matchAll(/\[\[([^\]]+)\]\]/g)].map((m) => linkTarget(m[1]))
  if ([...related].sort().join() !== [...shown].sort().join()) {
    add("See also doesn't match the related property")
  }
}

if (problems.length > 0) {
  console.error(`Not ready to publish. ${problems.length} problem(s):\n`)
  for (const p of problems) console.error(`  - ${p}`)
  process.exit(1)
}
console.log(`Ready to publish: ${files.length} pages checked, no problems.`)
