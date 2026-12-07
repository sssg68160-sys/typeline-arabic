import { useEffect, useState } from 'react'
import type { SrsState } from './srs'

export const LS_KEY = 'typeline_ar_v1'
export interface SavedWord { en: string; ar: string; ipa: string; pos: string; source: string; srs: SrsState }
export interface Progress {
  xp: number; streak: number; lastDay: string; goal: number; doneToday: number;
  linesTyped: number; correctChars: number; totalChars: number; elapsedMs: number;
  completed: Record<string, boolean>; resume: Record<string, number>;
  saved: Record<string, SavedWord>; history: { day: string; xp: number }[]
}
export const defaultProgress = (): Progress => ({
  xp: 0, streak: 0, lastDay: '', goal: 10, doneToday: 0, linesTyped: 0,
  correctChars: 0, totalChars: 0, elapsedMs: 0, completed: {}, resume: {}, saved: {}, history: [],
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
  const recordLine = (correct: number, total: number, ms: number) => update(p => {
    const today = new Date().toISOString().slice(0, 10)
    const isNewDay = p.lastDay !== today
    const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10)
    return {
      ...p, lastDay: today, doneToday: isNewDay ? 1 : p.doneToday + 1,
      streak: isNewDay ? (p.lastDay === yesterday ? p.streak + 1 : 1) : p.streak,
      xp: p.xp + 10, linesTyped: p.linesTyped + 1,
      correctChars: p.correctChars + correct, totalChars: p.totalChars + total, elapsedMs: p.elapsedMs + ms,
      history: [...p.history.filter(h => h.day !== today), { day: today, xp: (p.history.find(h => h.day === today)?.xp ?? 0) + 10 }],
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
