import { Clip } from '@/types'

const today = new Date()
today.setHours(10, 0, 0, 0)
export const SESSION_START: number = Math.floor(today.getTime() / 1000)

export const clips: Clip[] = [
  {
    id: 'clip-1',
    label: 'Clip 1',
    startTime: SESSION_START,
    duration: 60,
    frontUrl: 'https://www.w3schools.com/html/mov_bbb.mp4',
    rearUrl: 'https://www.w3schools.com/html/movie.mp4',
  },
  {
    id: 'clip-2',
    label: 'Clip 2',
    startTime: SESSION_START + 60,
    duration: 60,
    frontUrl: 'https://download.samplelib.com/mp4/sample-5s.mp4',
    rearUrl: 'https://download.samplelib.com/mp4/sample-10s.mp4',
  },
  {
    id: 'clip-3',
    label: 'Clip 3',
    startTime: SESSION_START + 120,
    duration: 60,
    frontUrl: 'https://download.samplelib.com/mp4/sample-15s.mp4',
    rearUrl: 'https://download.samplelib.com/mp4/sample-20s.mp4',
  },
  {
    id: 'clip-4',
    label: 'Clip 4',
    startTime: SESSION_START + 180,
    duration: 60,
    frontUrl: 'https://download.samplelib.com/mp4/sample-30s.mp4',
    rearUrl: 'https://download.samplelib.com/mp4/sample-5s.mp4',
  },
  {
    id: 'clip-5',
    label: 'Clip 5',
    startTime: SESSION_START + 240,
    duration: 60,
    frontUrl: 'https://download.samplelib.com/mp4/sample-10s.mp4',
    rearUrl: 'https://download.samplelib.com/mp4/sample-15s.mp4',
  },
  {
    id: 'clip-6',
    label: 'Clip 6',
    startTime: SESSION_START + 300,
    duration: 60,
    frontUrl: 'https://download.samplelib.com/mp4/sample-20s.mp4',
    rearUrl: 'https://download.samplelib.com/mp4/sample-30s.mp4',
  },
]

export const SESSION_DURATION: number = clips.reduce((sum, c) => sum + c.duration, 0)
export const SESSION_END: number = SESSION_START + SESSION_DURATION
