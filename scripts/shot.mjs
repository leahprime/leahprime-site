#!/usr/bin/env node
// Builds the site and takes a picture of a page, in dark and light mode, as one image:
//   node scripts/shot.mjs the-dsm-and-mental-health-care --crop blockquote
//
//   --crop "css"   only the first match, with some space around it
//   --mobile       phone width
//   --live         the live site instead of a fresh build
//   --out file     where to save it (a temporary file if left out)
//
// Needs Google Chrome. It uses its own empty profile and doesn't touch `public`.

import fs from "node:fs"
import http from "node:http"
import os from "node:os"
import path from "node:path"
import { spawn, spawnSync } from "node:child_process"
import { fileURLToPath } from "node:url"
import { parseArgs } from "node:util"

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..")
const CHROME = process.env.CHROME || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
const { values: opt, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    crop: { type: "string" },
    mobile: { type: "boolean" },
    live: { type: "boolean" },
    out: { type: "string" },
  },
})
const page = (positionals[0] ?? "").replace(/^\/|^index$/g, "")
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "shot-"))
const out = path.resolve(opt.out ?? path.join(os.tmpdir(), `shot-${page || "home"}.png`))
let server, chrome

const TYPES = {
  ".html": "text/html",
  ".css": "text/css",
  ".js": "text/javascript",
  ".json": "application/json",
  ".svg": "image/svg+xml",
  ".png": "image/png",
}

try {
  let site = "https://leahpri.me"
  if (!opt.live) {
    const dir = path.join(tmp, "site")
    const build = spawnSync("npx", ["quartz", "build", "-o", dir], { cwd: root, encoding: "utf8" })
    if (build.status !== 0) throw new Error(`The build failed:\n${build.stdout}${build.stderr}`)
    server = http.createServer((req, res) => {
      const name = path.join(dir, path.normalize(decodeURI(req.url.split("?")[0])))
      const file = [name, `${name}.html`, path.join(name, "index.html")].find(
        (f) => fs.existsSync(f) && fs.statSync(f).isFile(),
      )
      res.writeHead(file ? 200 : 404, { "Content-Type": TYPES[path.extname(file ?? "")] ?? "" })
      res.end(file ? fs.readFileSync(file) : "")
    })
    await new Promise((done) => server.listen(0, "127.0.0.1", done))
    site = `http://127.0.0.1:${server.address().port}`
  }

  chrome = spawn(CHROME, [
    "--headless=new",
    "--remote-debugging-port=0",
    "--hide-scrollbars",
    "--no-first-run",
    `--user-data-dir=${path.join(tmp, "profile")}`,
  ])
  const address = await new Promise((done, fail) => {
    let log = ""
    chrome.on("error", fail)
    chrome.on("exit", () => fail(new Error(`Chrome closed early:\n${log}`)))
    chrome.stderr.on("data", (d) => {
      log += d
      const found = log.match(/DevTools listening on (ws:\S+)/)
      if (found) done(found[1])
    })
  })

  const ws = new WebSocket(address)
  await new Promise((done) => ws.addEventListener("open", done))
  let id = 0
  const waiting = new Map()
  ws.addEventListener("message", ({ data }) => {
    const m = JSON.parse(data)
    const w = waiting.get(m.id)
    if (w) m.error ? w.fail(new Error(m.error.message)) : w.done(m.result)
  })
  const send = (method, params = {}, sessionId) =>
    new Promise((done, fail) => {
      waiting.set(++id, { done, fail })
      ws.send(JSON.stringify({ id, method, params, sessionId }))
    })
  const { targetId } = await send("Target.createTarget", { url: "about:blank" })
  const { sessionId } = await send("Target.attachToTarget", { targetId, flatten: true })
  const tab = (method, params) => send(method, params, sessionId)
  const evaluate = async (expression) => {
    const r = await tab("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true })
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description)
    return r.result.value
  }
  const open = async (url) => {
    await tab("Page.navigate", { url })
    for (let i = 0; i < 100; i++) {
      await new Promise((done) => setTimeout(done, 100))
      const ready = `location.href !== "about:blank" && document.readyState === "complete"`
      if (await evaluate(ready).catch(() => false)) break
    }
    await evaluate("document.fonts.ready.then(() => new Promise((r) => setTimeout(r, 400)))")
  }

  const width = opt.mobile ? 390 : 1200
  const size = (w, h, scale) =>
    tab("Emulation.setDeviceMetricsOverride", {
      width: w,
      height: h,
      deviceScaleFactor: scale,
      mobile: false,
    })
  await tab("Page.enable")
  await size(width, 900, opt.crop ? 2 : 1)
  await open(`${site}/${page}`)
  if (await evaluate("document.title === '404' || !document.querySelector('article')")) {
    throw new Error(`There's no page at /${page}`)
  }

  const shots = []
  for (const theme of ["dark", "light"]) {
    await evaluate(
      `document.documentElement.setAttribute("saved-theme", "${theme}"), new Promise((r) => setTimeout(r, 500))`,
    )
    const clip = await evaluate(`(() => {
      const css = ${JSON.stringify(opt.crop ?? "")}
      const all = { x: 0, y: 0, width: ${width}, height: Math.min(document.documentElement.scrollHeight, 2400) }
      if (!css) return all
      const el = document.querySelector(css)
      if (!el) return null
      const r = el.getBoundingClientRect(), pad = 60
      const x = Math.max(0, r.left - pad), y = Math.max(0, r.top + scrollY - pad)
      return { x, y, width: Math.min(${width} - x, r.width + pad * 2), height: Math.min(1200, r.height + pad * 2) }
    })()`)
    if (!clip) throw new Error(`Nothing on /${page} matches "${opt.crop}"`)
    const { data } = await tab("Page.captureScreenshot", {
      captureBeyondViewport: true,
      clip: { ...clip, scale: 1 },
    })
    shots.push({ data, ...clip })
  }

  // Put both in one image: wide pictures stacked, tall ones side by side.
  const [{ width: w, height: h }] = shots
  const stacked = w > h
  const [W, H] = stacked ? [w, h * 2] : [w * 2, h]
  await size(Math.ceil(W), Math.ceil(H), opt.crop ? 2 : 1)
  const { frameTree } = await tab("Page.getFrameTree")
  await tab("Page.setDocumentContent", {
    frameId: frameTree.frame.id,
    html: `<body style="margin:0;display:flex;flex-direction:${stacked ? "column" : "row"}">${shots
      .map((s) => `<img width="${w}" height="${h}" src="data:image/png;base64,${s.data}">`)
      .join("")}</body>`,
  })
  await evaluate("Promise.all([...document.images].map((i) => i.decode()))")
  const { data } = await tab("Page.captureScreenshot", {})
  fs.writeFileSync(out, Buffer.from(data, "base64"))
  console.log(out)
} catch (e) {
  console.error(e.message)
  process.exitCode = 1
} finally {
  server?.close()
  server?.closeAllConnections()
  if (chrome?.pid) {
    chrome.removeAllListeners("exit")
    const closed = new Promise((done) => chrome.on("exit", done))
    chrome.kill()
    await closed
  }
  fs.rmSync(tmp, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 })
}
process.exit()
