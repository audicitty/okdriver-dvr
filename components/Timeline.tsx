'use client'

import { useState } from 'react'
import { Clip } from '@/types'
import { SESSION_START } from '@/data/clips'

export interface TimelineEvent {
  offsetSeconds: number
  type: 'speed' | 'brake' | 'turn' | 'event'
  label: string
}

interface TimelineProps {
  clips: Clip[]
  sessionDuration: number
  sessionElapsed: number
  currentClipIndex: number
  onSeek: (sessionSeconds: number) => void
  events?: TimelineEvent[]
}

function formatTime(unixSeconds: number): string {
  return new Date(unixSeconds * 1000).toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  })
}

function formatHoverTime(unixSeconds: number): string {
  return new Date(unixSeconds * 1000).toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  })
}

function seededBars(seed: string, count: number): number[] {
  let h = 0
  for (let i = 0; i < seed.length; i++) {
    h = (Math.imul(31, h) + seed.charCodeAt(i)) | 0
  }
  const bars: number[] = []
  for (let i = 0; i < count; i++) {
    h = (Math.imul(1664525, h) + 1013904223) | 0
    bars.push(((h >>> 0) % 65) + 35)
  }
  return bars
}

const BAR_COUNT = 40

function ClipWaveform({ clipId, track, isActive }: { clipId: string; track: 'front' | 'rear'; isActive: boolean }) {
  const bars = seededBars(`${clipId}-${track}`, BAR_COUNT)
  return (
    <svg
      viewBox={`0 0 ${BAR_COUNT} 100`}
      preserveAspectRatio="none"
      style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}
    >
      {bars.map((h, i) => (
        <rect
          key={i}
          x={i}
          y={(100 - h) / 2}
          width={0.75}
          height={h}
          fill={isActive ? '#93C5FD' : '#4B5280'}
          opacity={isActive ? 0.65 : 0.4}
        />
      ))}
    </svg>
  )
}

const EVENT_COLORS: Record<string, string> = {
  speed: '#F59E0B',
  brake: '#EF4444',
  turn: '#8B5CF6',
  event: '#10B981',
}

const TRACK_H = 34
const TRACK_GAP = 6
const LABEL_W = 28
const TOOLTIP_W = 140

export default function Timeline({
  clips,
  sessionDuration,
  sessionElapsed,
  currentClipIndex,
  onSeek,
  events = [],
}: TimelineProps) {
  const [hoverFraction, setHoverFraction] = useState<number | null>(null)
  const [isSeeking, setIsSeeking] = useState(false)

  const playheadPct = sessionDuration > 0 ? (sessionElapsed / sessionDuration) * 100 : 0

  const handleTrackClick = (e: React.MouseEvent<HTMLDivElement>) => {
    e.preventDefault()
    const rect = e.currentTarget.getBoundingClientRect()
    const fraction = (e.clientX - rect.left) / rect.width
    const clamped = Math.max(0, Math.min(1, fraction))
    const seekSeconds = Math.min(Math.floor(clamped * sessionDuration), sessionDuration - 1)
    setIsSeeking(true)
    onSeek(seekSeconds)
    setTimeout(() => setIsSeeking(false), 350)
  }

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const fraction = (e.clientX - rect.left) / rect.width
    setHoverFraction(Math.max(0, Math.min(1, fraction)))
  }

  const handleMouseLeave = () => setHoverFraction(null)

  const labelSeconds: number[] = []
  for (let s = 0; s <= sessionDuration; s += 60) {
    labelSeconds.push(s)
  }

  const tracksH = TRACK_H * 2 + TRACK_GAP

  return (
    <div
      className="w-full px-4"
      style={{ height: '120px', paddingTop: '6px', background: 'var(--bg-panel)', borderTop: '1px solid var(--border)' }}
    >
      {/* Time labels */}
      <div style={{ height: '16px', position: 'relative', marginLeft: `${LABEL_W}px`, marginBottom: '4px' }}>
        {labelSeconds.map(s => {
          const leftPct = sessionDuration > 0 ? (s / sessionDuration) * 100 : 0
          return (
            <span
              key={s}
              className="absolute font-mono text-[10px] text-[var(--text-muted)] select-none"
              style={{ left: `${leftPct}%`, transform: 'translateX(-50%)', top: 0, whiteSpace: 'nowrap' }}
            >
              {formatTime(SESSION_START + s)}
            </span>
          )
        })}
      </div>

      {/* Tracks + overlay container */}
      <div className="relative" style={{ height: `${tracksH}px` }}>
        {/* V1 track row */}
        <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: TRACK_H, display: 'flex' }}>
          <div
            className="flex items-center justify-center font-mono text-[9px] text-[var(--text-muted)] select-none shrink-0"
            style={{ width: LABEL_W }}
          >
            V1
          </div>
          <div
            className="relative flex-1"
            style={{ background: 'var(--bg-elevated)', borderRadius: '3px', overflow: 'hidden' }}
          >
            {clips.map((clip, idx) => {
              const leftPct = sessionDuration > 0 ? ((clip.startTime - SESSION_START) / sessionDuration) * 100 : 0
              const widthPct = sessionDuration > 0 ? (clip.duration / sessionDuration) * 100 : 0
              const isActive = idx === currentClipIndex
              return (
                <div
                  key={clip.id}
                  className="absolute top-0 h-full"
                  style={{
                    left: `${leftPct}%`,
                    width: `${widthPct}%`,
                    background: isActive ? 'var(--accent-clip-active)' : 'var(--accent-clip)',
                    borderRight: '1px solid var(--bg-base)',
                    borderRadius: '2px',
                    borderTop: isActive ? '2px solid #60A5FA' : undefined,
                    overflow: 'hidden',
                  }}
                >
                  <ClipWaveform clipId={clip.id} track="front" isActive={isActive} />
                </div>
              )
            })}
          </div>
        </div>

        {/* V2 track row */}
        <div style={{ position: 'absolute', top: TRACK_H + TRACK_GAP, left: 0, right: 0, height: TRACK_H, display: 'flex' }}>
          <div
            className="flex items-center justify-center font-mono text-[9px] text-[var(--text-muted)] select-none shrink-0"
            style={{ width: LABEL_W }}
          >
            V2
          </div>
          <div
            className="relative flex-1"
            style={{ background: 'var(--bg-elevated)', borderRadius: '3px', overflow: 'hidden' }}
          >
            {clips.map((clip, idx) => {
              const leftPct = sessionDuration > 0 ? ((clip.startTime - SESSION_START) / sessionDuration) * 100 : 0
              const widthPct = sessionDuration > 0 ? (clip.duration / sessionDuration) * 100 : 0
              const isActive = idx === currentClipIndex
              return (
                <div
                  key={clip.id}
                  className="absolute top-0 h-full"
                  style={{
                    left: `${leftPct}%`,
                    width: `${widthPct}%`,
                    background: isActive ? 'rgba(59,130,246,0.45)' : 'rgba(29,78,216,0.55)',
                    borderRight: '1px solid var(--bg-base)',
                    borderRadius: '2px',
                    overflow: 'hidden',
                  }}
                >
                  <ClipWaveform clipId={clip.id} track="rear" isActive={isActive} />
                </div>
              )
            })}
          </div>
        </div>

        {/* Transparent overlay over track area only (excludes label column) */}
        <div
          className="absolute cursor-pointer select-none"
          style={{ top: 0, left: LABEL_W, right: 0, height: '100%', zIndex: 15 }}
          onClick={handleTrackClick}
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
        >
          {/* Event markers */}
          {events.map((ev, i) => {
            const leftPct = sessionDuration > 0 ? (ev.offsetSeconds / sessionDuration) * 100 : 0
            const color = EVENT_COLORS[ev.type] ?? EVENT_COLORS.event
            return (
              <div
                key={i}
                className="absolute pointer-events-none"
                style={{ top: 0, left: `${leftPct}%`, height: '100%', transform: 'translateX(-50%)' }}
              >
                <div style={{ width: 1, height: '100%', background: color, opacity: 0.55 }} />
                <div
                  style={{
                    position: 'absolute',
                    top: -1,
                    left: '50%',
                    transform: 'translateX(-50%)',
                    width: 5,
                    height: 5,
                    background: color,
                    borderRadius: '1px',
                    rotate: '45deg',
                    opacity: 0.85,
                  }}
                />
              </div>
            )
          })}

          {/* Playhead */}
          <div
            className="absolute pointer-events-none"
            style={{
              top: '-4px',
              left: `${playheadPct}%`,
              height: 'calc(100% + 8px)',
              zIndex: 10,
              transition: isSeeking ? 'none' : 'left 0.1s linear',
            }}
          >
            <div
              style={{
                position: 'absolute',
                top: 0,
                left: '50%',
                transform: 'translateX(-50%)',
                width: 0,
                height: 0,
                borderLeft: '5px solid transparent',
                borderRight: '5px solid transparent',
                borderTop: '8px solid var(--playhead)',
              }}
            />
            <div
              style={{
                position: 'absolute',
                top: '8px',
                left: '50%',
                transform: 'translateX(-50%)',
                width: '2px',
                height: 'calc(100% - 8px)',
                background: 'var(--playhead)',
                boxShadow: '0 0 6px 2px rgba(239,68,68,0.55)',
              }}
            />
          </div>

          {/* Hover tooltip */}
          {hoverFraction !== null && (
            <div
              className="absolute pointer-events-none"
              style={{
                top: '-34px',
                left: `clamp(0px, calc(${(hoverFraction * 100).toFixed(2)}% - ${TOOLTIP_W / 2}px), calc(100% - ${TOOLTIP_W}px))`,
                width: `${TOOLTIP_W}px`,
                zIndex: 20,
              }}
            >
              <div
                className="font-mono text-[11px] text-[var(--text-primary)] px-2 py-1 rounded text-center whitespace-nowrap"
                style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border)' }}
              >
                {formatHoverTime(SESSION_START + hoverFraction * sessionDuration)}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
