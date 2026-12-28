import { useCallback, useEffect, useRef, useState } from 'react'
import { ControlDrawer } from '../components/ControlDrawer.tsx'
import { CreditsBlock } from '../components/CreditsBlock.tsx'
import { IndexMark } from '../components/IndexMark.tsx'
import type { CreditRef } from '../data/catalog.ts'
import { DYNAMIC_TEXT_COPY } from '../data/copy.ts'
import { TextWrapEngine, type WrapSettings } from '../lib/textWrap.ts'

type DynamicTextStageProps = {
  inverted: boolean
  onInvert: (value: boolean) => void
  itemIndex: number
  itemCount: number
  credits?: CreditRef[]
}

const DEFAULT_SETTINGS: WrapSettings = {
  fontSize: 16,
  leading: 22,
  radius: 92,
  autoDrift: true,
  inverted: false,
  text: DYNAMIC_TEXT_COPY,
  paper: '#e8e4da',
  ink: '#141412',
}

export function DynamicTextStage({
  inverted,
  onInvert,
  itemIndex,
  itemCount,
  credits,
}: DynamicTextStageProps) {
  const hostRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const engineRef = useRef(new TextWrapEngine())
  const settingsRef = useRef<WrapSettings>({ ...DEFAULT_SETTINGS, inverted })
  const [open, setOpen] = useState(false)
  const [settings, setSettings] = useState<WrapSettings>({
    ...DEFAULT_SETTINGS,
    inverted,
  })
  const [ready, setReady] = useState(false)

  useEffect(() => {
    let alive = true
    const load = async () => {
      const fontSpec = `500 ${settings.fontSize}px "IBM Plex Mono"`
      try {
        await document.fonts.load(fontSpec)
      } catch {
        // Font load threw, wait for ready as fallback
      }
      await document.fonts.ready
      if (alive) {
        engineRef.current.invalidateMeasure()
        setReady(true)
      }
    }
    void load()
    return () => {
      alive = false
    }
  }, [settings.fontSize])

  useEffect(() => {
    setSettings((current) => {
      if (current.inverted === inverted) return current
      const next = { ...current, inverted }
      settingsRef.current = next
      engineRef.current.applySettings(next)
      return next
    })
  }, [inverted])

  const patch = useCallback(
    (partial: Partial<WrapSettings>) => {
      setSettings((current) => {
        const next = { ...current, ...partial }
        settingsRef.current = next
        engineRef.current.applySettings(next)
        return next
      })
      if (partial.inverted !== undefined) {
        onInvert(partial.inverted)
      }
    },
    [onInvert],
  )

  useEffect(() => {
    if (!ready) return
    const canvas = canvasRef.current
    const host = hostRef.current
    if (!canvas || !host) return
    const engine = engineRef.current
    const ctx = canvas.getContext('2d', { alpha: false })
    if (!ctx) return

    let raf = 0
    let last = performance.now()
    let cssW = 0
    let cssH = 0
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)')

    const fit = () => {
      const rect = host.getBoundingClientRect()
      cssW = Math.max(1, rect.width)
      cssH = Math.max(1, rect.height)
      const dpr = Math.min(window.devicePixelRatio || 1, 2.5)
      canvas.width = Math.round(cssW * dpr)
      canvas.height = Math.round(cssH * dpr)
      canvas.style.width = `${cssW}px`
      canvas.style.height = `${cssH}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      engine.resize(cssW, cssH)
      engine.applySettings(settingsRef.current)
    }

    const pointerPos = (event: PointerEvent) => {
      const rect = canvas.getBoundingClientRect()
      return { x: event.clientX - rect.left, y: event.clientY - rect.top }
    }

    const onMove = (event: PointerEvent) => {
      const { x, y } = pointerPos(event)
      engine.setPointer(x, y, true)
    }
    const onLeave = () => engine.setPointer(0, 0, false)
    const onDown = (event: PointerEvent) => {
      if ((event.target as HTMLElement).closest('.drawer')) return
      const { x, y } = pointerPos(event)
      engine.spawnOrNudge(x, y)
    }

    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      const drift = settingsRef.current.autoDrift && !reduceMotion.matches
      const theme = getComputedStyle(host)
      engine.applySettings({
        ...settingsRef.current,
        autoDrift: drift,
        paper: theme.getPropertyValue('--bg').trim() || '#e8e4da',
        ink: theme.getPropertyValue('--fg').trim() || '#141412',
      })
      engine.tick(dt)
      engine.render(ctx)
      raf = requestAnimationFrame(loop)
    }

    const observer = new ResizeObserver(fit)
    observer.observe(host)
    fit()
    canvas.addEventListener('pointermove', onMove)
    canvas.addEventListener('pointerdown', onDown)
    canvas.addEventListener('pointerleave', onLeave)
    canvas.addEventListener('pointercancel', onLeave)
    raf = requestAnimationFrame(loop)

    return () => {
      cancelAnimationFrame(raf)
      observer.disconnect()
      canvas.removeEventListener('pointermove', onMove)
      canvas.removeEventListener('pointerdown', onDown)
      canvas.removeEventListener('pointerleave', onLeave)
      canvas.removeEventListener('pointercancel', onLeave)
    }
  }, [ready])

  return (
    <div className="bleed" ref={hostRef}>
      <canvas
        ref={canvasRef}
        className="bleed-canvas"
        aria-label="Dynamic text wrapping around invisible circular colliders. Move the pointer to carve a void. Click to spawn another orb."
      />
      {!ready ? <p className="bleed-wait">setting type…</p> : null}
      <IndexMark n={itemIndex} of={itemCount} className="bleed-index" />
      <ControlDrawer
        open={open}
        onToggle={() => setOpen((value) => !value)}
        settings={settings}
        onChange={patch}
        defaultText={DYNAMIC_TEXT_COPY}
      />
      <CreditsBlock credits={credits} />
    </div>
  )
}
