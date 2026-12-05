import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { complete, evaluate, initialProgress, type Progress, type Status } from './lib/rhythm'

interface State {
  progress: Progress
  status: Status
  refresh: () => void
  completeToday: () => void
}

// Local-only persistence (MVP). No accounts; progress never leaves the device.
export const useStore = create<State>()(
  persist(
    (set, get) => ({
      progress: initialProgress,
      status: 'fresh',
      refresh: () => {
        const r = evaluate(get().progress, Date.now())
        set({ progress: r.progress, status: r.status })
      },
      completeToday: () => set({ progress: complete(get().progress, Date.now()), status: 'in-rhythm' }),
    }),
    { name: 'disciples-quest-v1', partialize: (s) => ({ progress: s.progress }) },
  ),
)
