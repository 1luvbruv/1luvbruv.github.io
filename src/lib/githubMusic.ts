import {
  MAX_UPLOAD_BYTES,
  MUSIC_REPO,
  type Library,
} from '../data/library.ts'

const API = 'https://api.github.com'
const TOKEN_KEY = 'rrrtfolio-music-token'

export type RepoInfo = {
  size: number
}

export type LibraryFile = {
  library: Library
  sha: string
}

type GitRef = { object: { sha: string } }
type GitCommit = { sha: string; tree: { sha: string } }
type GitBlob = { sha: string }
type GitTree = { sha: string }

export function readManageToken(): string {
  try {
    return localStorage.getItem(TOKEN_KEY) ?? ''
  } catch {
    return ''
  }
}

export function storeManageToken(token: string): void {
  localStorage.setItem(TOKEN_KEY, token)
}

export function clearManageToken(): void {
  localStorage.removeItem(TOKEN_KEY)
}

function headers(token: string, extra?: HeadersInit): HeadersInit {
  return {
    Accept: 'application/vnd.github+json',
    Authorization: `Bearer ${token}`,
    'X-GitHub-Api-Version': '2022-11-28',
    ...extra,
  }
}

async function gh<T>(
  token: string,
  path: string,
  init?: RequestInit,
): Promise<T> {
  const response = await fetch(`${API}${path}`, {
    ...init,
    headers: headers(token, init?.headers),
  })
  if (!response.ok) {
    const text = await response.text()
    throw new Error(`GitHub ${response.status}: ${text.slice(0, 180)}`)
  }
  if (response.status === 204) return undefined as T
  return (await response.json()) as T
}

export async function fetchRepoInfo(token: string): Promise<RepoInfo> {
  return gh<RepoInfo>(token, `/repos/${MUSIC_REPO}`)
}

export async function fetchLibraryFile(token: string): Promise<LibraryFile> {
  const file = await gh<{ content: string; sha: string; encoding: string }>(
    token,
    `/repos/${MUSIC_REPO}/contents/library.json`,
  )
  const binary = atob(file.content.replace(/\n/g, ''))
  const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0))
  const json = JSON.parse(new TextDecoder().decode(bytes)) as Library
  return { library: json, sha: file.sha }
}

export async function putLibraryFile(
  token: string,
  library: Library,
  sha: string,
  message: string,
): Promise<string> {
  const body = {
    message,
    content: btoa(unescape(encodeURIComponent(`${JSON.stringify(library, null, 2)}\n`))),
    sha,
  }
  const result = await gh<{ content: { sha: string } }>(
    token,
    `/repos/${MUSIC_REPO}/contents/library.json`,
    {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    },
  )
  return result.content.sha
}

function bytesToBase64(bytes: Uint8Array, onProgress?: (ratio: number) => void): string {
  const chunk = 0x8000
  let binary = ''
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk))
    onProgress?.(Math.min(0.35, (i + chunk) / bytes.length * 0.35))
  }
  return btoa(binary)
}

function xhrJson<T>(
  token: string,
  path: string,
  body: unknown,
  onProgress?: (ratio: number) => void,
): Promise<T> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest()
    xhr.open('POST', `${API}${path}`)
    xhr.setRequestHeader('Accept', 'application/vnd.github+json')
    xhr.setRequestHeader('Authorization', `Bearer ${token}`)
    xhr.setRequestHeader('X-GitHub-Api-Version', '2022-11-28')
    xhr.setRequestHeader('Content-Type', 'application/json')
    xhr.upload.onprogress = (event) => {
      if (!event.lengthComputable) return
      onProgress?.(0.35 + (event.loaded / event.total) * 0.6)
    }
    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        resolve(JSON.parse(xhr.responseText) as T)
        return
      }
      reject(new Error(`GitHub ${xhr.status}: ${xhr.responseText.slice(0, 180)}`))
    }
    xhr.onerror = () => reject(new Error('GitHub upload failed'))
    xhr.send(JSON.stringify(body))
  })
}

export async function uploadRepoFile(
  token: string,
  path: string,
  file: File,
  message: string,
  onProgress?: (ratio: number) => void,
  deletePath?: string,
): Promise<void> {
  if (file.size > MAX_UPLOAD_BYTES) {
    throw new Error('File is over 100 MB. Export a 320 kbps MP3 and try again.')
  }
  onProgress?.(0.02)
  const buffer = new Uint8Array(await file.arrayBuffer())
  const content = bytesToBase64(buffer, onProgress)
  const blob = await xhrJson<GitBlob>(
    token,
    `/repos/${MUSIC_REPO}/git/blobs`,
    { content, encoding: 'base64' },
    onProgress,
  )
  onProgress?.(0.96)
  const ref = await gh<GitRef>(token, `/repos/${MUSIC_REPO}/git/ref/heads/main`)
  const commit = await gh<GitCommit>(
    token,
    `/repos/${MUSIC_REPO}/git/commits/${ref.object.sha}`,
  )
  const treeEntries: Array<{
    path: string
    mode: '100644'
    type: 'blob'
    sha: string | null
  }> = [
    { path, mode: '100644', type: 'blob', sha: blob.sha },
  ]
  if (deletePath && deletePath !== path) {
    treeEntries.push({
      path: deletePath,
      mode: '100644',
      type: 'blob',
      sha: null,
    })
  }
  const tree = await gh<GitTree>(token, `/repos/${MUSIC_REPO}/git/trees`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      base_tree: commit.tree.sha,
      tree: treeEntries,
    }),
  })
  const nextCommit = await gh<GitCommit>(token, `/repos/${MUSIC_REPO}/git/commits`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      message,
      tree: tree.sha,
      parents: [commit.sha],
    }),
  })
  await gh(token, `/repos/${MUSIC_REPO}/git/refs/heads/main`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ sha: nextCommit.sha }),
  })
  onProgress?.(1)
}

export async function deleteRepoFile(
  token: string,
  path: string,
  message: string,
): Promise<void> {
  const ref = await gh<GitRef>(token, `/repos/${MUSIC_REPO}/git/ref/heads/main`)
  const commit = await gh<GitCommit>(
    token,
    `/repos/${MUSIC_REPO}/git/commits/${ref.object.sha}`,
  )
  const tree = await gh<GitTree>(token, `/repos/${MUSIC_REPO}/git/trees`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      base_tree: commit.tree.sha,
      tree: [{ path, mode: '100644', type: 'blob', sha: null }],
    }),
  })
  const nextCommit = await gh<GitCommit>(token, `/repos/${MUSIC_REPO}/git/commits`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      message,
      tree: tree.sha,
      parents: [commit.sha],
    }),
  })
  await gh(token, `/repos/${MUSIC_REPO}/git/refs/heads/main`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ sha: nextCommit.sha }),
  })
}

export async function readAudioDuration(file: File): Promise<number | undefined> {
  const url = URL.createObjectURL(file)
  try {
    const duration = await new Promise<number>((resolve, reject) => {
      const audio = new Audio()
      audio.preload = 'metadata'
      audio.onloadedmetadata = () => resolve(audio.duration)
      audio.onerror = () => reject(new Error('Could not read audio duration'))
      audio.src = url
    })
    return Number.isFinite(duration) ? Math.round(duration) : undefined
  } catch {
    return undefined
  } finally {
    URL.revokeObjectURL(url)
  }
}
