'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { clips, SESSION_DURATION, SESSION_START } from '@/data/clips'
import { LayoutMode, PlaybackSpeed } from '@/types'

export function useVideoSync() {
  const frontVideoRef = useRef<HTMLVideoElement | null>(null)
  const rearVideoRef = useRef<HTMLVideoElement | null>(null)

  const isMountedRef = useRef<boolean>(false)
  const seekVersionRef = useRef<number>(0)
  const loadedCountRef = useRef<number>(0)
  const lastStateUpdateRef = useRef<number>(0)
  const frontBufferingRef = useRef<boolean>(false)
  const rearBufferingRef = useRef<boolean>(false)
  const currentClipIndexRef = useRef<number>(0)
  const isPlayingRef = useRef<boolean>(false)
  const playbackSpeedRef = useRef<PlaybackSpeed>(1)

  const [currentClipIndex, setCurrentClipIndex] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)
  const [playbackSpeed, setPlaybackSpeed] = useState<PlaybackSpeed>(1)
  const [sessionElapsed, setSessionElapsed] = useState(0)
  const [isBuffering, setIsBuffering] = useState(false)
  const [layoutMode, setLayoutMode] = useState<LayoutMode>('side-by-side')

  const seekToSessionTime = useCallback((sessionSeconds: number) => {
    const clamped = Math.max(0, Math.min(SESSION_DURATION - 1, sessionSeconds))
    const absTime = SESSION_START + clamped

    let clipIndex = clips.length - 1
    for (let i = 0; i < clips.length; i++) {
      if (absTime >= clips[i].startTime && absTime < clips[i].startTime + clips[i].duration) {
        clipIndex = i
        break
      }
    }

    const clip = clips[clipIndex]
    const clipOffset = absTime - clip.startTime

    seekVersionRef.current++
    const seekVersion = seekVersionRef.current

    setIsBuffering(true)
    frontBufferingRef.current = true
    rearBufferingRef.current = true
    loadedCountRef.current = 0

    const wasPlaying = isPlayingRef.current

    const front = frontVideoRef.current
    const rear = rearVideoRef.current
    if (!front || !rear) return

    front.src = clip.frontUrl
    rear.src = clip.rearUrl

    front.load()
    rear.load()

    const onFrontMeta = () => {
      front.removeEventListener('loadedmetadata', onFrontMeta)
      loadedCountRef.current++
      if (loadedCountRef.current === 2) {
        if (seekVersionRef.current !== seekVersion || !isMountedRef.current) return
        front.currentTime = clipOffset
        rear.currentTime = clipOffset
        front.playbackRate = playbackSpeedRef.current
        rear.playbackRate = playbackSpeedRef.current
        if (wasPlaying) {
          front.play().catch(() => {})
          rear.play().catch(() => {})
        } else {
          frontBufferingRef.current = false
          rearBufferingRef.current = false
          setIsBuffering(false)
        }
        currentClipIndexRef.current = clipIndex
        setCurrentClipIndex(clipIndex)
        setSessionElapsed(clamped)
      }
    }

    const onRearMeta = () => {
      rear.removeEventListener('loadedmetadata', onRearMeta)
      loadedCountRef.current++
      if (loadedCountRef.current === 2) {
        if (seekVersionRef.current !== seekVersion || !isMountedRef.current) return
        front.currentTime = clipOffset
        rear.currentTime = clipOffset
        front.playbackRate = playbackSpeedRef.current
        rear.playbackRate = playbackSpeedRef.current
        if (wasPlaying) {
          front.play().catch(() => {})
          rear.play().catch(() => {})
        } else {
          frontBufferingRef.current = false
          rearBufferingRef.current = false
          setIsBuffering(false)
        }
        currentClipIndexRef.current = clipIndex
        setCurrentClipIndex(clipIndex)
        setSessionElapsed(clamped)
      }
    }

    front.addEventListener('loadedmetadata', onFrontMeta)
    rear.addEventListener('loadedmetadata', onRearMeta)
  }, [])

  const togglePlayPause = useCallback(() => {
    const front = frontVideoRef.current
    const rear = rearVideoRef.current
    if (!front || !rear) return

    if (isPlayingRef.current) {
      front.pause()
      rear.pause()
      isPlayingRef.current = false
      setIsPlaying(false)
    } else {
      front.play().catch(() => {})
      rear.play().catch(() => {})
      isPlayingRef.current = true
      setIsPlaying(true)
    }
  }, [])

  const setSpeed = useCallback((speed: PlaybackSpeed) => {
    playbackSpeedRef.current = speed
    const front = frontVideoRef.current
    const rear = rearVideoRef.current
    if (front) front.playbackRate = speed
    if (rear) rear.playbackRate = speed
    setPlaybackSpeed(speed)
  }, [])

  const toggleLayout = useCallback(() => {
    setLayoutMode(prev => (prev === 'side-by-side' ? 'pip' : 'side-by-side'))
  }, [])

  useEffect(() => {
    isMountedRef.current = true

    const front = frontVideoRef.current
    const rear = rearVideoRef.current
    if (!front || !rear) return

    front.src = clips[0].frontUrl
    rear.src = clips[0].rearUrl
    front.load()
    rear.load()

    const handleTimeUpdate = () => {
      if (!isMountedRef.current) return
      const clipStartTime = clips[currentClipIndexRef.current].startTime
      const newSessionElapsed = clipStartTime - SESSION_START + front.currentTime

      if (Math.abs(rear.currentTime - front.currentTime) > 0.3) {
        rear.currentTime = front.currentTime
      }

      if (Date.now() - lastStateUpdateRef.current > 200) {
        lastStateUpdateRef.current = Date.now()
        setSessionElapsed(newSessionElapsed)
      }
    }

    const handleEnded = () => {
      if (!isMountedRef.current) return

      const nextIndex = currentClipIndexRef.current + 1
      if (nextIndex < clips.length) {
        const nextClip = clips[nextIndex]

        seekVersionRef.current++
        const seekVersion = seekVersionRef.current
        loadedCountRef.current = 0
        frontBufferingRef.current = true
        rearBufferingRef.current = true
        setIsBuffering(true)

        front.src = nextClip.frontUrl
        rear.src = nextClip.rearUrl
        front.load()
        rear.load()

        const onFrontMeta = () => {
          front.removeEventListener('loadedmetadata', onFrontMeta)
          loadedCountRef.current++
          if (loadedCountRef.current === 2) {
            if (seekVersionRef.current !== seekVersion || !isMountedRef.current) return
            front.currentTime = 0
            rear.currentTime = 0
            front.playbackRate = playbackSpeedRef.current
            rear.playbackRate = playbackSpeedRef.current
            front.play().catch(() => {})
            rear.play().catch(() => {})
            currentClipIndexRef.current = nextIndex
            setCurrentClipIndex(nextIndex)
          }
        }

        const onRearMeta = () => {
          rear.removeEventListener('loadedmetadata', onRearMeta)
          loadedCountRef.current++
          if (loadedCountRef.current === 2) {
            if (seekVersionRef.current !== seekVersion || !isMountedRef.current) return
            front.currentTime = 0
            rear.currentTime = 0
            front.playbackRate = playbackSpeedRef.current
            rear.playbackRate = playbackSpeedRef.current
            front.play().catch(() => {})
            rear.play().catch(() => {})
            currentClipIndexRef.current = nextIndex
            setCurrentClipIndex(nextIndex)
          }
        }

        front.addEventListener('loadedmetadata', onFrontMeta)
        rear.addEventListener('loadedmetadata', onRearMeta)
      } else {
        isPlayingRef.current = false
        setIsPlaying(false)
      }
    }

    const handleFrontWaiting = () => {
      frontBufferingRef.current = true
      setIsBuffering(true)
    }

    const handleRearWaiting = () => {
      rearBufferingRef.current = true
      setIsBuffering(true)
    }

    const handleFrontReady = () => {
      frontBufferingRef.current = false
      if (!frontBufferingRef.current && !rearBufferingRef.current) {
        setIsBuffering(false)
      }
    }

    const handleRearReady = () => {
      rearBufferingRef.current = false
      if (!frontBufferingRef.current && !rearBufferingRef.current) {
        setIsBuffering(false)
      }
    }

    front.addEventListener('timeupdate', handleTimeUpdate)
    front.addEventListener('ended', handleEnded)
    front.addEventListener('waiting', handleFrontWaiting)
    front.addEventListener('playing', handleFrontReady)
    front.addEventListener('canplay', handleFrontReady)
    rear.addEventListener('waiting', handleRearWaiting)
    rear.addEventListener('playing', handleRearReady)
    rear.addEventListener('canplay', handleRearReady)

    return () => {
      isMountedRef.current = false
      front.removeEventListener('timeupdate', handleTimeUpdate)
      front.removeEventListener('ended', handleEnded)
      front.removeEventListener('waiting', handleFrontWaiting)
      front.removeEventListener('playing', handleFrontReady)
      front.removeEventListener('canplay', handleFrontReady)
      rear.removeEventListener('waiting', handleRearWaiting)
      rear.removeEventListener('playing', handleRearReady)
      rear.removeEventListener('canplay', handleRearReady)
    }
  }, [])

  return {
    frontVideoRef,
    rearVideoRef,
    currentClipIndex,
    isPlaying,
    playbackSpeed,
    sessionElapsed,
    isBuffering,
    layoutMode,
    seekToSessionTime,
    togglePlayPause,
    setSpeed,
    toggleLayout,
  }
}
