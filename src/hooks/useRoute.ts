import { useEffect, useState } from 'react'
import { ensureDefaultHash, readRoute, type Route } from '../lib/route.ts'

export function useRoute(): Route {
  const [route, setRoute] = useState<Route>(() => readRoute())

  useEffect(() => {
    const sync = () => {
      ensureDefaultHash()
      setRoute(readRoute())
    }
    sync()
    window.addEventListener('hashchange', sync)
    return () => window.removeEventListener('hashchange', sync)
  }, [])

  return route
}
