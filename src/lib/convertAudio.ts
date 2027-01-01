import { MAX_UPLOAD_BYTES, fileExtension } from '../data/library.ts'

export const CONVERT_EXTENSIONS = ['aif', 'aiff', 'wav'] as const

const MEMORY_FAIL =
  'This file is too large for the browser to convert. Export a 320 kbps MP3 from Ableton and try again.'
const CANCELLED = 'Conversion cancelled.'

type FfmpegInstance = {
  loaded: boolean
  load: (config: { coreURL: string; wasmURL: string }) => Promise<boolean>
  on: {
    (event: 'progress', callback: (event: { progress: number }) => void): void
    (event: 'log', callback: (event: { message: string }) => void): void
  }
  off: {
    (event: 'progress', callback: (event: { progress: number }) => void): void
    (event: 'log', callback: (event: { message: string }) => void): void
  }
  writeFile: (path: string, data: Uint8Array) => Promise<boolean>
  exec: (args: string[], timeout?: number, options?: { signal?: AbortSignal }) => Promise<number>
  readFile: (path: string) => Promise<Uint8Array | string>
  deleteFile: (path: string) => Promise<boolean>
  terminate: () => void
}

let ffmpeg: FfmpegInstance | null = null
let loadPromise: Promise<FfmpegInstance> | null = null

export function needsMp3Conversion(name: string): boolean {
  const ext = fileExtension(name)
  return (CONVERT_EXTENSIONS as readonly string[]).includes(ext)
}

export function titleFromFileName(name: string): string {
  return name.replace(/\.[^.]+$/, '')
}

function coreUrls(): { coreURL: string; wasmURL: string } {
  const origin = window.location.origin
  return {
    coreURL: `${origin}/ffmpeg/ffmpeg-core.js`,
    wasmURL: `${origin}/ffmpeg/ffmpeg-core.wasm`,
  }
}

function parseClock(value: string): number {
  const match = value.match(/(\d+):(\d+):(\d+(?:\.\d+)?)/)
  if (!match) return 0
  return Number(match[1]) * 3600 + Number(match[2]) * 60 + Number(match[3])
}

function isMemoryError(error: unknown): boolean {
  const message = error instanceof Error ? `${error.name} ${error.message}` : String(error)
  return /memory|oom|out of bounds|allocation|RangeError|Aborted|RuntimeError/i.test(message)
}

function resetFfmpeg(): void {
  try {
    ffmpeg?.terminate()
  } catch {
    // Worker may already be gone after a crash or cancel.
  }
  ffmpeg = null
  loadPromise = null
}

export function cancelAudioConversion(): void {
  resetFfmpeg()
}

async function getFfmpeg(): Promise<FfmpegInstance> {
  if (ffmpeg?.loaded) return ffmpeg
  if (!loadPromise) {
    loadPromise = (async () => {
      const { FFmpeg } = await import('@ffmpeg/ffmpeg')
      const instance = new FFmpeg() as unknown as FfmpegInstance
      await instance.load(coreUrls())
      ffmpeg = instance
      return instance
    })().catch((error: unknown) => {
      resetFfmpeg()
      throw error
    })
  }
  return loadPromise
}

export async function convertToMp3(
  file: File,
  options: {
    signal?: AbortSignal
    onProgress?: (ratio: number) => void
  } = {},
): Promise<File> {
  const { signal, onProgress } = options
  if (signal?.aborted) throw new Error(CANCELLED)

  onProgress?.(0)
  let instance: FfmpegInstance
  try {
    instance = await getFfmpeg()
  } catch (error) {
    if (signal?.aborted) throw new Error(CANCELLED)
    if (isMemoryError(error)) throw new Error(MEMORY_FAIL)
    throw error instanceof Error ? error : new Error('Could not load the audio converter.')
  }

  if (signal?.aborted) {
    resetFfmpeg()
    throw new Error(CANCELLED)
  }

  const ext = fileExtension(file.name) || 'wav'
  const inputName = `input.${ext}`
  const outputName = 'output.mp3'
  const onAbort = () => {
    resetFfmpeg()
  }
  signal?.addEventListener('abort', onAbort, { once: true })

  let durationSec = 0
  let lastRatio = 0
  const report = (ratio: number) => {
    if (!Number.isFinite(ratio)) return
    lastRatio = Math.min(1, Math.max(lastRatio, ratio))
    onProgress?.(lastRatio)
  }
  const onFfmpegProgress = ({ progress }: { progress: number }) => {
    report(progress)
  }
  const onFfmpegLog = ({ message }: { message: string }) => {
    const durationMatch = message.match(/Duration:\s*([0-9:.]+)/)
    if (durationMatch) durationSec = parseClock(durationMatch[1])
    const timeMatch = message.match(/time=\s*([0-9:.]+)/)
    if (timeMatch && durationSec > 0) {
      report(Math.min(0.99, parseClock(timeMatch[1]) / durationSec))
    }
  }
  instance.on('progress', onFfmpegProgress)
  instance.on('log', onFfmpegLog)

  try {
    const bytes = new Uint8Array(await file.arrayBuffer())
    if (signal?.aborted) throw new Error(CANCELLED)
    await instance.writeFile(inputName, bytes)
    const code = await instance.exec(
      [
        '-i',
        inputName,
        '-map_metadata',
        '0',
        '-id3v2_version',
        '3',
        '-codec:a',
        'libmp3lame',
        '-b:a',
        '320k',
        outputName,
      ],
      -1,
      { signal },
    )
    if (code !== 0) throw new Error('Conversion failed.')
    const output = await instance.readFile(outputName)
    if (!(output instanceof Uint8Array) || output.byteLength === 0) {
      throw new Error('Conversion failed.')
    }
    onProgress?.(1)
    const mp3Name = `${titleFromFileName(file.name) || 'track'}.mp3`
    return new File([output.slice()], mp3Name, { type: 'audio/mpeg' })
  } catch (error) {
    if (signal?.aborted || (error instanceof DOMException && error.name === 'AbortError')) {
      throw new Error(CANCELLED)
    }
    if (isMemoryError(error)) throw new Error(MEMORY_FAIL)
    throw error instanceof Error ? error : new Error('Conversion failed.')
  } finally {
    signal?.removeEventListener('abort', onAbort)
    try {
      instance.off('progress', onFfmpegProgress)
      instance.off('log', onFfmpegLog)
      if (instance.loaded) {
        await instance.deleteFile(inputName).catch(() => undefined)
        await instance.deleteFile(outputName).catch(() => undefined)
      }
    } catch {
      resetFfmpeg()
    }
  }
}

export async function prepareUploadAudio(
  file: File,
  options: {
    signal?: AbortSignal
    onConvertProgress?: (ratio: number) => void
  } = {},
): Promise<File> {
  if (!needsMp3Conversion(file.name)) {
    if (file.size > MAX_UPLOAD_BYTES) {
      throw new Error('File is over 100 MB. Export a 320 kbps MP3 and try again.')
    }
    return file
  }
  const converted = await convertToMp3(file, {
    signal: options.signal,
    onProgress: options.onConvertProgress,
  })
  if (converted.size > MAX_UPLOAD_BYTES) {
    throw new Error('File is over 100 MB. Export a 320 kbps MP3 and try again.')
  }
  return converted
}
