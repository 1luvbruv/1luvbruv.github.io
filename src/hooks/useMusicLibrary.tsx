import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import {
  EMPTY_LIBRARY,
  isLibrary,
  libraryBaseUrl,
  libraryIsPublic,
  type Library,
} from '../data/library.ts'

type LibraryStatus = 'loading' | 'ready' | 'error'

type MusicLibraryApi = {
  status: LibraryStatus
  library: Library
  publicReady: boolean
  reload: () => Promise<void>
}

const MusicLibraryContext = createContext<MusicLibraryApi | null>(null)

async function fetchLibrary(): Promise<Library> {
  const url = `${libraryBaseUrl()}/library.json?v=${Date.now()}`
  const response = await fetch(url, { cache: 'no-store' })
  if (!response.ok) {
    throw new Error(`library.json ${response.status}`)
  }
  const data: unknown = await response.json()
  if (!isLibrary(data)) {
    throw new Error('library.json is not a valid library')
  }
  return data
}

export function MusicLibraryProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<LibraryStatus>('loading')
  const [library, setLibrary] = useState<Library>(EMPTY_LIBRARY)

  const reload = useCallback(async () => {
    try {
      const next = await fetchLibrary()
      setLibrary(next)
      setStatus('ready')
    } catch {
      setLibrary(EMPTY_LIBRARY)
      setStatus('error')
    }
  }, [])

  useEffect(() => {
    void reload()
  }, [reload])

  const api = useMemo<MusicLibraryApi>(
    () => ({
      status,
      library,
      publicReady: status === 'ready' && libraryIsPublic(library),
      reload,
    }),
    [library, reload, status],
  )

  return (
    <MusicLibraryContext.Provider value={api}>
      {children}
    </MusicLibraryContext.Provider>
  )
}

export function useMusicLibrary(): MusicLibraryApi {
  const value = useContext(MusicLibraryContext)
  if (!value) {
    throw new Error('useMusicLibrary must be used within MusicLibraryProvider')
  }
  return value
}
