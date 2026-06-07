import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'
import Anthropic from '@anthropic-ai/sdk'

export async function GET(
  request: Request,
  { params }: { params: Promise<{ week: string }> }
) {
  const { week } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  // Calculate Sun
  const monday = new Date(week)
  const sunday = new Date(monday)
  sunday.setDate(monday.getDate() + 6)

  const { data: standups, error } = await supabase
    .from('standups')
    .select('*')
    .eq('user_id', user.id)
    .gte('date', monday.toISOString().split('T')[0])
    .lte('date', sunday.toISOString().split('T')[0])

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  if (!standups || standups.length === 0) {
    return NextResponse.json({ summary: 'No standups logged for this week.', blockers: [], accomplishments: [] })
  }

  const anthropic = new Anthropic({
    apiKey: process.env.ANTHROPIC_API_KEY,
  })

  const prompt = `
Here is a list of my daily standups for the week starting ${week}:
${standups.map(s => `Date: ${s.date}\nDid: ${s.did_today}\nWill do: ${s.will_do}\nBlockers: ${s.blockers || 'None'}`).join('\n\n')}

Please provide a weekly summary in JSON format:
{
  "summary": "2-3 sentences summarizing accomplishments",
  "blockers": ["list", "of", "blockers"],
  "accomplishments": ["list", "of", "key", "achievements"]
}
`

  try {
    const response = await anthropic.messages.create({
      model: 'claude-haiku-4-5-20251001',
      max_tokens: 1000,
      messages: [{ role: 'user', content: prompt }],
    })

    const content = response.content[0]
    if (content.type !== 'text') {
        throw new Error('Unexpected response format from Anthropic')
    }
    const jsonStr = content.text.substring(content.text.indexOf('{'), content.text.lastIndexOf('}') + 1)
    const result = JSON.parse(jsonStr)

    return NextResponse.json(result)
  } catch (err: any) {
    return NextResponse.json({ error: 'AI summary generation failed', details: err.message }, { status: 500 })
  }
}
