import { GET } from '@/app/api/summary/[week]/route'
import { createClient } from '@/lib/supabase/server'
import Anthropic from '@anthropic-ai/sdk'
import { NextResponse } from 'next/server'

jest.mock('@/lib/supabase/server')
jest.mock('@anthropic-ai/sdk')

describe('GET /api/summary/[week]', () => {
  let mockSupabase: any
  let mockAnthropic: any

  beforeEach(() => {
    mockSupabase = {
      auth: {
        getUser: jest.fn().mockResolvedValue({ data: { user: { id: 'user-1' } } }),
      },
      from: jest.fn().mockReturnThis(),
      select: jest.fn().mockReturnThis(),
      eq: jest.fn().mockReturnThis(),
      gte: jest.fn().mockReturnThis(),
      lte: jest.fn().mockReturnThis(),
    }
    ;(createClient as jest.Mock).mockResolvedValue(mockSupabase)

    mockAnthropic = {
      messages: {
        create: jest.fn().mockResolvedValue({
          content: [{ type: 'text', text: JSON.stringify({
            summary: 'Great week.',
            blockers: ['None'],
            accomplishments: ['Feature A']
          }) }]
        }),
      },
    }
    ;(Anthropic as jest.Mock).mockImplementation(() => mockAnthropic)
  })

  it('returns unauthorized if no user', async () => {
    mockSupabase.auth.getUser.mockResolvedValue({ data: { user: null } })
    const req = new Request('http://localhost/api/summary/2026-06-01')
    const res = await GET(req, { params: Promise.resolve({ week: '2026-06-01' }) })
    expect(res.status).toBe(401)
  })

  it('returns summary from Anthropic', async () => {
    mockSupabase.from().select().eq().gte().lte.mockResolvedValue({
      data: [{ date: '2026-06-01', did_today: 'Task 1', will_do: 'Task 2', blockers: null }],
      error: null
    })

    const req = new Request('http://localhost/api/summary/2026-06-01')
    const res = await GET(req, { params: Promise.resolve({ week: '2026-06-01' }) })
    const data = await res.json()

    expect(res.status).toBe(200)
    expect(data.summary).toBe('Great week.')
    expect(mockAnthropic.messages.create).toHaveBeenCalled()
  })

  it('returns empty summary if no standups', async () => {
    mockSupabase.from().select().eq().gte().lte.mockResolvedValue({
      data: [],
      error: null
    })

    const req = new Request('http://localhost/api/summary/2026-06-01')
    const res = await GET(req, { params: Promise.resolve({ week: '2026-06-01' }) })
    const data = await res.json()

    expect(data.summary).toContain('No standups')
    expect(mockAnthropic.messages.create).not.toHaveBeenCalled()
  })
})
