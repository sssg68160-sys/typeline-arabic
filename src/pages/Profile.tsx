import { useAuth } from '../lib/auth'
import { useProgress } from '../lib/store'
import { migrateGuestProgress } from '../lib/sync'
import { Card } from '../components/ui/card'
import { Button } from '../components/ui/button'
import { useState } from 'react'

export default function Profile() {
  const { user, signOut, configured, syncMessage } = useAuth()
  const { progress } = useProgress()
  const [msg, setMsg] = useState('')
  return (
    <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6">
      <h1 className="text-3xl font-bold text-zinc-900">حسابي</h1>
      <Card className="mt-8 p-6 space-y-4">
        <div><div className="text-sm text-zinc-400">البريد الإلكتروني</div><div className="en mt-1 font-medium" dir="ltr">{user?.email ?? '—'}</div></div>
        <div><div className="text-sm text-zinc-400">وضع الحساب</div><div className="mt-1 font-medium">{configured ? 'متصل بـ Supabase' : 'غير مهيأ على هذا النشر'}</div></div>
        <div><div className="text-sm text-zinc-400">تقدم هذا الجهاز</div><div className="mt-1 font-medium">{progress.xp} XP · {Object.keys(progress.saved).length} كلمة محفوظة · سلسلة {progress.streak} يوم</div></div>
        {(syncMessage || msg) && <p className="text-sm text-green-700">{msg || syncMessage}</p>}
        <div className="flex flex-wrap gap-3 pt-2">
          <Button variant="secondary" disabled={!user} onClick={async () => { if (user) { const r = await migrateGuestProgress(user.id); setMsg(r.message) } }}>مزامنة تقدم الزائر الآن</Button>
          <Button variant="outline" onClick={signOut}>تسجيل الخروج</Button>
        </div>
      </Card>
    </div>
  )
}
