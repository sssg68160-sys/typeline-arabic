import { supabase } from './supabase'
import { loadProgress, localDay, LS_KEY, type PendingReview, type Progress, type SavedWord } from './store'

export interface SyncResult { ok: boolean; message: string }

const NOT_CONFIGURED: SyncResult = { ok: false, message: 'Supabase غير مهيأ؛ يبقى التقدم على هذا الجهاز فقط.' }

/* ------------------------------------------------------------------ types */

interface CloudProgress {
  xp: number; streak: number; linesTyped: number; correctChars: number; totalChars: number;
  updatedAt: string | null
}
export interface CloudSavedWord extends SavedWord { cloudId: string }
interface CloudGoal { day: string; goalLines: number; doneLines: number }

export interface CloudState {
  progress: CloudProgress | null
  savedWords: CloudSavedWord[]
  /** daily_goals rows from the last 30 days, newest first. */
  goals: CloudGoal[]
  profile: { displayName: string | null; level: string } | null
  /**
   * The current schema (001_init.sql) has no columns for per-story completion
   * or resume positions in user_progress, so pull never populates these; the
   * merge still unions them if a future schema provides them.
   */
  completed?: Record<string, boolean>
  resume?: Record<string, number>
}

/* ------------------------------------------------------------ pull (cloud) */

/**
 * Downloads the user's cloud state. Returns null on ANY failure so callers can
 * refuse to push (pushing after a failed pull is exactly how a fresh device
 * used to wipe richer cloud data). Never throws.
 */
export async function pullCloudState(userId: string): Promise<CloudState | null> {
  if (!supabase) return null
  try {
    const since = new Date()
    since.setDate(since.getDate() - 30)
    // Progress is fetched separately so the completed/resume columns (added by
    // migration 003) can fall back gracefully on a database that has not run
    // 003 yet — sync must never break because of two optional columns.
    let prog = await supabase.from('user_progress')
      .select('xp, streak, lines_typed, correct_chars, total_chars, updated_at, completed, resume')
      .eq('user_id', userId).maybeSingle()
    if (prog.error) {
      prog = await supabase.from('user_progress')
        .select('xp, streak, lines_typed, correct_chars, total_chars, updated_at')
        .eq('user_id', userId).maybeSingle()
    }
    const [saved, goals, profile] = await Promise.all([
      supabase.from('saved_words')
        .select('id, word, translation_ar, ipa, pos, source_line, interval_days, ease, reps, due_at')
        .eq('user_id', userId),
      supabase.from('daily_goals')
        .select('day, goal_lines, done_lines')
        .eq('user_id', userId).gte('day', localDay(since)).order('day', { ascending: false }),
      supabase.from('profiles')
        .select('display_name, level')
        .eq('id', userId).maybeSingle(),
    ])
    if (prog.error || saved.error || goals.error || profile.error) return null
    const progRow = prog.data as null | {
      xp: number; streak: number; lines_typed: number; correct_chars: number; total_chars: number;
      updated_at: string; completed?: Record<string, boolean> | null; resume?: Record<string, number> | null
    }
    return {
      progress: progRow ? {
        xp: progRow.xp, streak: progRow.streak, linesTyped: progRow.lines_typed,
        correctChars: progRow.correct_chars, totalChars: progRow.total_chars,
        updatedAt: progRow.updated_at,
      } : null,
      completed: progRow?.completed ?? undefined,
      resume: progRow?.resume ?? undefined,
      savedWords: (saved.data ?? []).map(r => ({
        cloudId: r.id as string,
        en: r.word as string, ar: r.translation_ar as string,
        ipa: (r.ipa as string) ?? '', pos: (r.pos as string) ?? '',
        source: (r.source_line as string) ?? '',
        srs: {
          intervalDays: Number(r.interval_days), ease: Number(r.ease), reps: Number(r.reps),
          dueAt: new Date(r.due_at as string).getTime(),
        },
      })),
      goals: (goals.data ?? []).map(r => ({
        day: r.day as string, goalLines: Number(r.goal_lines), doneLines: Number(r.done_lines),
      })),
      profile: profile.data
        ? { displayName: (profile.data.display_name as string | null) ?? null, level: profile.data.level as string }
        : null,
    }
  } catch {
    return null
  }
}

/* ------------------------------------------------------------------- merge */

/**
 * Merges cloud state into the local store and persists the result to
 * localStorage (the store's persistence mechanism). Guest/local data is never
 * wiped: counters take the max, saved words and completions are unioned, and
 * the more advanced SRS state wins per word.
 */
export function mergeIntoLocal(cloud: CloudState): Progress {
  const local = loadProgress()
  const today = localDay()
  const merged: Progress = { ...local }

  if (cloud.progress) {
    merged.xp = Math.max(local.xp, cloud.progress.xp)
    merged.linesTyped = Math.max(local.linesTyped, cloud.progress.linesTyped)
    merged.correctChars = Math.max(local.correctChars, cloud.progress.correctChars)
    merged.totalChars = Math.max(local.totalChars, cloud.progress.totalChars)
  }

  // Streak: the cloud's most recent activity day comes from daily_goals
  // (fallback: user_progress.updated_at). If local activity is older, the
  // cloud streak/lastDay describe the learner's real chain.
  const sortedGoalDays = cloud.goals.map(g => g.day).sort()
  const cloudLastDay = sortedGoalDays.length
    ? sortedGoalDays[sortedGoalDays.length - 1]
    : (cloud.progress?.updatedAt ? cloud.progress.updatedAt.slice(0, 10) : '')
  if (cloud.progress && cloudLastDay && local.lastDay < cloudLastDay) {
    merged.streak = cloud.progress.streak
    merged.lastDay = cloudLastDay
  } else if (cloud.progress) {
    merged.streak = Math.max(local.streak, cloud.progress.streak)
  }

  // Daily goal: only compare against today's row; a stale local doneToday
  // (from a previous lastDay) counts as 0 for today.
  const localDoneToday = local.lastDay === today ? local.doneToday : 0
  const cloudToday = cloud.goals.find(g => g.day === today)
  if (cloudToday) {
    merged.doneToday = Math.max(localDoneToday, cloudToday.doneLines)
    if (cloudToday.goalLines > 0) merged.goal = cloudToday.goalLines
    if (merged.lastDay < today) merged.lastDay = today
  } else {
    merged.doneToday = localDoneToday
  }

  // Completed stories: union. Resume positions: per-story max line index.
  merged.completed = { ...(cloud.completed ?? {}), ...local.completed }
  const resume: Record<string, number> = { ...local.resume }
  for (const [storyId, line] of Object.entries(cloud.resume ?? {})) {
    resume[storyId] = Math.max(resume[storyId] ?? 0, line)
  }
  merged.resume = resume

  // Saved words: union keyed like the store (lowercase English). For a word
  // present on both sides keep the more advanced SRS state: later due date,
  // then more repetitions.
  const saved: Record<string, SavedWord> = { ...local.saved }
  for (const cw of cloud.savedWords) {
    const { cloudId: _cloudId, ...word } = cw
    const key = word.en.toLowerCase()
    const existing = saved[key]
    if (!existing
      || word.srs.dueAt > existing.srs.dueAt
      || (word.srs.dueAt === existing.srs.dueAt && word.srs.reps > existing.srs.reps)) {
      saved[key] = word
    }
  }
  merged.saved = saved

  // history, quizAwarded and the pendingReviews outbox have no cloud columns;
  // they stay exactly as local has them.
  try { localStorage.setItem(LS_KEY, JSON.stringify(merged)) } catch { /* storage full/blocked: merged state still returned */ }
  return merged
}

/* ------------------------------------------------------------- push (local) */

/**
 * Inserts queued vocabulary_reviews rows (the local pendingReviews outbox)
 * into the cloud and removes ONLY the successfully inserted entries from the
 * outbox. saved_word_id is resolved from the user's cloud saved_words when a
 * matching row exists, otherwise null (the schema allows it).
 */
export async function flushPendingReviews(userId: string): Promise<{ ok: boolean; flushed: number }> {
  if (!supabase) return { ok: false, flushed: 0 }
  const entries = loadProgress().pendingReviews
  if (!entries.length) return { ok: true, flushed: 0 }
  const idByWord = new Map<string, string>()
  const { data } = await supabase.from('saved_words').select('id, word').eq('user_id', userId)
  for (const r of data ?? []) idByWord.set((r.word as string).toLowerCase(), r.id as string)
  const flushed: PendingReview[] = []
  let failed = false
  for (const entry of entries) {
    const { error } = await supabase.from('vocabulary_reviews').insert({
      user_id: userId,
      saved_word_id: idByWord.get(entry.word.toLowerCase()) ?? null,
      grade: entry.grade,
      reviewed_at: new Date(entry.at).toISOString(),
    })
    if (error) failed = true
    else flushed.push(entry)
  }
  if (flushed.length) {
    const current = loadProgress()
    const remaining = current.pendingReviews.filter(r =>
      !flushed.some(f => f.word === r.word && f.grade === r.grade && f.at === r.at))
    try { localStorage.setItem(LS_KEY, JSON.stringify({ ...current, pendingReviews: remaining })) } catch { /* ignore */ }
  }
  return { ok: !failed, flushed: flushed.length }
}

/**
 * Uploads the current local state. Every call's error is checked and named in
 * the returned message — success is only claimed when everything succeeded.
 */
export async function pushCloudState(userId: string): Promise<SyncResult> {
  if (!supabase) return NOT_CONFIGURED
  const failures: string[] = []
  const p = loadProgress()
  const today = localDay()
  const doneToday = p.lastDay === today ? p.doneToday : 0

  const { error: progErr0 } = await supabase.from('user_progress').upsert({
    user_id: userId, xp: p.xp, streak: p.streak, lines_typed: p.linesTyped,
    correct_chars: p.correctChars, total_chars: p.totalChars, updated_at: new Date().toISOString(),
    completed: p.completed, resume: p.resume,
  })
  let progErr = progErr0
  if (progErr && /completed|resume|column/i.test(progErr.message ?? '')) {
    // Database has not run migration 003 yet: retry without the two optional
    // columns so core progress still syncs.
    const retry = await supabase.from('user_progress').upsert({
      user_id: userId, xp: p.xp, streak: p.streak, lines_typed: p.linesTyped,
      correct_chars: p.correctChars, total_chars: p.totalChars, updated_at: new Date().toISOString(),
    })
    progErr = retry.error
  }
  if (progErr) failures.push('بيانات التقدم')

  const { error: goalErr } = await supabase.from('daily_goals').upsert(
    { user_id: userId, day: today, goal_lines: p.goal, done_lines: doneToday },
    { onConflict: 'user_id,day' },
  )
  if (goalErr) failures.push('هدف اليوم')

  const words = Object.values(p.saved)
  if (words.length) {
    const { error: wordsErr } = await supabase.from('saved_words').upsert(words.map(s => ({
      user_id: userId, word: s.en, translation_ar: s.ar, ipa: s.ipa, pos: s.pos,
      source_line: s.source, interval_days: s.srs.intervalDays, ease: s.srs.ease,
      reps: s.srs.reps, due_at: new Date(s.srs.dueAt).toISOString(),
    })), { onConflict: 'user_id,word' })
    if (wordsErr) failures.push('الكلمات المحفوظة')
  }

  const flush = await flushPendingReviews(userId)
  if (!flush.ok) failures.push('سجل المراجعات')

  if (failures.length) {
    return {
      ok: false,
      message: `تمت مزامنة جزء من بياناتك، لكن تعذّر حفظ: ${failures.join('، ')}. بياناتك محفوظة على هذا الجهاز وستتم إعادة المحاولة لاحقًا.`,
    }
  }
  return { ok: true, message: 'تمت المزامنة: حُفظ تقدمك وكلماتك في حسابك.' }
}

/* ----------------------------------------------------------------- migrate */

/**
 * Full two-way sync for a signed-in user: pull cloud state, merge it into the
 * local store (never wiping guest progress), ensure the profile row, then push
 * the merged state back up. If the pull fails, NOTHING is pushed — that is
 * what prevents a fresh device from overwriting richer cloud data.
 * Safe to call repeatedly (Profile's manual sync button uses it too).
 */
export async function migrateGuestProgress(userId: string): Promise<SyncResult> {
  if (!supabase) return NOT_CONFIGURED
  const cloud = await pullCloudState(userId)
  if (!cloud) {
    return {
      ok: false,
      message: 'تعذّر جلب بياناتك المحفوظة في السحابة، لذا لم تتم أي مزامنة حتى لا يضيع تقدمك. تحقق من الاتصال وحاول مجددًا.',
    }
  }
  mergeIntoLocal(cloud)

  const failures: string[] = []
  // Ensure the profiles row exists and carry the display name from the auth
  // metadata when the user provided one (e.g. Google sign-in). The level
  // column is deliberately untouched: the local store has no level field, so
  // there is nothing to write back, and the DB default/existing value stands.
  let displayName: string | null = null
  try {
    const { data } = await supabase.auth.getUser()
    const meta = data.user?.user_metadata ?? {}
    displayName = (typeof meta.full_name === 'string' && meta.full_name)
      || (typeof meta.name === 'string' && meta.name) || null
  } catch { /* metadata is best-effort only */ }
  const profileRow: { id: string; display_name?: string } = { id: userId }
  if (displayName) profileRow.display_name = displayName
  const { error: profileErr } = await supabase.from('profiles').upsert(profileRow)
  if (profileErr) failures.push('الملف الشخصي')

  const push = await pushCloudState(userId)
  if (!push.ok) return push
  if (failures.length) {
    return { ok: false, message: `تمت مزامنة تقدمك وكلماتك، لكن تعذّر حفظ: ${failures.join('، ')}.` }
  }
  return { ok: true, message: 'تمت المزامنة: دُمج تقدم هذا الجهاز مع حسابك وحُفظ في السحابة.' }
}

/* ------------------------------------------------------------ attempt logging */

export interface TypingAttemptInput {
  storyId?: string | null
  lineEn: string
  correct: number
  total: number
  errors: number
  elapsedMs: number
}

/**
 * Inserts one row into typing_attempts (session_id null — the schema allows
 * it; the 001 schema has no story_id column on this table, so storyId is
 * accepted for API completeness but not persisted). Called from Typing.tsx
 * for every counted line completion when a user is signed in; fire-and-forget
 * there, so a network failure never blocks learning.
 */
export async function logTypingAttempt(userId: string, attempt: TypingAttemptInput): Promise<SyncResult> {
  if (!supabase) return NOT_CONFIGURED
  const { error } = await supabase.from('typing_attempts').insert({
    user_id: userId,
    session_id: null,
    line_en: attempt.lineEn,
    correct_chars: attempt.correct,
    total_chars: attempt.total,
    errors: attempt.errors,
    elapsed_ms: attempt.elapsedMs,
  })
  return error
    ? { ok: false, message: `تعذّر تسجيل المحاولة: ${error.message}` }
    : { ok: true, message: 'تم تسجيل المحاولة.' }
}

/**
 * Opens a learning_sessions row and returns its id (or null on failure), so a
 * future Typing.tsx wiring can attach attempts to a session.
 */
export async function startLearningSession(userId: string, storyId?: string | null): Promise<string | null> {
  if (!supabase) return null
  const { data, error } = await supabase.from('learning_sessions')
    .insert({ user_id: userId, story_id: storyId ?? null })
    .select('id').single()
  return error || !data ? null : (data.id as string)
}

/** Closes a learning_sessions row previously opened with startLearningSession. */
export async function endLearningSession(sessionId: string): Promise<void> {
  if (!supabase) return
  await supabase.from('learning_sessions')
    .update({ ended_at: new Date().toISOString() }).eq('id', sessionId)
}
