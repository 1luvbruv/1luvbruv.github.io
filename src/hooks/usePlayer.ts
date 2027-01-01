import { useMusicLibrary } from './useMusicLibrary.tsx'
import { useHtml5Player } from './useHtml5Player.tsx'
import {
  useSoundCloudPlayer,
  type SoundCloudPlayerApi,
} from './useSoundCloudPlayer.tsx'

export type PlayerApi = SoundCloudPlayerApi & {
  playTrack?: (playlistId: string, trackId: string) => void
}

export function usePlayer(): PlayerApi {
  const { publicReady } = useMusicLibrary()
  const soundcloud = useSoundCloudPlayer()
  const html5 = useHtml5Player()
  return publicReady ? html5 : soundcloud
}
