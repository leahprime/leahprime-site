import { computePosition, flip, inline, offset, shift } from "@floating-ui/dom"

// leahpri.me: hovering over a citation shows its entry from the reference list, and hovering over
// a footnote number shows the note. Other links open nothing (enablePopovers is off).
const SOURCES = 'a[href^="#bib-"], a[data-footnote-ref]'
const ID = "source-box"
let current: HTMLAnchorElement | undefined
let timer: number | undefined

function contentsFor(link: HTMLAnchorElement) {
  const source = document.getElementById(decodeURIComponent(link.hash.slice(1)))
  if (!source) return
  const copy = source.cloneNode(true) as HTMLElement
  copy.querySelectorAll("[data-footnote-backref]").forEach((el) => el.remove())
  copy.querySelectorAll("[id]").forEach((el) => el.removeAttribute("id"))
  linkAddresses(copy)
  return [...copy.childNodes]
}

// The reference list has web addresses as plain text. Make them links.
function linkAddresses(el: HTMLElement) {
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT)
  const texts: Text[] = []
  while (walker.nextNode()) texts.push(walker.currentNode as Text)
  for (const text of texts) {
    if (text.parentElement?.closest("a")) continue
    const parts = text.data.split(/(https?:\/\/\S*[^\s.,;)])/)
    if (parts.length === 1) continue
    text.replaceWith(
      ...parts.map((part, i) => {
        if (i % 2 === 0) return part
        const a = document.createElement("a")
        a.href = a.textContent = part
        a.className = "external"
        return a
      }),
    )
  }
}

async function show(link: HTMLAnchorElement) {
  hide()
  const contents = contentsFor(link)
  if (!contents) return
  current = link
  const box = document.createElement("div")
  box.id = ID
  box.setAttribute("role", "tooltip")
  box.append(...contents)
  document.body.appendChild(box)
  const { x, y } = await computePosition(link, box, {
    strategy: "fixed",
    placement: "top",
    middleware: [inline(), offset(8), flip(), shift({ padding: 16 })],
  })
  box.style.left = `${Math.round(x)}px`
  box.style.top = `${Math.round(y)}px`
  box.classList.add("shown")
}

function hide() {
  window.clearTimeout(timer)
  current = undefined
  document.getElementById(ID)?.remove()
}

function later(action: () => void, ms: number) {
  window.clearTimeout(timer)
  timer = window.setTimeout(action, ms)
}

const sourceLink = (target: EventTarget | null) =>
  (target as Element | null)?.closest?.<HTMLAnchorElement>(SOURCES)

document.addEventListener("pointerover", (e) => {
  // On a touch screen, a tap goes to the source as usual.
  if (e.pointerType === "touch") return
  const link = sourceLink(e.target)
  if (link && link !== current) later(() => show(link), 120)
  // Stay open while the pointer is on the link or in the box, so its links can be clicked.
  else if (link || (e.target as Element).closest?.(`#${ID}`)) window.clearTimeout(timer)
  else later(hide, 200)
})
document.addEventListener("focusin", (e) => {
  const link = sourceLink(e.target)
  if (link?.matches(":focus-visible")) show(link)
  else if (!(e.target as Element).closest?.(`#${ID}`)) hide()
})
document.addEventListener("keydown", (e) => e.key === "Escape" && hide())
document.addEventListener("scroll", hide, { passive: true })
document.addEventListener("nav", hide)
