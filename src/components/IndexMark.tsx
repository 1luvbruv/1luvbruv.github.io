type IndexMarkProps = {
  n: number
  of: number
  className?: string
}

export function pad2(value: number): string {
  return String(value).padStart(2, '0')
}

export function IndexMark({ n, of, className }: IndexMarkProps) {
  return (
    <span className={className ? `index-mark ${className}` : 'index-mark'}>
      {pad2(n)}/{pad2(of)}
    </span>
  )
}
