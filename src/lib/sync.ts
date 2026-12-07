import { supabase } from './supabase'
import { loadProgress } from './store'

/**
 * Migrates guest progress (localStorage `typeline_ar_v1`) to Supabase for the
 * signed-in user. Safe to call repeatedly: user_progress/daily_goals are upserted,
 * saved_words are upserted on (user_id, word). No-op when Supabase is not configured.
 */
export async function migrateGuestProgress(userId: string): Promise<{ ok: boolean; message: string }> {
  if (!supabase) return { ok: false, message: 'Supabase is not configured; progress stays on this device.' }
  const p = loadProgress()
  const { error: progErr } = await supabase.from('user_progress').upsert({
    user_id: userId, xp: p.xp, streak: p.streak, lines_typed: p.linesTyped,
    correct_chars: p.correctChars, total_chars: p.totalChars, updated_at: new Date().toISOString(),
  })
  if (progErr) return { ok: false, message: progErr.message }
  await supabase.from('daily_goals').upsert({
    user_id: userId, goal_lines: p.goal, done_lines: p.doneToday, day: new Date().toISOString().slice(0, 10),
  })
  const words = Object.values(p.saved)
  if (words.length) {
    await supabase.from('saved_words').upsert(words.map(s => ({
      user_id: userId, word: s.en, translation_ar: s.ar, ipa: s.ipa, pos: s.pos,
      source_line: s.source, interval_days: s.srs.intervalDays, ease: s.srs.ease,
      reps: s.srs.reps, due_at: new Date(s.srs.dueAt).toISOString(),
    })), { onConflict: 'user_id,word' })
  }
  return { ok: true, message: `Synced ${words.length} saved words and your XP/progress.` }
}
