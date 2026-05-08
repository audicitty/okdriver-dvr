# okDriver DVR

**Live demo:** https://okdriver-dvr.vercel.app

A browser-based dashcam DVR playback viewer built with Next.js. Plays back synchronized dual-camera footage (front + rear) from a recorded driving session, with a professional video editor interface for reviewing incidents.

## Features

- **Dual-camera sync** — front and rear video feeds stay frame-locked throughout playback, including after seeks
- **Side-by-side and PiP layouts** — toggle between split-screen and picture-in-picture; click the PiP panel to swap cameras
- **Two-track timeline** — V1/V2 tracks with per-clip seeded waveforms; click anywhere to seek
- **Event log** — colored incident markers on the timeline (hard brakes, sharp turns, speed events); clicking an event seeks directly to it
- **Variable playback speed** — 1×, 1.5×, 2× with an animated sliding indicator
- **Keyboard shortcuts** — `Space` to play/pause, `←` / `→` to step 10 s
- **Frame-accurate timecode** — SMPTE-style HH:MM:SS:FF display at 30 fps
- **Metadata overlays** — GPS coordinates and speed bar on each camera panel
- **Animated playback indicators** — corner brackets and border pulse while recording/playing

## Tech Stack

- [Next.js 16](https://nextjs.org/) (App Router)
- [React 19](https://react.dev/)
- [Tailwind CSS v4](https://tailwindcss.com/)
- TypeScript — strict mode throughout

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Keyboard Shortcuts

| Key | Action |
|-----|--------|
| `Space` | Play / Pause |
| `→` | Seek forward 10 seconds |
| `←` | Seek backward 10 seconds |

## Project Structure

```
app/
  page.tsx          # Root layout — sidebar, event log, header
  globals.css       # Design tokens (CSS variables), keyframe animations
  layout.tsx        # Font loading, HTML shell
components/
  DualPlayer.tsx    # Dual video panels with metadata overlays and corner brackets
  Controls.tsx      # Playback bar — play/pause, speed pills, progress, timecode
  Timeline.tsx      # Two-track scrubber with waveforms and event markers
hooks/
  useVideoSync.ts   # Sync engine — clip sequencing, seek gating, drift correction
data/
  clips.ts          # Session clip manifest with timestamps and video URLs
types/
  index.ts          # Shared TypeScript types (Clip, LayoutMode, PlaybackSpeed)
```

## Configuration

Video sources are defined in `data/clips.ts`. Swap in any publicly accessible MP4 URLs. The session clock seeds to today at 10:00 AM so displayed timestamps reflect a realistic drive window.

## Deployment

```bash
npx vercel --prod
```

No backend or database required — the app is fully static and runs entirely in the browser.
