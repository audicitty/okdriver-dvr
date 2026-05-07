'use client'

import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useVideoSync } from '@/hooks/useVideoSync'
import DualPlayer from '@/components/DualPlayer'
import Timeline, { TimelineEvent } from '@/components/Timeline'
import Controls from '@/components/Controls'
import { clips, SESSION_DURATION, SESSION_END, SESSION_START } from '@/data/clips'

const EVENTS: TimelineEvent[] = [
  { offsetSeconds: 12, type: 'speed', label: 'Speed: 85 km/h' },
  { offsetSeconds: 35, type: 'brake', label: 'Hard Brake' },
  { offsetSeconds: 78, type: 'turn', label: 'Sharp Turn' },
  { offsetSeconds: 145, type: 'speed', label: 'Speed: 92 km/h' },
  { offsetSeconds: 210, type: 'event', label: 'Lane Change' },
  { offsetSeconds: 290, type: 'brake', label: 'Sudden Stop' },
  { offsetSeconds: 340, type: 'speed', label: 'Speed: 110 km/h' },
]

const EVENT_TYPE_LABELS: Record<string, string> = {
  speed: 'SPD',
  brake: 'BRK',
  turn: 'TRN',
  event: 'EVT',
}

const EVENT_TYPE_COLORS: Record<string, string> = {
  speed: '#F59E0B',
  brake: '#EF4444',
  turn: '#8B5CF6',
  event: '#10B981',
}

function formatSessionDate(start: number, end: number): string {
  const d = new Date(start * 1000)
  const dayLabel = d.toLocaleDateString('en-US', {
    weekday: 'short',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
  const startTime = new Date(start * 1000).toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  })
  const endTime = new Date(end * 1000).toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  })
  return `${dayLabel} · ${startTime} – ${endTime}`
}

function formatDuration(seconds: number): string {
  const m = Math.floor(seconds / 60)
  const s = seconds % 60
  return `${m}:${String(s).padStart(2, '0')}`
}

function formatEventTime(offsetSeconds: number): string {
  return new Date((SESSION_START + offsetSeconds) * 1000).toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  })
}

function CutIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="6" cy="6" r="3" />
      <circle cx="6" cy="18" r="3" />
      <line x1="20" y1="4" x2="8.12" y2="15.88" />
      <line x1="14.47" y1="14.48" x2="20" y2="20" />
      <line x1="8.12" y1="8.12" x2="12" y2="12" />
    </svg>
  )
}

function SnapIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M6 4v4a6 6 0 0 0 12 0V4" />
      <line x1="6" y1="4" x2="6" y2="8" />
      <line x1="18" y1="4" x2="18" y2="8" />
      <line x1="4" y1="20" x2="20" y2="20" />
    </svg>
  )
}

function LayersIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <polygon points="12 2 2 7 12 12 22 7 12 2" />
      <polyline points="2 17 12 22 22 17" />
      <polyline points="2 12 12 17 22 12" />
    </svg>
  )
}

function FlagIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z" />
      <line x1="4" y1="22" x2="4" y2="15" />
    </svg>
  )
}

type SidebarTool = 'cut' | 'snap' | 'layers' | 'flag'

const SIDEBAR_TOOLS = [
  { id: 'cut' as SidebarTool, Icon: CutIcon, label: 'Cut' },
  { id: 'snap' as SidebarTool, Icon: SnapIcon, label: 'Snap' },
  { id: 'layers' as SidebarTool, Icon: LayersIcon, label: 'Tracks' },
  { id: 'flag' as SidebarTool, Icon: FlagIcon, label: 'Mark' },
]

export default function Page() {
  const {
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
  } = useVideoSync()

  const sessionElapsedRef = useRef(0)
  useLayoutEffect(() => {
    sessionElapsedRef.current = sessionElapsed
  })

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        e.preventDefault()
        togglePlayPause()
      } else if (e.code === 'ArrowRight') {
        e.preventDefault()
        seekToSessionTime(sessionElapsedRef.current + 10)
      } else if (e.code === 'ArrowLeft') {
        e.preventDefault()
        seekToSessionTime(Math.max(0, sessionElapsedRef.current - 10))
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [togglePlayPause, seekToSessionTime])

  const [activeTool, setActiveTool] = useState<SidebarTool>('cut')

  const sessionDate = formatSessionDate(SESSION_START, SESSION_END)
  const totalDuration = formatDuration(SESSION_DURATION)

  const activeEventIdx = EVENTS.reduce<number>(
    (acc, ev, i) => (ev.offsetSeconds <= Math.floor(sessionElapsed) ? i : acc),
    -1
  )

  return (
    <div className="flex flex-col h-screen overflow-hidden bg-[var(--bg-base)]">
      {/* Header */}
      <header
        className="flex items-center justify-between px-4 shrink-0"
        style={{ height: '48px', background: 'var(--bg-panel)', borderBottom: '1px solid var(--border)' }}
      >
        {/* Left: logo */}
        <div className="flex items-baseline gap-2">
          <span className="font-sans font-bold text-[16px] text-white">okDriver</span>
          <span className="font-sans text-[12px] text-[var(--text-secondary)]">DVR Playback</span>
        </div>

        {/* Center: session date */}
        <div className="font-mono text-[12px] text-[var(--text-secondary)]">{sessionDate}</div>

        {/* Right: REC + actions + meta */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5">
            <div className="w-2 h-2 rounded-full bg-[var(--accent-live)] rec-pulse" />
            <span className="font-mono text-[10px] text-[var(--accent-live)] tracking-widest">REC</span>
          </div>

          <div
            className="w-px self-stretch"
            style={{ background: 'var(--border)' }}
          />

          <button
            className="font-sans text-[12px] text-[var(--text-secondary)] cursor-pointer hover:brightness-125 transition-[filter]"
            style={{
              background: 'var(--bg-elevated)',
              border: '1px solid var(--border)',
              borderRadius: '5px',
              padding: '4px 10px',
            }}
          >
            ↑ Export
          </button>
          <button
            className="font-sans text-[12px] text-white cursor-pointer hover:brightness-125 transition-[filter]"
            style={{
              background: 'var(--accent-primary)',
              border: '1px solid rgba(255,255,255,0.1)',
              borderRadius: '5px',
              padding: '4px 10px',
            }}
          >
            ⬧ Share
          </button>

          <div className="font-mono text-[11px] text-[var(--text-muted)]">
            {clips.length} clips · {totalDuration}
          </div>
        </div>
      </header>

      {/* Body */}
      <div className="flex flex-row flex-1 min-h-0">
        {/* Left sidebar */}
        <div
          className="flex flex-col items-center pt-3 gap-1 shrink-0"
          style={{ width: '48px', background: 'var(--bg-panel)', borderRight: '1px solid var(--border)' }}
        >
          {SIDEBAR_TOOLS.map(({ id, Icon, label }) => {
            const isActive = activeTool === id
            return (
              <button
                key={id}
                title={label}
                onClick={() => setActiveTool(id)}
                className="flex items-center justify-center rounded-md cursor-pointer transition-[filter,background] hover:brightness-125"
                style={{
                  width: '36px',
                  height: '36px',
                  background: isActive ? 'var(--accent-primary)' : 'transparent',
                  color: isActive ? '#fff' : 'var(--text-muted)',
                  border: isActive ? 'none' : '1px solid transparent',
                }}
                aria-label={label}
              >
                <Icon />
              </button>
            )
          })}
        </div>

        {/* Center: video + controls + timeline */}
        <div className="flex flex-col flex-1 min-w-0 min-h-0">
          <main className="flex-1 overflow-hidden min-h-0">
            <DualPlayer
              frontVideoRef={frontVideoRef}
              rearVideoRef={rearVideoRef}
              isBuffering={isBuffering}
              layoutMode={layoutMode}
              currentClipIndex={currentClipIndex}
              isPlaying={isPlaying}
            />
          </main>

          <Controls
            isPlaying={isPlaying}
            playbackSpeed={playbackSpeed}
            sessionElapsed={sessionElapsed}
            sessionDuration={SESSION_DURATION}
            currentClipIndex={currentClipIndex}
            totalClips={clips.length}
            layoutMode={layoutMode}
            onPlayPause={togglePlayPause}
            onSpeedChange={setSpeed}
            onLayoutToggle={toggleLayout}
          />

          <Timeline
            clips={clips}
            sessionDuration={SESSION_DURATION}
            sessionElapsed={sessionElapsed}
            currentClipIndex={currentClipIndex}
            onSeek={seekToSessionTime}
            events={EVENTS}
          />
        </div>

        {/* Right: Event Log */}
        <div
          className="flex flex-col shrink-0"
          style={{ width: '200px', background: 'var(--bg-panel)', borderLeft: '1px solid var(--border)' }}
        >
          <div
            className="px-3 py-2 font-sans text-[11px] font-semibold text-[var(--text-secondary)] tracking-widest uppercase shrink-0"
            style={{ borderBottom: '1px solid var(--border)' }}
          >
            Event Log
          </div>
          <div className="flex flex-col overflow-y-auto flex-1" style={{ gap: '1px' }}>
            {EVENTS.map((ev, i) => {
              const isActive = i === activeEventIdx
              const color = EVENT_TYPE_COLORS[ev.type] ?? EVENT_TYPE_COLORS.event
              const badge = EVENT_TYPE_LABELS[ev.type] ?? 'EVT'
              return (
                <button
                  key={i}
                  onClick={() => seekToSessionTime(ev.offsetSeconds)}
                  className="w-full text-left px-3 py-2 cursor-pointer transition-colors hover:brightness-125"
                  style={{
                    background: isActive ? 'rgba(37,99,235,0.15)' : 'transparent',
                    borderLeft: isActive ? `2px solid var(--accent-primary)` : '2px solid transparent',
                  }}
                >
                  <div className="flex items-center gap-2 mb-0.5">
                    <span
                      className="font-mono text-[9px] px-1 rounded-sm"
                      style={{ background: `${color}22`, color, border: `1px solid ${color}55` }}
                    >
                      {badge}
                    </span>
                    <span className="font-mono text-[9px] text-[var(--text-muted)]">
                      {formatEventTime(ev.offsetSeconds)}
                    </span>
                  </div>
                  <div className="font-sans text-[11px] text-[var(--text-secondary)]">{ev.label}</div>
                </button>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}
