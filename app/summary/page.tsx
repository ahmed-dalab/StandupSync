'use client'

import { useState, useEffect } from 'react'
import { WeeklySummary } from '@/types/standup'

export default function WeeklySummaryPage() {
  // Default to current week's Monday
  const getMonday = (d: Date) => {
    d = new Date(d)
    const day = d.getDay()
    const diff = d.getDate() - day + (day === 0 ? -6 : 1)
    return new Date(d.setDate(diff)).toISOString().split('T')[0]
  }

  const [week, setWeek] = useState(getMonday(new Date()))
  const [summary, setSummary] = useState<WeeklySummary | null>(null)
  const [loading, setLoading] = useState(true)
  const [resolvedBlockers, setResolvedBlockers] = useState<Record<string, boolean>>({})

  useEffect(() => {
    const fetchSummary = async () => {
      setLoading(true)
      const res = await fetch(`/api/summary/${week}`)
      const data = await res.json()
      setSummary(data)
      setLoading(false)
    }
    fetchSummary()
  }, [week])

  const toggleBlocker = (blocker: string) => {
    setResolvedBlockers(prev => ({ ...prev, [blocker]: !prev[blocker] }))
  }

  return (
    <div className="min-h-screen bg-[#0b1326] p-6 text-[#dae2fd]">
      <div className="mx-auto max-w-4xl space-y-8">
        <header className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-[#adc6ff]">Weekly Summary</h1>
            <p className="text-sm text-[#c2c6d6]">Week of {week}</p>
          </div>
          <input
            type="date"
            value={week}
            onChange={e => setWeek(getMonday(new Date(e.target.value)))}
            className="rounded-lg border border-[#334155] bg-[#171f33] px-3 py-2 text-sm text-[#dae2fd] outline-none focus:border-[#3b82f6]"
          />
        </header>

        {loading ? (
          <div className="flex justify-center py-20 flex-col items-center gap-4">
             <div className="h-10 w-10 animate-spin rounded-full border-4 border-[#3b82f6] border-t-transparent" />
             <p className="text-sm text-[#c2c6d6]">Claude is analyzing your week...</p>
          </div>
        ) : summary ? (
          <div className="space-y-6">
            <section className="rounded-xl border border-[#334155] bg-[#171f33] p-6 shadow-xl">
              <h2 className="text-lg font-semibold text-[#adc6ff] mb-4 flex items-center gap-2">
                 <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                 </svg>
                 AI Synthesis
              </h2>
              <p className="text-lg leading-relaxed text-[#dae2fd]">{summary.summary}</p>
            </section>

            <div className="grid md:grid-cols-2 gap-6">
              <section className="rounded-xl border border-[#334155] bg-[#171f33] p-6">
                <h3 className="text-md font-bold uppercase tracking-wider text-[#adc6ff] mb-6 border-b border-[#334155] pb-2">Key Accomplishments</h3>
                <ul className="space-y-4">
                  {summary.accomplishments.map((item, i) => (
                    <li key={i} className="flex gap-3 text-sm">
                       <span className="text-[#3b82f6] font-bold">•</span>
                       <span>{item}</span>
                    </li>
                  ))}
                  {summary.accomplishments.length === 0 && <li className="text-sm text-[#c2c6d6]">No accomplishments identified.</li>}
                </ul>
              </section>

              <section className="rounded-xl border border-[#334155] bg-[#171f33] p-6">
                <h3 className="text-md font-bold uppercase tracking-wider text-[#ffb4ab] mb-6 border-b border-[#334155] pb-2">Blockers & Hurdles</h3>
                <ul className="space-y-4">
                  {summary.blockers.map((blocker, i) => (
                    <li key={i} className="flex items-center justify-between group">
                       <span className={`text-sm ${resolvedBlockers[blocker] ? 'text-[#c2c6d6] line-through' : 'text-[#dae2fd]'}`}>
                         {blocker}
                       </span>
                       <button
                         onClick={() => toggleBlocker(blocker)}
                         className={`text-[10px] font-bold uppercase px-2 py-1 rounded ${
                            resolvedBlockers[blocker]
                                ? 'bg-[#3131c0] text-[#b0b2ff]'
                                : 'bg-[#93000a] text-[#ffdad6] hover:bg-[#690005]'
                         }`}
                       >
                         {resolvedBlockers[blocker] ? 'Resolved' : 'Ongoing'}
                       </button>
                    </li>
                  ))}
                  {summary.blockers.length === 0 && <li className="text-sm text-[#c2c6d6]">No blockers reported this week.</li>}
                </ul>
              </section>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  )
}
