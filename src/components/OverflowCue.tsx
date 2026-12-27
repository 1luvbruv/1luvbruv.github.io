import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react'

type OverflowCueProps = {
  children: ReactNode
  className?: string
  scrollerClassName: string
  scrollerAs?: 'nav' | 'div'
  ariaLabel?: string
  activeSelector?: string
  scrollKey?: string
}

export function OverflowCue({
  children,
  className,
  scrollerClassName,
  scrollerAs = 'div',
  ariaLabel,
  activeSelector,
  scrollKey,
}: OverflowCueProps) {
  const scrollerRef = useRef<HTMLElement | null>(null)
  const [edges, setEdges] = useState({ left: false, right: false })

  const setScroller = useCallback((node: HTMLElement | null) => {
    scrollerRef.current = node
  }, [])

  const update = useCallback(() => {
    const el = scrollerRef.current
    if (!el) return
    const left = el.scrollLeft > 2
    const right = el.scrollLeft + el.clientWidth < el.scrollWidth - 2
    setEdges((current) =>
      current.left === left && current.right === right
        ? current
        : { left, right },
    )
  }, [])

  const revealActive = useCallback(() => {
    const el = scrollerRef.current
    if (!el || !activeSelector) return
    const active = el.querySelector(activeSelector)
    if (!(active instanceof HTMLElement)) return
    const scrollerBox = el.getBoundingClientRect()
    const activeBox = active.getBoundingClientRect()
    const gutter = 44
    if (activeBox.right > scrollerBox.right - gutter) {
      el.scrollBy({
        left: activeBox.right - (scrollerBox.right - gutter),
        behavior: 'smooth',
      })
    } else if (activeBox.left < scrollerBox.left + gutter) {
      el.scrollBy({
        left: activeBox.left - (scrollerBox.left + gutter),
        behavior: 'smooth',
      })
    }
  }, [activeSelector])

  useEffect(() => {
    const el = scrollerRef.current
    if (!el) return
    update()
    el.addEventListener('scroll', update, { passive: true })
    const observer = new ResizeObserver(update)
    observer.observe(el)
    for (const child of el.children) observer.observe(child)
    window.addEventListener('resize', update)
    void document.fonts?.ready.then(() => {
      update()
      revealActive()
    })
    return () => {
      el.removeEventListener('scroll', update)
      observer.disconnect()
      window.removeEventListener('resize', update)
    }
  }, [revealActive, update])

  const overflowReady = edges.left || edges.right

  useEffect(() => {
    revealActive()
    const timer = window.setTimeout(() => {
      revealActive()
      update()
    }, 360)
    return () => window.clearTimeout(timer)
  }, [revealActive, scrollKey, overflowReady, update])

  const nudge = (direction: -1 | 1) => {
    scrollerRef.current?.scrollBy({
      left: direction * 140,
      behavior: 'smooth',
    })
  }

  const Scroller = scrollerAs

  return (
    <div
      className={`overflow-cue${edges.left ? ' has-left' : ''}${edges.right ? ' has-right' : ''}${className ? ` ${className}` : ''}`}
    >
      {edges.left ? (
        <>
          <div className="overflow-cue-fade is-left" aria-hidden="true" />
          <button
            type="button"
            className="overflow-cue-btn is-left"
            aria-label="Scroll left"
            onClick={() => nudge(-1)}
          >
            ‹
          </button>
        </>
      ) : null}
      <Scroller
        ref={setScroller}
        className={scrollerClassName}
        aria-label={ariaLabel}
      >
        {children}
      </Scroller>
      {edges.right ? (
        <>
          <div className="overflow-cue-fade is-right" aria-hidden="true" />
          <button
            type="button"
            className="overflow-cue-btn is-right"
            aria-label="Scroll right"
            onClick={() => nudge(1)}
          >
            ›
          </button>
        </>
      ) : null}
    </div>
  )
}
