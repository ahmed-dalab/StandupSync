export interface Standup {
  id: string;
  user_id: string;
  date: string; // YYYY-MM-DD
  did_today: string;
  will_do: string;
  blockers: string | null;
  is_draft: boolean;
  created_at: string;
}

export interface WeeklySummary {
  summary: string;
  blockers: string[];
  accomplishments: string[];
}

export type StandupFilter = 'week' | 'month' | 'all';
