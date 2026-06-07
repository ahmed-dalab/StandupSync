'use client'

import { useState, useEffect } from 'react'
import { Standup, StandupFilter } from '@/types/standup'

export default function HistoryPage() {
  const [standups, setStandups] = useState<Standup[]>([])
  const [filter, setFilter] = useState<StandupFilter>('week')
  const [loading, setLoading] = useState(true)
  const [expandedId, setExpandedId] = useState<string | null>(null)

  useEffect(() => {
    const fetchStandups = async () => {
      setLoading(true)
      const res = await fetch(`/api/standups?filter=${filter}`)
      const data = await res.json()
      setStandups(data)
      setLoading(false)
    }
    fetchStandups()
  }, [filter])

  return (
    <div className="min-h-screen bg-[#0b1326] p-6 text-[#dae2fd]">
      <div className="mx-auto max-w-4xl space-y-8">
        <header className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-[#adc6ff]">Standup History</h1>
          <div className="flex rounded-lg bg-[#171f33] p-1 border border-[#334155]">
            {(['week', 'month', 'all'] as StandupFilter[]).map(f => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`px-4 py-1.5 text-xs font-medium rounded-md capitalize transition-all ${
                  filter === f ? 'bg-[#3b82f6] text-white shadow-sm' : 'text-[#c2c6d6] hover:text-[#dae2fd]'
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </header>

        {loading ? (
          <div className="flex justify-center py-20">
             <div className="h-8 w-8 animate-spin rounded-full border-4 border-[#3b82f6] border-t-transparent" />
          </div>
        ) : (
          <div className="grid gap-4">
            {standups.map(s => (
              <div
                key={s.id}
                className="rounded-xl border border-[#334155] bg-[#171f33] overflow-hidden transition-all shadow-md"
              >
                <button
                   onClick={() => setExpandedId(expandedId === s.id ? null : s.id)}
                   className="w-full text-left p-4 flex items-center justify-between hover:bg-[#222a3d]"
                >
                   <div>
                     <span className="text-sm font-semibold text-[#adc6ff]">{s.date}</span>
                     <p className="text-xs text-[#c2c6d6] mt-1 line-clamp-1">{s.did_today}</p>
                   </div>
                   <svg
                     className={`h-5 w-5 text-[#c2c6d6] transition-transform ${expandedId === s.id ? 'rotate-180' : ''}`}
                     fill="none" viewBox="0 0 24 24" stroke="currentColor"
                   >
                     <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                   </svg>
                </button>

                {expandedId === s.id && (
                  <div className="p-4 pt-0 border-t border-[#334155] space-y-4 bg-[#131b2e]">
                    <div className="mt-4">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-[#adc6ff] mb-2">Accomplishments</h4>
                      <p className="text-sm text-[#dae2fd] whitespace-pre-wrap">{s.did_today}</p>
                    </div>
                    <div>
                      <h4 className="text-xs font-bold uppercase tracking-wider text-[#adc6ff] mb-2">Plan for next</h4>
                      <p className="text-sm text-[#dae2fd] whitespace-pre-wrap">{s.will_do}</p>
                    </div>
                    {s.blockers && (
                      <div>
                        <h4 className="text-xs font-bold uppercase tracking-wider text-[#ffb4ab] mb-2">Blockers</h4>
                        <p className="text-sm text-[#dae2fd] whitespace-pre-wrap">{s.blockers}</p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}
            {standups.length === 0 && (
                <div className="text-center py-20 text-[#c2c6d6] border-2 border-dashed border-[#334155] rounded-xl">
                   No standups found for this period.
                </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
