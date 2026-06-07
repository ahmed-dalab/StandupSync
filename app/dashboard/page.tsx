import { createClient } from '@/lib/supabase/server'
import DashboardClient from './DashboardClient'
import { redirect } from 'next/navigation'

export default async function DashboardPage() {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const todayStr = new Date().toISOString().split('T')[0]

  // Get Mon-Sun range for current week
  const now = new Date()
  const day = now.getDay()
  const diff = now.getDate() - day + (day === 0 ? -6 : 1) // adjust when day is sunday
  const monday = new Date(now.setDate(diff))

  const { data: standups } = await supabase
    .from('standups')
    .select('*')
    .eq('user_id', user.id)
    .gte('date', monday.toISOString().split('T')[0])
    .order('date', { ascending: false })

  const hasLoggedToday = standups?.some(s => s.date === todayStr) || false

  return (
    <DashboardClient
        user={{ name: user.user_metadata.full_name, email: user.email }}
        thisWeeksStandups={standups || []}
        hasLoggedToday={hasLoggedToday}
    />
  )
}
