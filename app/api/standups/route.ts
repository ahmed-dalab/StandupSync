import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const filter = searchParams.get('filter')
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  let query = supabase
    .from('standups')
    .select('*')
    .eq('user_id', user.id)
    .order('date', { ascending: false })

  if (filter === 'week') {
    const lastWeek = new Date()
    lastWeek.setDate(lastWeek.getDate() - 7)
    query = query.gte('date', lastWeek.toISOString().split('T')[0])
  } else if (filter === 'month') {
    const lastMonth = new Date()
    lastMonth.setMonth(lastMonth.getMonth() - 1)
    query = query.gte('date', lastMonth.toISOString().split('T')[0])
  }

  const { data, error } = await query

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json(data)
}

export async function POST(request: Request) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const body = await request.json()
  const { date, did_today, will_do, blockers, is_draft } = body

  const { data, error } = await supabase
    .from('standups')
    .upsert({
      user_id: user.id,
      date: date || new Date().toISOString().split('T')[0],
      did_today,
      will_do,
      blockers,
      is_draft: is_draft ?? false
    })
    .select()
    .single()

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json(data)
}
