type StinginRogerProps = {
  size?: number
  title?: string
}

/** Tom's Stingin' Roger bee: paper keyed out, ink cutout for the top bar. */
export function StinginRoger({
  size = 48,
  title = "Stingin' Roger",
}: StinginRogerProps) {
  return (
    <img
      className="stingin-roger"
      src="/assets/stingin-roger.png"
      height={size}
      alt={title}
      draggable={false}
    />
  )
}
