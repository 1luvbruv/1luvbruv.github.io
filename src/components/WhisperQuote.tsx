import { useState } from 'react'
import { WHISPER_QUOTES, randomWhisperIndex } from '../data/quotes.ts'

export function WhisperQuote() {
  const [index, setIndex] = useState(randomWhisperIndex)

  return (
    <p
      className="whisper-quote"
      onClick={() => setIndex((current) => (current + 1) % WHISPER_QUOTES.length)}
    >
      {WHISPER_QUOTES[index]}
    </p>
  )
}
