'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'

export default function LogStandupPage() {
  const router = useRouter()
  const [formData, setFormData] = useState({
    did_today: '',
    will_do: '',
    blockers: ''
  })
  const [loading, setLoading] = useState(false)
  const [existingId, setExistingId] = useState<string | null>(null)

  const todayStr = new Date().toISOString().split('T')[0]

  useEffect(() => {
    // Fetch today's standup if it exists
    const fetchToday = async () => {
        const res = await fetch(`/api/standups/${todayStr}`)
        const data = await res.json()
        if (data) {
            setFormData({
                did_today: data.did_today,
                will_do: data.will_do,
                blockers: data.blockers || ''
            })
            setExistingId(data.id)
        }
    }
    fetchToday()
  }, [todayStr])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    const method = existingId ? 'PATCH' : 'POST'
    const url = existingId ? `/api/standups/${todayStr}` : '/api/standups'

    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...formData, date: todayStr })
    })

    if (res.ok) {
      router.push('/dashboard')
      router.refresh()
    } else {
      alert('Failed to save standup')
    }
    setLoading(false)
  }

  return (
    <div className="min-h-screen bg-[#0b1326] p-6 text-[#dae2fd]">
      <div className="mx-auto max-w-2xl space-y-8">
        <header>
           <h1 className="text-2xl font-bold text-[#adc6ff]">Daily Standup</h1>
           <p className="text-[#c2c6d6]">{todayStr}</p>
        </header>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <label className="text-sm font-medium text-[#adc6ff]">What did you do today?</label>
            <textarea
              required
              value={formData.did_today}
              onChange={e => setFormData({ ...formData, did_today: e.target.value })}
              className="w-full rounded-lg border border-[#334155] bg-[#171f33] p-3 text-sm text-[#dae2fd] focus:border-[#3b82f6] focus:outline-none min-h-[100px]"
              placeholder="List your accomplishments..."
            />
            <div className="text-right text-[10px] text-[#c2c6d6]">{formData.did_today.length} characters</div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-[#adc6ff]">What will you do tomorrow?</label>
            <textarea
              required
              value={formData.will_do}
              onChange={e => setFormData({ ...formData, will_do: e.target.value })}
              className="w-full rounded-lg border border-[#334155] bg-[#171f33] p-3 text-sm text-[#dae2fd] focus:border-[#3b82f6] focus:outline-none min-h-[100px]"
              placeholder="What's on the roadmap?..."
            />
            <div className="text-right text-[10px] text-[#c2c6d6]">{formData.will_do.length} characters</div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-[#adc6ff]">Any blockers?</label>
            <textarea
              value={formData.blockers}
              onChange={e => setFormData({ ...formData, blockers: e.target.value })}
              className="w-full rounded-lg border border-[#334155] bg-[#171f33] p-3 text-sm text-[#dae2fd] focus:border-[#3b82f6] focus:outline-none min-h-[100px]"
              placeholder="Anything slowing you down?..."
            />
            <div className="text-right text-[10px] text-[#c2c6d6]">{formData.blockers.length} characters</div>
          </div>

          <div className="flex gap-4">
             <button
                type="submit"
                disabled={loading}
                className="flex-1 rounded-lg bg-[#3b82f6] px-6 py-3 text-sm font-semibold text-white transition-all hover:bg-[#2563eb] disabled:opacity-50"
             >
                {loading ? 'Saving...' : 'Submit Standup'}
             </button>
             <button
                type="button"
                onClick={() => router.back()}
                className="rounded-lg border border-[#334155] px-6 py-3 text-sm font-semibold text-[#adc6ff] transition-all hover:bg-[#171f33]"
             >
                Cancel
             </button>
          </div>
        </form>
      </div>
    </div>
  )
}
