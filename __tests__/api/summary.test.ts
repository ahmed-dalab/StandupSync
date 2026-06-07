import { GET } from '@/app/api/summary/[week]/route'
import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

jest.mock('@/lib/supabase/server')

describe('GET /api/summary/[week]', () => {
  let mockSupabase: any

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

    // Mock global fetch for OpenRouter
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: jest.fn().mockResolvedValue({
        choices: [{
          message: {
            content: JSON.stringify({
              summary: 'Great week.',
              blockers: ['None'],
              accomplishments: ['Feature A']
            })
          }
        }]
      })
    })
  })

  it('returns unauthorized if no user', async () => {
    mockSupabase.auth.getUser.mockResolvedValue({ data: { user: null } })
    const req = new Request('http://localhost/api/summary/2026-06-01')
    const res = await GET(req, { params: Promise.resolve({ week: '2026-06-01' }) })
    expect(res.status).toBe(401)
  })

  it('returns summary from OpenRouter', async () => {
    mockSupabase.from().select().eq().gte().lte.mockResolvedValue({
      data: [{ date: '2026-06-01', did_today: 'Task 1', will_do: 'Task 2', blockers: null }],
      error: null
    })

    const req = new Request('http://localhost/api/summary/2026-06-01')
    const res = await GET(req, { params: Promise.resolve({ week: '2026-06-01' }) })
    const data = await res.json()

    expect(res.status).toBe(200)
    expect(data.summary).toBe('Great week.')
    expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining('openrouter.ai'),
        expect.any(Object)
    )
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
    expect(global.fetch).not.toHaveBeenCalled()
  })
})
