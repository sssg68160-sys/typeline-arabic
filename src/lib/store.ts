import { useEffect, useState } from 'react'
import type { Grade, SrsState } from './srs'

// Storage key kept from the first release so existing learners keep their saved progress.
export const LS_KEY = 'typeline_ar_v1'
export interface SavedWord { en: string; ar: string; ipa: string; pos: string; source: string; srs: SrsState }
export interface PendingReview { word: string; grade: Grade; at: number }
export interface Progress {
  xp: number; streak: number; lastDay: string; goal: number; doneToday: number;
  linesTyped: number; correctChars: number; totalChars: number; elapsedMs: number;
  completed: Record<string, boolean>; resume: Record<string, number>;
  saved: Record<string, SavedWord>; history: { day: string; xp: number }[];
  pendingReviews: PendingReview[]; quizAwarded: Record<string, string>
}
/** Local calendar day (YYYY-MM-DD) — streaks and daily goals follow the learner's own timezone. */
export function localDay(d: Date = new Date()): string {
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${d.getFullYear()}-${m}-${day}`
}
export function localYesterday(): string {
  const d = new Date()
  d.setDate(d.getDate() - 1)
  return localDay(d)
}
export const defaultProgress = (): Progress => ({
  xp: 0, streak: 0, lastDay: '', goal: 10, doneToday: 0, linesTyped: 0,
  correctChars: 0, totalChars: 0, elapsedMs: 0, completed: {}, resume: {}, saved: {}, history: [],
  pendingReviews: [], quizAwarded: {},
})
export function loadProgress(): Progress {
  try {
    const raw = localStorage.getItem(LS_KEY)
    if (!raw) return defaultProgress()
    return { ...defaultProgress(), ...(JSON.parse(raw) as Progress) }
  } catch { return defaultProgress() }
}
export function useProgress() {
  const [progress, setProgress] = useState<Progress>(loadProgress)
  useEffect(() => { localStorage.setItem(LS_KEY, JSON.stringify(progress)) }, [progress])
  const update = (fn: (p: Progress) => Progress) => setProgress(p => fn({ ...p }))
  /**
   * Record one attempted line.
   * XP is proportional to accuracy: round(10 * correct/total) unless an explicit
   * xp override is passed. Only `counted` lines (genuinely completed) advance
   * linesTyped, the daily goal counter and the streak; uncounted attempts
   * (revealed/skipped/failed) still contribute raw character statistics.
   */
  const recordLine = (correct: number, total: number, ms: number, opts?: { counted?: boolean; xp?: number }) => update(p => {
    const counted = opts?.counted ?? true
    const xpAward = opts?.xp ?? (total > 0 ? Math.round(10 * (correct / total)) : 0)
    const today = localDay()
    const isNewDay = p.lastDay !== today
    const yesterday = localYesterday()
    const dayXp = (p.history.find(h => h.day === today)?.xp ?? 0) + xpAward
    const history = [...p.history.filter(h => h.day !== today), { day: today, xp: dayXp }]
    if (!counted) {
      return {
        ...p, xp: p.xp + xpAward,
        correctChars: p.correctChars + correct, totalChars: p.totalChars + total, elapsedMs: p.elapsedMs + ms,
        history,
      }
    }
    return {
      ...p, lastDay: today, doneToday: isNewDay ? 1 : p.doneToday + 1,
      streak: isNewDay ? (p.lastDay === yesterday ? p.streak + 1 : 1) : p.streak,
      xp: p.xp + xpAward, linesTyped: p.linesTyped + 1,
      correctChars: p.correctChars + correct, totalChars: p.totalChars + total, elapsedMs: p.elapsedMs + ms,
      history,
    }
  })
  return { progress, setProgress, update, recordLine }
}
export function speak(text: string, rate = 1) {
  if (!('speechSynthesis' in window)) return
  window.speechSynthesis.cancel()
  const u = new SpeechSynthesisUtterance(text)
  u.lang = 'en-US'; u.rate = rate
  window.speechSynthesis.speak(u)
}
