type StinginRogerProps = {
  size?: number
  title?: string
}

/** Tom's Stingin' Roger bee: paper keyed out, ink cutout for the top bar. */
export function StinginRoger({
  title = "Stingin' Roger",
}: StinginRogerProps) {
  return <span className="stingin-roger" role="img" aria-label={title} />
}
