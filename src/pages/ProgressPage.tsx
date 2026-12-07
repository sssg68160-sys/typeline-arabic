import { STORIES } from '../data/content'
import { accuracy, wpm } from '../lib/calc'
import { useProgress } from '../lib/store'
import { Card } from '../components/ui/card'
import { Progress } from '../components/ui/progress'

export default function ProgressPage() {
  const { progress } = useProgress()
  const doneCount = STORIES.filter(s => progress.completed[s.id]).length
  const maxXp = Math.max(10, ...progress.history.map(h => h.xp))
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
      <h1 className="text-3xl font-bold text-zinc-900">تقدمي</h1>
      <div className="mt-8 grid grid-cols-2 gap-4">
        <Card className="p-5"><div className="en text-3xl font-bold" dir="ltr">{wpm(progress.correctChars, progress.elapsedMs)}</div><p className="mt-1 text-sm text-zinc-500">كلمة / دقيقة (متوسط كلي)</p></Card>
        <Card className="p-5"><div className="en text-3xl font-bold" dir="ltr">{accuracy(progress.correctChars, progress.totalChars)}%</div><p className="mt-1 text-sm text-zinc-500">الدقة الكلية</p></Card>
        <Card className="p-5"><div className="en text-3xl font-bold" dir="ltr">{Object.keys(progress.saved).length}</div><p className="mt-1 text-sm text-zinc-500">كلمات محفوظة</p></Card>
        <Card className="p-5"><div className="en text-3xl font-bold" dir="ltr">{progress.streak}</div><p className="mt-1 text-sm text-zinc-500">أيام متتالية</p></Card>
      </div>

      <Card className="mt-6 p-6">
        <h2 className="font-semibold text-zinc-900">نشاط الأيام الأخيرة (XP)</h2>
        {progress.history.length === 0
          ? <p className="mt-3 text-sm text-zinc-400">لا نشاط بعد — اكتب أول سطر وسيظهر رسمك هنا.</p>
          : <svg viewBox="0 0 320 120" className="mt-4 w-full" role="img" aria-label="رسم بياني لنشاط XP اليومي">
              {progress.history.slice(-10).map((h, i, arr) => {
                const bh = Math.max(4, (h.xp / maxXp) * 90)
                const bw = 320 / Math.max(1, arr.length)
                return <g key={h.day}><rect x={i * bw + 6} y={110 - bh} width={bw - 12} height={bh} rx="4" fill="#09090b" /><text x={i * bw + bw / 2} y={118} textAnchor="middle" fontSize="7" fill="#a1a1aa">{h.day.slice(5)}</text></g>
              })}
            </svg>}
      </Card>

      <Card className="mt-6 p-6">
        <h2 className="font-semibold text-zinc-900">إكمال المكتبة: {doneCount} من {STORIES.length}</h2>
        <Progress value={(doneCount / STORIES.length) * 100} className="mt-4" />
        <ul className="mt-4 space-y-2">
          {STORIES.map(s => <li key={s.id} className="flex items-center justify-between text-sm"><span>{s.titleAr} <span className="en text-zinc-400" dir="ltr">({s.titleEn})</span></span><span className={progress.completed[s.id] ? 'font-medium text-green-700' : 'text-zinc-400'}>{progress.completed[s.id] ? 'مكتملة' : 'لم تكتمل'}</span></li>)}
        </ul>
      </Card>
    </div>
  )
}
