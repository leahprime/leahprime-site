import { QuartzComponent, QuartzComponentConstructor } from "./types"

// leahpri.me: everyone sees dark mode first, whatever their device uses. The button still switches,
// and the site remembers the choice. The darkmode plugin follows the device in two places, and has
// no setting for it, so both are changed here.
const FOLLOWS_DEVICE: [string, string][] = [
  // The mode on a first visit.
  ['window.matchMedia("(prefers-color-scheme: light)").matches?"light":"dark"', '"dark"'],
  // Switching along when the device does, such as at sunset.
  ['t.addEventListener("change",o),', ""],
]

export const darkByDefault =
  (plugin: QuartzComponentConstructor): QuartzComponentConstructor =>
  (opts) => {
    const Darkmode = plugin(opts)
    let script = String(Darkmode.beforeDOMLoaded)
    for (const [from, to] of FOLLOWS_DEVICE) {
      if (!script.includes(from)) {
        throw new Error("The darkmode plugin changed: update quartz/components/DarkByDefault.tsx")
      }
      script = script.replace(from, to)
    }
    const DarkByDefault: QuartzComponent = (props) => <Darkmode {...props} />
    return Object.assign(DarkByDefault, Darkmode, { beforeDOMLoaded: script })
  }
