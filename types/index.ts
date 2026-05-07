export interface Clip {
  id: string
  label: string
  startTime: number
  duration: number
  frontUrl: string
  rearUrl: string
}

export type PlaybackSpeed = 1 | 1.5 | 2
export type LayoutMode = 'side-by-side' | 'pip'

export interface SyncState {
  currentClipIndex: number
  isPlaying: boolean
  playbackSpeed: PlaybackSpeed
  sessionElapsed: number
  isBuffering: boolean
  layoutMode: LayoutMode
}
