import { useAuth } from '../lib/auth'
import { useProgress } from '../lib/store'
import { migrateGuestProgress } from '../lib/sync'
import { accuracy } from '../lib/calc'
import { Button } from '../components/ui/button'
import { useState } from 'react'
import { SectionHead } from '../components/editorial'

export default function Profile() {
  const { user, signOut, configured, syncMessage } = useAuth()
  const { progress } = useProgress()
  const [msg, setMsg] = useState('')
  const rows = [
    { label: 'البريد الإلكتروني', value: <span className="en" dir="ltr">{user?.email ?? '—'}</span> },
    { label: 'وضع الحساب', value: configured ? 'متصل بـ Supabase' : 'غير مهيأ على هذا النشر' },
    { label: 'سطور كتبتها على هذا الجهاز', value: progress.linesTyped },
    { label: 'دقتك الكلية', value: `${accuracy(progress.correctChars, progress.totalChars)}%` },
    { label: 'كلمات محفوظة', value: Object.keys(progress.saved).length },
    { label: 'أيام متتالية', value: progress.streak },
    { label: 'نقاط الخبرة (XP)', value: progress.xp },
  ]
  return (
    <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6">
      <SectionHead eyebrow="Account" title="حسابي" lead="بيانات حسابك وتقدم المحفوظ على هذا الجهاز، ومزامنته إلى حسابك عند تسجيل الدخول." />
      <div className="mt-8 border-t border-zinc-200">
        {rows.map(r => (
          <div key={r.label} className="flex items-baseline justify-between gap-6 border-b border-zinc-200 py-4">
            <span className="text-sm font-medium text-zinc-500">{r.label}</span>
            <span className="text-start font-semibold text-zinc-900">{r.value}</span>
          </div>
        ))}
      </div>
      {(syncMessage || msg) && <p className="mt-5 rounded-xl border border-green-200 bg-green-50 p-4 text-sm leading-7 text-green-800" role="status">{msg || syncMessage}</p>}
      <div className="mt-6 flex flex-wrap gap-3">
        <Button variant="secondary" disabled={!user} onClick={async () => { if (user) { const r = await migrateGuestProgress(user.id); setMsg(r.message) } }}>مزامنة تقدم الزائر الآن</Button>
        <Button variant="outline" onClick={signOut}>تسجيل الخروج</Button>
      </div>
    </div>
  )
}
