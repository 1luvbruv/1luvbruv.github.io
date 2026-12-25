import type { PictureSet } from '../data/pictures.ts'

type PictureProps = {
  set: PictureSet
  alt: string
  sizes: string
  className?: string
  priority?: boolean
}

export function Picture({
  set,
  alt,
  sizes,
  className,
  priority = false,
}: PictureProps) {
  return (
    <picture className={className}>
      {set.avif ? (
        <source type="image/avif" srcSet={set.avif} sizes={sizes} />
      ) : null}
      {set.webp ? (
        <source type="image/webp" srcSet={set.webp} sizes={sizes} />
      ) : null}
      <img
        src={set.fallback}
        alt={alt}
        width={set.displayWidth}
        height={set.displayHeight}
        decoding="async"
        fetchPriority={priority ? 'high' : 'low'}
      />
    </picture>
  )
}
