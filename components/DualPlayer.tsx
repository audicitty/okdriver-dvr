'use client'

import { useState } from 'react'
import { LayoutMode } from '@/types'

interface DualPlayerProps {
  frontVideoRef: React.RefObject<HTMLVideoElement | null>
  rearVideoRef: React.RefObject<HTMLVideoElement | null>
  isBuffering: boolean
  layoutMode: LayoutMode
  currentClipIndex: number
  isPlaying: boolean
}

function CornerBrackets({ color }: { color: string }) {
  const s = 12
  const t = 2
  const base: React.CSSProperties = { position: 'absolute', width: s, height: s }
  return (
    <>
      <div style={{ ...base, top: 8, left: 8, borderTop: `${t}px solid ${color}`, borderLeft: `${t}px solid ${color}` }} />
      <div style={{ ...base, top: 8, right: 8, borderTop: `${t}px solid ${color}`, borderRight: `${t}px solid ${color}` }} />
      <div style={{ ...base, bottom: 28, left: 8, borderBottom: `${t}px solid ${color}`, borderLeft: `${t}px solid ${color}` }} />
      <div style={{ ...base, bottom: 28, right: 8, borderBottom: `${t}px solid ${color}`, borderRight: `${t}px solid ${color}` }} />
    </>
  )
}

function CameraLabel({ label, sub }: { label: string; sub: string }) {
  return (
    <div className="absolute top-2 left-2 z-10 select-none flex flex-col gap-0.5">
      <div
        className="font-mono text-[10px] text-white px-1.5 py-0.5 rounded-sm"
        style={{ background: 'rgba(0,0,0,0.65)' }}
      >
        {label}
      </div>
      <div className="font-mono text-[9px] text-[var(--text-secondary)] px-1">{sub}</div>
    </div>
  )
}

function MetadataBar({ gps, speed }: { gps: string; speed: string }) {
  return (
    <div
      className="absolute bottom-0 left-0 right-0 z-10 flex items-center gap-3 px-2 py-1 font-mono text-[9px] select-none"
      style={{ background: 'rgba(0,0,0,0.72)', borderTop: '1px solid rgba(255,255,255,0.07)' }}
    >
      <span className="text-[var(--text-timestamp)]">GPS</span>
      <span className="text-[var(--text-secondary)]">{gps}</span>
      <span className="text-[var(--text-muted)]">|</span>
      <span className="text-[var(--text-timestamp)]">SPD</span>
      <span className="text-white font-semibold">{speed}</span>
    </div>
  )
}

function ActiveBorderOverlay({ active }: { active: boolean }) {
  return (
    <div
      className={active ? 'panel-active-border' : undefined}
      style={{
        position: 'absolute',
        inset: 0,
        zIndex: 11,
        pointerEvents: 'none',
        borderRadius: '2px',
        border: active ? '1px solid var(--accent-primary)' : '1px solid transparent',
      }}
    />
  )
}

function BufferingOverlay({ visible }: { visible: boolean }) {
  if (!visible) return null
  return (
    <div className="absolute inset-0 z-20 flex items-center justify-center bg-black/50">
      <div
        className="w-9 h-9 rounded-full buffer-spin"
        style={{ border: '3px solid transparent', borderTopColor: 'rgba(255,255,255,0.9)' }}
      />
    </div>
  )
}

export default function DualPlayer({
  frontVideoRef,
  rearVideoRef,
  isBuffering,
  layoutMode,
  isPlaying,
}: DualPlayerProps) {
  const [isPipSwapped, setIsPipSwapped] = useState(false)

  const isSideBySide = layoutMode === 'side-by-side'
  const frontIsPip = layoutMode === 'pip' && isPipSwapped
  const rearIsPip = layoutMode === 'pip' && !isPipSwapped

  const pipStyle: React.CSSProperties = {
    position: 'absolute',
    bottom: '16px',
    right: '16px',
    width: '28%',
    aspectRatio: '16 / 9',
    zIndex: 10,
    cursor: 'pointer',
    border: '2px solid rgba(255,255,255,0.25)',
    borderRadius: '4px',
    overflow: 'hidden',
  }

  const mainStyle: React.CSSProperties = {
    position: 'absolute',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
    overflow: 'hidden',
  }

  const frontStyle: React.CSSProperties = isSideBySide
    ? { position: 'absolute', top: 0, left: 0, width: 'calc(50% - 1px)', height: '100%', overflow: 'hidden' }
    : frontIsPip
    ? pipStyle
    : mainStyle

  const rearStyle: React.CSSProperties = isSideBySide
    ? { position: 'absolute', top: 0, right: 0, width: 'calc(50% - 1px)', height: '100%', overflow: 'hidden' }
    : rearIsPip
    ? pipStyle
    : mainStyle

  const bracketColor = isPlaying ? 'rgba(37,99,235,0.7)' : 'rgba(255,255,255,0.15)'

  return (
    <div className="relative w-full h-full bg-black">
      {isSideBySide && (
        <div
          className="absolute top-0 bottom-0"
          style={{ left: '50%', width: '2px', background: 'var(--bg-base)', transform: 'translateX(-50%)', zIndex: 5 }}
        />
      )}

      <div style={frontStyle} onClick={frontIsPip ? () => setIsPipSwapped(s => !s) : undefined}>
        <video
          ref={frontVideoRef}
          muted
          playsInline
          preload="metadata"
          className="w-full h-full object-cover"
        />
        <CameraLabel label="FRONT CAM" sub="CAM-01" />
        {!frontIsPip && <ActiveBorderOverlay active={isPlaying} />}
        {!frontIsPip && <CornerBrackets color={bracketColor} />}
        {!frontIsPip && <MetadataBar gps="12.9716°N 77.5946°E" speed="72 km/h" />}
        <BufferingOverlay visible={isBuffering && !frontIsPip} />
      </div>

      <div style={rearStyle} onClick={rearIsPip ? () => setIsPipSwapped(s => !s) : undefined}>
        <video
          ref={rearVideoRef}
          muted
          playsInline
          preload="metadata"
          className="w-full h-full object-cover"
        />
        <CameraLabel label="REAR CAM" sub="CAM-02" />
        {!rearIsPip && <ActiveBorderOverlay active={isPlaying} />}
        {!rearIsPip && <CornerBrackets color={bracketColor} />}
        {!rearIsPip && <MetadataBar gps="12.9716°N 77.5946°E" speed="68 km/h" />}
        <BufferingOverlay visible={isBuffering && !rearIsPip} />
      </div>
    </div>
  )
}
