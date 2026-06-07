import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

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
    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${process.env.OPENROUTER_API_KEY}`,
        "Content-Type": "application/json",
        "HTTP-Referer": "https://standupsync.com", // Optional, for OpenRouter rankings
        "X-Title": "StandupSync", // Optional
      },
      body: JSON.stringify({
        "model": "anthropic/claude-3-haiku",
        "messages": [
          { "role": "user", "content": prompt }
        ],
        "response_format": { "type": "json_object" }
      })
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.error?.message || 'OpenRouter API error');
    }

    const content = data.choices[0].message.content;
    const result = JSON.parse(content);

    return NextResponse.json(result)
  } catch (err: any) {
    return NextResponse.json({ error: 'AI summary generation failed', details: err.message }, { status: 500 })
  }
}
