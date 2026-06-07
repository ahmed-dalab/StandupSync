'use client'

import { Standup } from '@/types/standup'
import Link from 'next/link'

interface DashboardClientProps {
  user: { name?: string; email?: string }
  thisWeeksStandups: Standup[]
  hasLoggedToday: boolean
}

export default function DashboardClient({ user, thisWeeksStandups, hasLoggedToday }: DashboardClientProps) {
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri']
  const today = new Date().toLocaleDateString('en-US', { weekday: 'short', month: 'long', day: 'numeric' })

  // Mock streak for Mon-Fri dots based on thisWeeksStandups
  const streak = days.map(day => {
    return thisWeeksStandups.some(s => {
        const d = new Date(s.date)
        return d.toLocaleDateString('en-US', { weekday: 'short' }) === day
    })
  })

  return (
    <div className="min-h-screen bg-[#0b1326] p-6 text-[#dae2fd]">
      <div className="mx-auto max-w-4xl space-y-8">
        <header className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-[#adc6ff]">Hello, ${user.name || user.email?.split('@')[0]}</h1>
            <p className="text-[#c2c6d6]">${today}</p>
          </div>
          <div className="flex gap-4">
             <Link href="/history" className="text-sm font-medium text-[#adc6ff] hover:underline">History</Link>
             <Link href="/summary" className="text-sm font-medium text-[#adc6ff] hover:underline">Weekly Summary</Link>
          </div>
        </header>

        <section className="rounded-xl border border-[#334155] bg-[#171f33] p-6 shadow-lg">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold text-[#adc6ff]">Weekly Progress</h2>
              <div className="mt-4 flex gap-3">
                {days.map((day, i) => (
                  <div key={day} className="flex flex-col items-center gap-2">
                    <div className={`h-4 w-4 rounded-full ${streak[i] ? 'bg-[#3b82f6]' : 'bg-[#2d3449] border border-[#424754]'}`} />
                    <span className="text-xs text-[#c2c6d6]">${day}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="text-right">
              {hasLoggedToday ? (
                <div className="flex items-center gap-2 text-[#adc6ff]">
                  <span className="text-sm font-medium">Already logged ✓</span>
                </div>
              ) : (
                <Link
                  href="/log"
                  className="inline-block rounded-lg bg-[#3b82f6] px-6 py-2 text-sm font-semibold text-white transition-all hover:bg-[#2563eb]"
                >
                  Log Today's Standup
                </Link>
              )}
            </div>
          </div>
        </section>

        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-[#adc6ff]">Recent Entries</h2>
            <Link href="/history" className="text-sm text-[#3b82f6] hover:underline">View all</Link>
          </div>
          <div className="grid gap-4">
            {thisWeeksStandups.slice(0, 3).map(s => (
              <div key={s.id} className="rounded-lg border border-[#334155] bg-[#171f33] p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-[#adc6ff]">${s.date}</span>
                  {s.is_draft && <span className="text-[10px] bg-[#df7412] text-white px-2 py-0.5 rounded-full">Draft</span>}
                </div>
                <p className="line-clamp-1 text-sm text-[#c2c6d6]">${s.did_today}</p>
              </div>
            ))}
            {thisWeeksStandups.length === 0 && (
                <p className="text-center py-8 text-[#c2c6d6] border border-dashed border-[#424754] rounded-lg">No entries this week yet.</p>
            )}
          </div>
        </section>
      </div>
    </div>
  )
}
