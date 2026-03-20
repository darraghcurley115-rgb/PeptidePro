import { useEffect } from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import BottomNav from '@/components/BottomNav'
import Today from '@/pages/Today'
import Log from '@/pages/Log'
import Cycle from '@/pages/Cycle'
import Progress from '@/pages/Progress'
import Profile from '@/pages/Profile'
import { useStore } from '@/store/useStore'
import { fetchInitialData } from '@/lib/api'

export default function App() {
  const hydrate = useStore(s => s.hydrate)
  const isLoaded = useStore(s => s.isLoaded)

  useEffect(() => {
    fetchInitialData()
      .then(data => hydrate(data ?? null))
      .catch(() => hydrate(null))
  }, [hydrate])

  if (!isLoaded) {
    return (
      <div
        className="mx-auto w-full max-w-app min-h-screen flex items-center justify-center"
        style={{ background: 'var(--bg)' }}
      >
        <div className="flex flex-col items-center gap-3">
          <div
            className="w-10 h-10 rounded-full border-2 border-t-transparent animate-spin"
            style={{ borderColor: 'var(--acc)', borderTopColor: 'transparent' }}
          />
          <span className="text-xs font-medium" style={{ color: 'var(--t3)' }}>
            Loading…
          </span>
        </div>
      </div>
    )
  }

  return (
    <BrowserRouter>
      <div className="mx-auto w-full max-w-app min-h-screen flex flex-col relative">
        <main className="flex-1 overflow-y-auto pb-20">
          <Routes>
            <Route path="/"         element={<Today />} />
            <Route path="/log"      element={<Log />} />
            <Route path="/cycle"    element={<Cycle />} />
            <Route path="/progress" element={<Progress />} />
            <Route path="/profile"  element={<Profile />} />
          </Routes>
        </main>
        <BottomNav />
      </div>
    </BrowserRouter>
  )
}
