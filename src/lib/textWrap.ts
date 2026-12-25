export type Collider = {
  id: string
  x: number
  y: number
  r: number
  vx: number
  vy: number
  kind: 'auto' | 'orb' | 'cursor'
}

export type WrapSettings = {
  fontSize: number
  leading: number
  radius: number
  autoDrift: boolean
  inverted: boolean
  text: string
  paper: string
  ink: string
}

type Word = { text: string; width: number }

type Span = { left: number; right: number }

type SpacedContext = CanvasRenderingContext2D & { letterSpacing?: string }

const MAX_ORBS = 6
const INSET = 16
const MIN_SPAN = 12

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value))
}

function mergeIntervals(hits: Span[]): Span[] {
  if (hits.length === 0) return []
  const sorted = [...hits].sort((a, b) => a.left - b.left)
  const merged: Span[] = [{ ...sorted[0] }]
  for (let i = 1; i < sorted.length; i++) {
    const last = merged[merged.length - 1]
    const next = sorted[i]
    if (next.left <= last.right) {
      last.right = Math.max(last.right, next.right)
    } else {
      merged.push({ ...next })
    }
  }
  return merged
}

function lineExclusions(
  lineTop: number,
  lineHeight: number,
  colliders: Collider[],
  pad: number,
): Span[] {
  const y0 = lineTop
  const y1 = lineTop + lineHeight
  const hits: Span[] = []
  for (const collider of colliders) {
    if (collider.y + collider.r <= y0 || collider.y - collider.r >= y1) continue
    const closest = clamp(collider.y, y0, y1)
    const dy = closest - collider.y
    const half = Math.sqrt(Math.max(0, collider.r * collider.r - dy * dy))
    hits.push({
      left: collider.x - half - pad,
      right: collider.x + half + pad,
    })
  }
  return mergeIntervals(hits)
}

function availableSpans(width: number, exclusions: Span[]): Span[] {
  const start = INSET
  const end = width - INSET
  if (end <= start) return []
  const clipped = exclusions
    .map((span) => ({
      left: Math.max(start, span.left),
      right: Math.min(end, span.right),
    }))
    .filter((span) => span.right - span.left > 0.5)

  const spans: Span[] = []
  let cursor = start
  for (const hole of clipped) {
    if (hole.left - cursor >= MIN_SPAN) {
      spans.push({ left: cursor, right: hole.left })
    }
    cursor = Math.max(cursor, hole.right)
  }
  if (end - cursor >= MIN_SPAN) {
    spans.push({ left: cursor, right: end })
  }
  return spans
}

export class TextWrapEngine {
  private words: Word[] = []
  private colliders: Collider[] = []
  private cursor: Collider | null = null
  private measuredKey = ''
  private spaceMin = 4
  private time = 0
  private width = 1
  private height = 1
  private text = ''
  private fontSize = 21
  private leading = 24
  private radius = 88
  private autoDrift = true
  private paper = '#e8e4da'
  private ink = '#141412'

  applySettings(settings: WrapSettings): void {
    this.fontSize = settings.fontSize
    this.leading = settings.leading
    this.radius = settings.radius
    this.autoDrift = settings.autoDrift
    if (settings.paper) this.paper = settings.paper
    if (settings.ink) this.ink = settings.ink
    if (settings.text !== this.text) {
      this.text = settings.text
      this.words = []
      this.measuredKey = ''
    }
    for (const collider of this.colliders) {
      if (collider.kind !== 'cursor') collider.r = this.radius
    }
    if (this.cursor) this.cursor.r = this.radius
  }

  invalidateMeasure(): void {
    this.words = []
    this.measuredKey = ''
  }

  resize(width: number, height: number): void {
    this.width = Math.max(1, width)
    this.height = Math.max(1, height)
    if (this.colliders.length === 0) this.ensureAuto()
  }

  setPointer(x: number, y: number, inside: boolean): void {
    if (!inside) {
      this.cursor = null
      return
    }
    if (!this.cursor) {
      this.cursor = {
        id: 'cursor',
        x,
        y,
        r: this.radius,
        vx: 0,
        vy: 0,
        kind: 'cursor',
      }
    } else {
      this.cursor.x = x
      this.cursor.y = y
      this.cursor.r = this.radius
    }
  }

  spawnOrNudge(x: number, y: number): void {
    const orbs = this.colliders.filter((collider) => collider.kind === 'orb')
    if (orbs.length >= MAX_ORBS) {
      let nearest = orbs[0]
      let best = Infinity
      for (const orb of orbs) {
        const dx = orb.x - x
        const dy = orb.y - y
        const dist = dx * dx + dy * dy
        if (dist < best) {
          best = dist
          nearest = orb
        }
      }
      nearest.vx += (Math.random() - 0.5) * 36
      nearest.vy += (Math.random() - 0.5) * 36
      nearest.x = clamp(
        nearest.x + (x - nearest.x) * 0.12,
        this.radius,
        this.width - this.radius,
      )
      nearest.y = clamp(
        nearest.y + (y - nearest.y) * 0.12,
        this.radius,
        this.height - this.radius,
      )
      return
    }
    const angle = Math.random() * Math.PI * 2
    const speed = 12 + Math.random() * 18
    this.colliders.push({
      id: `orb-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      x,
      y,
      r: this.radius,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      kind: 'orb',
    })
  }

  tick(dt: number): void {
    this.time += dt
    this.ensureAuto()
    const r = this.radius
    for (const collider of this.colliders) {
      if (collider.kind === 'auto') {
        if (this.autoDrift) {
          const ax = Math.max(48, this.width * 0.34 - r)
          const ay = Math.max(48, this.height * 0.3 - r)
          collider.x =
            this.width * 0.52 +
            Math.cos(this.time * 0.21) * ax +
            Math.cos(this.time * 0.47 + 1.1) * (ax * 0.2)
          collider.y =
            this.height * 0.48 +
            Math.sin(this.time * 0.17) * ay +
            Math.sin(this.time * 0.39 + 0.6) * (ay * 0.26)
        }
        collider.r = r
        continue
      }
      collider.x += collider.vx * dt
      collider.y += collider.vy * dt
      collider.vx += (Math.random() - 0.5) * 4 * dt
      collider.vy += (Math.random() - 0.5) * 4 * dt
      const speed = Math.hypot(collider.vx, collider.vy)
      const maxSpeed = 42
      if (speed > maxSpeed) {
        collider.vx = (collider.vx / speed) * maxSpeed
        collider.vy = (collider.vy / speed) * maxSpeed
      }
      if (collider.x < r) {
        collider.x = r
        collider.vx = Math.abs(collider.vx) * 0.92
      } else if (collider.x > this.width - r) {
        collider.x = this.width - r
        collider.vx = -Math.abs(collider.vx) * 0.92
      }
      if (collider.y < r) {
        collider.y = r
        collider.vy = Math.abs(collider.vy) * 0.92
      } else if (collider.y > this.height - r) {
        collider.y = this.height - r
        collider.vy = -Math.abs(collider.vy) * 0.92
      }
      collider.r = r
    }
  }

  render(ctx: CanvasRenderingContext2D): void {
    const bg = this.paper
    const fg = this.ink
    ctx.fillStyle = bg
    ctx.fillRect(0, 0, this.width, this.height)
    this.prepareFont(ctx)
    this.measure(ctx)
    if (this.words.length === 0) return

    ctx.fillStyle = fg
    ctx.textAlign = 'left'
    ctx.textBaseline = 'alphabetic'

    const lineHeight = this.leading
    const pad = Math.max(4, this.fontSize * 0.2)
    const metrics = ctx.measureText('Hg')
    const ascent = metrics.fontBoundingBoxAscent || this.fontSize * 0.8
    const descent = metrics.fontBoundingBoxDescent || this.fontSize * 0.22
    const colliders = this.activeColliders()
    const maxBaseline = this.height - descent - 52

    let wordIndex = 0
    for (let top = 8; ; top += lineHeight) {
      const baseline = Math.round(top + ascent * 0.9)
      if (baseline > maxBaseline) break
      const holes = lineExclusions(top, lineHeight, colliders, pad)
      const spans = availableSpans(this.width, holes)
      for (const span of spans) {
        wordIndex = this.drawSpan(ctx, span, baseline, wordIndex)
      }
    }
  }

  private activeColliders(): Collider[] {
    return this.cursor ? [...this.colliders, this.cursor] : this.colliders
  }

  private fontString(): string {
    return `500 ${this.fontSize}px "IBM Plex Mono"`
  }

  private letterSpacing(): string {
    return '0px'
  }

  private prepareFont(ctx: CanvasRenderingContext2D): void {
    ctx.font = this.fontString()
    const spaced = ctx as SpacedContext
    if (typeof spaced.letterSpacing === 'string') {
      spaced.letterSpacing = this.letterSpacing()
    }
  }

  private measure(ctx: CanvasRenderingContext2D): void {
    const key = `${this.fontString()}|${this.letterSpacing()}|${this.text}`
    if (this.words.length > 0 && this.measuredKey === key) return
    this.prepareFont(ctx)
    const source = this.text.trim() || 'Rrrtfolio 314R8ED steal rework remix.'
    const tokens = source.split(/\s+/).filter(Boolean)
    this.spaceMin = Math.max(3.2, ctx.measureText(' ').width)
    this.words = tokens.map((text) => ({
      text,
      width: ctx.measureText(text).width,
    }))
    this.measuredKey = key
  }

  private drawSpan(
    ctx: CanvasRenderingContext2D,
    span: Span,
    baseline: number,
    startIndex: number,
  ): number {
    const width = span.right - span.left
    if (width < MIN_SPAN || this.words.length === 0) return startIndex

    const packed: Word[] = []
    let used = 0
    let index = startIndex
    const limit = this.words.length * 8
    let steps = 0
    while (steps < limit) {
      const word = this.words[index % this.words.length]
      const extra = packed.length === 0 ? 0 : this.spaceMin
      if (used + extra + word.width > width + 0.05) break
      packed.push(word)
      used += extra + word.width
      index += 1
      steps += 1
    }

    if (packed.length === 0) return startIndex

    const wordWidths = packed.reduce((sum, word) => sum + word.width, 0)
    const gaps = packed.length - 1
    const leftover = width - wordWidths
    const gap = gaps > 0 ? leftover / gaps : 0

    let x = span.left
    for (let i = 0; i < packed.length; i++) {
      ctx.fillText(packed[i].text, x, baseline)
      x += packed[i].width
      if (i < gaps) x += gap
    }
    return index
  }

  private ensureAuto(): void {
    if (this.colliders.some((collider) => collider.kind === 'auto')) return
    this.colliders.unshift({
      id: 'auto',
      x: this.width * 0.62,
      y: this.height * 0.42,
      r: this.radius,
      vx: 0,
      vy: 0,
      kind: 'auto',
    })
  }
}
