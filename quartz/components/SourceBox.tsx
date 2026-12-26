// @ts-ignore
import script from "./scripts/sourceBox.inline"
import { QuartzComponent, QuartzComponentConstructor } from "./types"

// leahpri.me: a small box with the source, when you hover over a citation or footnote number.
// It draws nothing on the page itself; the script makes the box (see scripts/sourceBox.inline.ts).
const SourceBox: QuartzComponent = () => null
SourceBox.afterDOMLoaded = script

export default (() => SourceBox) satisfies QuartzComponentConstructor
