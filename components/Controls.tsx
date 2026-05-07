'use client'

import { LayoutMode, PlaybackSpeed } from '@/types'
import { SESSION_START } from '@/data/clips'

interface ControlsProps {
  isPlaying: boolean
  playbackSpeed: PlaybackSpeed
  sessionElapsed: number
  sessionDuration: number
  currentClipIndex: number
  totalClips: number
  layoutMode: LayoutMode
  onPlayPause: () => void
  onSpeedChange: (speed: PlaybackSpeed) => void
  onLayoutToggle: () => void
}

function PlayIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" width="18" height="18">
      <polygon points="5,3 19,12 5,21" />
    </svg>
  )
}

function PauseIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" width="18" height="18">
      <rect x="5" y="3" width="5" height="18" rx="1" />
      <rect x="14" y="3" width="5" height="18" rx="1" />
    </svg>
  )
}

const SPEEDS: PlaybackSpeed[] = [1, 1.5, 2]
const SPEED_BTN_W = 48

function formatWallTime(unixSeconds: number): string {
  return new Date(unixSeconds * 1000).toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  })
}

function formatTimecode(elapsed: number): string {
  const totalFrames = Math.floor(elapsed * 30)
  const ff = totalFrames % 30
  const totalSec = Math.floor(totalFrames / 30)
  const ss = totalSec % 60
  const mm = Math.floor(totalSec / 60) % 60
  const hh = Math.floor(totalSec / 3600)
  return `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}:${String(ss).padStart(2, '0')}:${String(ff).padStart(2, '0')}`
}

export default function Controls({
  isPlaying,
  playbackSpeed,
  sessionElapsed,
  sessionDuration,
  currentClipIndex,
  totalClips,
  layoutMode,
  onPlayPause,
  onSpeedChange,
  onLayoutToggle,
}: ControlsProps) {
  const currentTime = formatWallTime(SESSION_START + sessionElapsed)
  const endTime = formatWallTime(SESSION_START + sessionDuration)
  const timecode = formatTimecode(sessionElapsed)
  const progressPct = sessionDuration > 0 ? (sessionElapsed / sessionDuration) * 100 : 0
  const activeSpeedIdx = SPEEDS.indexOf(playbackSpeed)

  return (
    <div style={{ background: 'var(--bg-panel)', borderTop: '1px solid var(--border)' }}>
      {/* Progress bar */}
      <div style={{ height: '3px', background: 'var(--bg-elevated)', position: 'relative' }}>
        <div
          style={{
            position: 'absolute',
            left: 0,
            top: 0,
            height: '100%',
            width: `${progressPct}%`,
            background: 'var(--accent-primary)',
            transition: 'width 0.1s linear',
          }}
        />
      </div>

      {/* Main row */}
      <div className="flex items-center justify-between px-4" style={{ height: '52px' }}>
        {/* Left: play + speed */}
        <div className="flex items-center gap-3">
          <button
            onClick={onPlayPause}
            className="flex items-center justify-center rounded-md cursor-pointer transition-[filter] hover:brightness-125"
            style={{
              width: '40px',
              height: '40px',
              background: isPlaying ? 'var(--accent-primary)' : 'var(--bg-elevated)',
              border: '1px solid var(--border)',
              color: 'var(--text-primary)',
            }}
            aria-label={isPlaying ? 'Pause' : 'Play'}
          >
            {isPlaying ? <PauseIcon /> : <PlayIcon />}
          </button>

          {/* Speed pills with sliding highlight */}
          <div
            className="relative flex items-stretch"
            style={{
              border: '1px solid var(--border)',
              borderRadius: '6px',
              overflow: 'hidden',
              height: '32px',
              width: `${SPEEDS.length * SPEED_BTN_W}px`,
            }}
          >
            <div
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                width: `${SPEED_BTN_W}px`,
                height: '100%',
                background: 'var(--accent-primary)',
                transform: `translateX(${activeSpeedIdx * SPEED_BTN_W}px)`,
                transition: 'transform 150ms ease',
                pointerEvents: 'none',
                zIndex: 0,
              }}
            />
            {SPEEDS.map((speed, i) => (
              <button
                key={speed}
                onClick={() => onSpeedChange(speed)}
                className="relative z-10 cursor-pointer font-mono text-[12px] hover:brightness-125"
                style={{
                  width: `${SPEED_BTN_W}px`,
                  color: playbackSpeed === speed ? '#fff' : 'var(--text-secondary)',
                  borderRight: i < SPEEDS.length - 1 ? '1px solid var(--border)' : 'none',
                  background: 'transparent',
                  transition: 'color 150ms',
                }}
                aria-label={`Set speed ${speed}x`}
              >
                {speed}×
              </button>
            ))}
          </div>
        </div>

        {/* Center: timestamp + timecode + hints */}
        <div className="flex flex-col items-center gap-0.5">
          <div className="font-mono text-[17px] text-[var(--text-timestamp)] tracking-wide">
            {currentTime}
            <span className="text-[var(--text-muted)] mx-1.5">/</span>
            {endTime}
          </div>
          <div className="flex items-center gap-4">
            <span className="font-mono text-[10px] text-[var(--text-muted)] tracking-wider">{timecode}</span>
            <span className="font-mono text-[9px] text-[var(--text-muted)]">SPACE · ←10s · →10s</span>
          </div>
        </div>

        {/* Right: clip info + layout toggle */}
        <div className="flex items-center gap-3">
          <div className="font-mono text-[11px] text-[var(--text-secondary)]">
            Clip {currentClipIndex + 1} / {totalClips}
          </div>
          <button
            onClick={onLayoutToggle}
            className="cursor-pointer font-sans text-[12px] text-[var(--text-secondary)] transition-[filter] hover:brightness-125"
            style={{
              background: 'var(--bg-elevated)',
              border: '1px solid var(--border)',
              borderRadius: '6px',
              padding: '6px 12px',
            }}
            aria-label="Toggle layout"
          >
            {layoutMode === 'side-by-side' ? '⊞ Side by Side' : '⧉ PiP'}
          </button>
        </div>
      </div>
    </div>
  )
}
