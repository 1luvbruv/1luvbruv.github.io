import { useLayoutEffect, useRef } from 'react'

export function PaperGrain() {
  const ref = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const grain = ref.current
    if (!grain) return

    const sync = () => {
      const main = document.querySelector('main.main')
      if (!(main instanceof HTMLElement)) return
      const rect = main.getBoundingClientRect()
      grain.style.top = `${rect.top}px`
      grain.style.left = `${rect.left}px`
      grain.style.width = `${Math.max(0, rect.width)}px`
      grain.style.height = `${Math.max(0, rect.height)}px`
      grain.style.setProperty('--grain-shift-x', `${-main.scrollLeft}px`)
      grain.style.setProperty('--grain-shift-y', `${-main.scrollTop}px`)
    }

    sync()
    const main = document.querySelector('main.main')
    const workspace = document.querySelector('.workspace')
    main?.addEventListener('scroll', sync, { passive: true })
    window.addEventListener('resize', sync)
    const onRoute = () => {
      requestAnimationFrame(sync)
    }
    window.addEventListener('hashchange', onRoute)
    const observer = new ResizeObserver(sync)
    if (main) observer.observe(main)
    if (workspace) observer.observe(workspace)

    return () => {
      main?.removeEventListener('scroll', sync)
      window.removeEventListener('resize', sync)
      window.removeEventListener('hashchange', onRoute)
      observer.disconnect()
    }
  }, [])

  return (
    <div ref={ref} className="grain" aria-hidden="true">
      <span className="grain-mottle" />
      <span className="grain-noise" />
      <span className="grain-fibers" />
    </div>
  )
}
