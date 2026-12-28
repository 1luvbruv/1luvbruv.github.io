import { navigate } from '../lib/route.ts'

/** Watermark (Mark) circular colophon, bottom of every sheet. */
export function MarkStamp() {
  return (
    <a
      className="mark-stamp"
      href="#/cartoons/watermark-mark"
      aria-label="Open Watermark"
      onClick={(event) => {
        event.preventDefault()
        navigate('cartoons', 'watermark-mark')
      }}
    >
      <img
        src="/assets/watermark-mark.png"
        width={52}
        height={52}
        alt=""
        draggable={false}
      />
    </a>
  )
}
