/** Quiet colophon lines. Push a string to hide another whisper in the paper. */
export const WHISPER_QUOTES = [
  'tot 7 x 70 x',
  'de heer heeft met mij ook geduld',
] as const

export function randomWhisperIndex(): number {
  return Math.floor(Math.random() * WHISPER_QUOTES.length)
}
