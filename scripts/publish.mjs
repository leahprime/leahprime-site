#!/usr/bin/env node
// Copies finished posts from Obsidian into content/, ready to commit and push.
//
//   node scripts/publish.mjs "On sleeping well"   publish or update one post
//   node scripts/publish.mjs --all                update every post marked posted
//
//   --dry-run   say what would happen, change nothing
//   --revised   also set `modified` to today (for a meaningful revision)
//
// Obsidian is the only place posts are edited: this rewrites the site copy each
// time. In the Obsidian note it fills in status, published, slug and words (the
// word count), and nothing else. It doesn't commit or push.
//
// It needs to know where the posts folder is, once per computer:
//   git config site.vault "/path/to/vault/Leahpri.me"

import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import { spawnSync } from "node:child_process"
import { fileURLToPath } from "node:url"
import * as yaml from "js-yaml"

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..")
const contentDir = path.join(root, "content")

const flags = new Set(process.argv.slice(2).filter((a) => a.startsWith("--")))
const names = process.argv.slice(2).filter((a) => !a.startsWith("--"))
const stop = (message) => {
  console.error(message)
  process.exit(1)
}
for (const f of flags) {
  if (!["--all", "--dry-run", "--revised"].includes(f)) stop(`Unknown option: ${f}`)
}
if (flags.has("--all") === names.length > 0) {
  stop('Name one or more posts, or use --all. Example: node scripts/publish.mjs "On sleeping well"')
}

const vault =
  process.env.SITE_VAULT ||
  spawnSync("git", ["config", "site.vault"], { cwd: root, encoding: "utf8" }).stdout.trim()
if (!vault || !fs.existsSync(vault)) {
  stop('Can\'t find the posts folder. Set it with: git config site.vault "/path/to/Leahpri.me"')
}

const now = new Date()
const today = [now.getFullYear(), now.getMonth() + 1, now.getDate()]
  .map((n) => String(n).padStart(2, "0"))
  .join("-")
const slugify = (s) =>
  s
    .normalize("NFKD")
    .replace(/[\u0300-\u036f'’]/g, "")
    .replace(/&/g, " and ")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
const PREFIX = /^Field Note\s*[-:–]\s*/i

// Read every post in the folder.
const posts = []
const unreadable = []
for (const file of fs.readdirSync(vault, { recursive: true })) {
  if (!file.endsWith(".md")) continue
  const full = path.join(vault, file)
  const raw = fs.readFileSync(full, "utf8")
  const parts = raw.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/)
  if (!parts) continue
  let props
  try {
    props = yaml.load(parts[1], { schema: yaml.JSON_SCHEMA }) ?? {}
  } catch (e) {
    unreadable.push({ file, reason: e.reason ?? e.message })
    continue
  }
  if (props.type !== "leahpri-post") continue
  const name = path.basename(file, ".md")
  const title = String(props.title || name).replace(PREFIX, "")
  posts.push({
    file,
    full,
    raw,
    props,
    name,
    title,
    fm: parts[1],
    body: parts[2],
    slug: props.slug || slugify(title),
  })
}

const key = (s) => s.trim().toLowerCase()

// A note with broken properties only gets in the way if it's one of the posts being published.
for (const { file, reason } of unreadable) {
  const message = `${file}: properties can't be read (${reason})`
  const wanted = names.some((n) => key(n) === key(path.basename(file, ".md")))
  if (wanted || flags.has("--all")) stop(message)
  console.warn(`Skipped ${message}`)
}

const matches = (p, wanted) =>
  [p.name, p.name.replace(PREFIX, ""), String(p.props.title ?? ""), p.title, p.slug].some(
    (n) => key(n) === key(wanted),
  )
const find = (wanted) => posts.filter((p) => matches(p, wanted))

const chosen = flags.has("--all") ? posts.filter((p) => p.props.status === "posted") : []
for (const n of names) {
  const found = find(n)
  if (found.length === 0) {
    stop(`No post called "${n}". Posts:\n${posts.map((p) => `  - ${p.title}`).join("\n")}`)
  }
  if (found.length > 1) stop(`"${n}" matches more than one post; use its slug`)
  if (!chosen.includes(found[0])) chosen.push(found[0])
}

const problems = []
const isLive = (p) => chosen.includes(p) || fs.existsSync(path.join(contentDir, `${p.slug}.md`))

// Turns the inside of an Obsidian link into the site's version.
const siteLink = (inner, post, withLabel) => {
  const [target, ...rest] = inner.split("|")
  const [page, ...anchor] = target.split("#")
  const hash = anchor.length ? `#${anchor.join("#")}` : ""
  if (!page.trim()) return inner // a link within the same page
  const [to] = find(page)
  if (to) {
    if (!isLive(to)) {
      problems.push(`${post.title}: links to "${to.title}", which isn't on the site yet`)
    }
    const label = rest.length ? rest.join("|") : to.title
    return to.slug + hash + (withLabel ? `|${label}` : "")
  }
  if (!fs.existsSync(path.join(contentDir, `${page.trim()}.md`))) {
    problems.push(`${post.title}: links to [[${page.trim()}]], which isn't on the site`)
  }
  return inner
}

const setProp = (fm, name, value) => {
  const line = new RegExp(`^${name}:.*$`, "m")
  return line.test(fm) ? fm.replace(line, () => `${name}: ${value}`) : `${fm}\n${name}: ${value}`
}

// Sets code aside, so comments and [[links]] shown as examples are left as typed.
const setCodeAside = (body) => {
  const saved = []
  const text = body.replace(/^([ \t]*)(`{3,}|~{3,})[\s\S]*?^[ \t]*\2|`[^`\n]+`/gm, (code) => {
    saved.push(code)
    return `\u0000${saved.length - 1}\u0000`
  })
  return { text, putBack: (s) => s.replace(/\u0000(\d+)\u0000/g, (_, i) => saved[i]) }
}

// Counts the words a reader sees: headings, text and footnotes, but not comments,
// embeds, web addresses or the See also list.
const countWords = (body) =>
  body
    .replace(/<!--[\s\S]*?-->|%%[\s\S]*?%%/g, " ")
    .replace(/^## See also[ \t]*\n(?:[ \t]*\n|[-*](?:[ \t].*)?(?:\n|$))*/m, "")
    .replace(/!\[\[[^\]]*\]\]|!\[[^\]]*\]\([^)]*\)/g, " ")
    .replace(/\[\[(?:[^\]|]*\|)?([^\]]*)\]\]/g, "$1")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/\[\^[^\]]+\]:?|\[@[^\]]+\]|https?:\/\/\S+/g, " ")
    .split(/\s+/)
    .filter((w) => /[\p{L}\p{N}]/u.test(w)).length

const results = chosen.map((post) => {
  // The Obsidian note: fill in what publishing decides.
  let fm = post.fm
  if (post.props.status !== "posted") fm = setProp(fm, "status", "posted")
  if (!post.props.published) fm = setProp(fm, "published", today)
  if (!post.props.slug) fm = setProp(fm, "slug", post.slug)
  if (flags.has("--revised")) fm = setProp(fm, "modified", today)
  // count_words: false keeps a post out of the word goal.
  const words = String(post.props.count_words) === "false" ? 0 : countWords(post.body)
  const note = `---\n${setProp(fm, "words", words)}\n---\n${post.body}`

  // The site copy.
  const siteFm = fm
    .replace(/\n(?:words|count_words):.*$/gm, "") // only for the word goal in Obsidian
    .replace(/^title:.*$/m, (l) => l.replace(/^(title:\s*["']?)Field Note\s*[-:–]\s*/i, "$1"))
    .replace(/^related:.*(?:\n[ \t]+-.*)*/m, (block) =>
      block.replace(/\[\[([^\]]+)\]\]/g, (_, l) => `[[${siteLink(l, post, false)}]]`),
    )
  const code = setCodeAside(post.body)
  let body = code.text
    .replace(/<!--[\s\S]*?-->[ \t]*\n?/g, "")
    .replace(/%%[\s\S]*?%%[ \t]*\n?/g, "")
    .replace(/^> \[!epigraph\][^\n]*\n> Quotation, if any\.[^\n]*\n> — Author, \*Work\*\n*/m, "")
  if (/!\[\[[^\]]+\.(?:png|jpe?g|gif|webp|svg|pdf|mp3|mp4|mov)/i.test(body)) {
    problems.push(`${post.title}: has an attached file, which this script can't copy yet`)
  }

  // "See also" always comes from the related property.
  const related = (Array.isArray(post.props.related) ? post.props.related : []).map((r) =>
    String(r).replace(/^\[\[|\]\]$/g, ""),
  )
  const seeAlso = /^## See also[ \t]*\n(?:[ \t]*\n|[-*](?:[ \t].*)?(?:\n|$))*/m
  const typed = [...(body.match(seeAlso)?.[0] ?? "").matchAll(/\[\[([^\]]+)\]\]/g)]
  for (const [, l] of typed) {
    const [to] = find(l.split("|")[0].split("#")[0])
    if (!related.some((r) => to && matches(to, r.split("|")[0]))) {
      problems.push(`${post.title}: "${l}" is under See also but not in the related property`)
    }
  }
  body = body.replace(seeAlso, "")
  if (related.length > 0) {
    const section = `## See also\n${related.map((r) => `- [[${r}]]`).join("\n")}\n`
    const notes = body.search(/^\[\^[^\]]+\]:/m)
    body =
      notes === -1
        ? `${body.trimEnd()}\n\n${section}`
        : `${body.slice(0, notes).trimEnd()}\n\n${section}\n${body.slice(notes)}`
  }
  body = body.replace(/(?<!!)\[\[([^\]]+)\]\]/g, (_, l) => `[[${siteLink(l, post, true)}]]`)
  const page = `---\n${siteFm}\n---\n\n${code.putBack(body).trim()}\n`

  const target = path.join(contentDir, `${post.slug}.md`)
  const before = fs.existsSync(target) ? fs.readFileSync(target, "utf8") : null
  return { post, note, page, target, before }
})

// Test the result in a temporary copy, so a post with problems changes nothing.
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "publish-"))
try {
  fs.cpSync(contentDir, path.join(tmp, "content"), { recursive: true })
  fs.cpSync(path.join(root, "bibliography.bib"), path.join(tmp, "bibliography.bib"))
  for (const r of results) {
    fs.writeFileSync(path.join(tmp, "content", path.basename(r.target)), r.page)
  }
  const check = spawnSync(
    process.execPath,
    [path.join(root, "scripts", "check-posts.mjs"), path.join(tmp, "content")],
    { encoding: "utf8" },
  )
  if (check.status !== 0) {
    const lines = check.stderr
      .split("\n")
      .filter((l) => /^ {2}- (?!.*isn't a page on the site)/.test(l))
    problems.push(...lines.map((l) => l.slice(4)))
    if (problems.length === 0) problems.push(check.stderr.trim())
  }
} finally {
  fs.rmSync(tmp, { recursive: true, force: true })
}
if (problems.length > 0) {
  stop(
    `Nothing was published. Fix these in Obsidian first:\n${problems.map((p) => `  - ${p}`).join("\n")}`,
  )
}

const dry = flags.has("--dry-run")
let changed = 0
for (const { post, note, page, target, before } of results) {
  if (note !== post.raw && !dry) fs.writeFileSync(post.full, note)
  if (before === page) {
    console.log(`No changes: ${post.title}`)
    continue
  }
  changed++
  if (!dry) fs.writeFileSync(target, page)
  const verb = before === null ? "Added" : "Updated"
  console.log(`${dry ? "Would be " + verb.toLowerCase() : verb}: ${post.title} (/${post.slug})`)
}
// Tags are worth having once two posts share them, so point out new ones.
const tagsOf = (p) => (Array.isArray(p.props.tags) ? p.props.tags.map(String) : [])
const others = (post) => posts.filter((p) => p !== post && p.props.status === "posted")
for (const { post, before } of results) {
  const used = new Set(others(post).flatMap(tagsOf))
  const fresh = tagsOf(post).filter((t) => !used.has(t) && !before?.includes(`  - ${t}\n`))
  if (fresh.length > 0) {
    console.log(`\nNo other post uses these tags yet: ${fresh.join(", ")}`)
    console.log(`Tags in use: ${[...used].sort().join(", ")}`)
  }
}
if (changed > 0 && !dry) {
  console.log(
    "\nNext: look it over with `git diff`, commit, push, then run `node scripts/deployed.mjs`.",
  )
}
