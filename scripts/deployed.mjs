#!/usr/bin/env node
// After a push, waits for Cloudflare to finish and checks the live site:
//   node scripts/deployed.mjs
// Every page in content/ should load, and embedded posts from X should have their text.
// Needs the GitHub command line tool (gh). It changes nothing.

import fs from "node:fs"
import path from "node:path"
import { spawnSync } from "node:child_process"
import { fileURLToPath } from "node:url"

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..")
const SITE = "https://leahpri.me"
const REPO = "leahprime/leahprime-site"
const LIMIT = 6 * 60 * 1000

const run = (cmd, ...args) => spawnSync(cmd, args, { cwd: root, encoding: "utf8" })
const stop = (message) => {
  console.error(message)
  process.exit(1)
}
const wait = (ms) => new Promise((done) => setTimeout(done, ms))

const sha = run("git", "rev-parse", "origin/v5").stdout.trim()
if (run("git", "rev-parse", "HEAD").stdout.trim() !== sha) {
  console.warn("Note: this computer has commits that aren't pushed. Checking the last push.")
}

const start = Date.now()
let build
while (true) {
  const found = run(
    "gh",
    "api",
    `repos/${REPO}/commits/${sha}/check-runs`,
    "--jq",
    '[.check_runs[] | select(.name | startswith("Workers Builds")) | {status, conclusion}][0]',
  )
  if (found.status !== 0) stop(`Can't ask GitHub about the deploy: ${found.stderr.trim()}`)
  build = JSON.parse(found.stdout.trim() || "null") // empty until the build starts
  if (build?.status === "completed") break
  if (Date.now() - start > LIMIT)
    stop("The deploy hasn't finished. Check the Cloudflare dashboard.")
  await wait(8000)
}
if (build.conclusion !== "success") {
  stop(`Cloudflare's build ended with "${build.conclusion}", so the live site didn't change.`)
}

const pages = fs
  .readdirSync(path.join(root, "content"))
  .filter((f) => f.endsWith(".md"))
  .map((f) => f.replace(/\.md$/, "").replace(/^index$/, ""))
const check = async (page) => {
  const res = await fetch(`${SITE}/${page}`)
  if (!res.ok) return `/${page} answered ${res.status}`
  return (await res.text()).includes(">Tweet by @") ? `/${page} lost the text of a post from X` : ""
}
const problems = async () => (await Promise.all(pages.map(check))).filter(Boolean)
let found = await problems()
if (found.length > 0) {
  await wait(20000) // the first minute after a deploy can be patchy
  found = await problems()
}
if (found.length > 0) stop(`Deployed, with problems:\n${found.map((p) => `  - ${p}`).join("\n")}`)
console.log(`Live: ${sha.slice(0, 8)} is on ${SITE}, and all ${pages.length} pages load.`)
