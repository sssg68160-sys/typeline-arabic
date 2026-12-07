import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import type { Session, User } from '@supabase/supabase-js'
import { supabase, supabaseConfigured } from './supabase'
import { migrateGuestProgress } from './sync'

interface AuthCtx {
  user: User | null; session: Session | null; loading: boolean; configured: boolean;
  signIn: (e: string, p: string) => Promise<string | null>
  signUp: (e: string, p: string) => Promise<string | null>
  signInGoogle: () => Promise<string | null>
  signOut: () => Promise<void>
  resetPassword: (e: string) => Promise<string | null>
  syncMessage: string
}
const Ctx = createContext<AuthCtx | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null)
  const [loading, setLoading] = useState(true)
  const [syncMessage, setSyncMessage] = useState('')

  useEffect(() => {
    if (!supabase) { setLoading(false); return }
    supabase.auth.getSession().then(({ data }) => { setSession(data.session); setLoading(false) })
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => setSession(s))
    return () => sub.subscription.unsubscribe()
  }, [])

  useEffect(() => {
    if (session?.user) {
      migrateGuestProgress(session.user.id).then(r => { if (r.ok) setSyncMessage(r.message) })
    }
  }, [session?.user?.id]) // eslint-disable-line react-hooks/exhaustive-deps

  const err = (e: { message: string } | null) => e?.message ?? null
  const value: AuthCtx = {
    user: session?.user ?? null, session, loading, configured: supabaseConfigured, syncMessage,
    signIn: async (e, p) => supabase ? err((await supabase.auth.signInWithPassword({ email: e, password: p })).error) : 'Supabase is not configured.',
    signUp: async (e, p) => supabase ? err((await supabase.auth.signUp({ email: e, password: p })).error) : 'Supabase is not configured.',
    signInGoogle: async () => supabase ? err((await supabase.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: window.location.origin } })).error) : 'Supabase is not configured.',
    signOut: async () => { await supabase?.auth.signOut() },
    resetPassword: async e => supabase ? err((await supabase.auth.resetPasswordForEmail(e, { redirectTo: `${window.location.origin}/login` })).error) : 'Supabase is not configured.',
  }
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}
export function useAuth() {
  const c = useContext(Ctx)
  if (!c) throw new Error('useAuth must be used inside AuthProvider')
  return c
}
