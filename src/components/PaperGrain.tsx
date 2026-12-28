/** Repeating paper grain, painted as a background layer of the scrolling sheet. */
export function PaperGrain() {
  return (
    <div className="grain" aria-hidden="true">
      <span className="grain-mottle" />
      <span className="grain-noise" />
      <span className="grain-fibers" />
    </div>
  )
}
