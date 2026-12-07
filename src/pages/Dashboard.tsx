import { Link } from 'react-router-dom'
import { STORIES } from '../data/content'
import { useProgress } from '../lib/store'
import { accuracy, wpm } from '../lib/calc'
import { Card } from '../components/ui/card'
import { Progress } from '../components/ui/progress'
import { Button } from '../components/ui/button'
import { Reveal } from '../components/shared'

export default function Dashboard() {
  const { progress, update } = useProgress()
  const due = Object.values(progress.saved).filter(s => s.srs.dueAt <= Date.now()).length
  const next = STORIES.find(s => !progress.completed[s.id]) ?? STORIES[0]
  const stats = [
    { label: 'نقاط XP', value: progress.xp }, { label: 'أيام متتالية', value: progress.streak },
    { label: 'سطور كتبتها', value: progress.linesTyped }, { label: 'كلمات محفوظة', value: Object.keys(progress.saved).length },
    { label: 'سرعتك (كلمة/دقيقة)', value: wpm(progress.correctChars, progress.elapsedMs) },
    { label: 'دقتك', value: `${accuracy(progress.correctChars, progress.totalChars)}%` },
  ]
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <Reveal>
        <h1 className="text-3xl font-bold text-zinc-900">لوحة تعلّمي</h1>
        <p className="mt-2 text-zinc-500">هدف اليوم: {progress.doneToday} من {progress.goal} سطرًا</p>
        <Progress value={(progress.doneToday / progress.goal) * 100} className="mt-4 max-w-md" />
        <div className="mt-4 flex gap-2" role="group" aria-label="تغيير الهدف اليومي">
          {[10, 20, 40].map(g => <Button key={g} variant={progress.goal === g ? 'default' : 'outline'} onClick={() => update(p => ({ ...p, goal: g }))}>{g} سطرًا</Button>)}
        </div>
      </Reveal>
      <div className="mt-10 grid grid-cols-2 gap-4 lg:grid-cols-3">
        {stats.map((s, i) => <Reveal key={s.label} delay={i * 50}><Card className="p-5"><div className="en text-3xl font-bold text-zinc-900" dir="ltr">{s.value}</div><div className="mt-1 text-sm text-zinc-500">{s.label}</div></Card></Reveal>)}
      </div>
      <Reveal>
        <Card className="mt-10 p-6">
          <h2 className="font-semibold text-zinc-900">نشاطك المقترح التالي</h2>
          {due > 0
            ? <p className="mt-2 leading-8 text-zinc-500">لديك {due} كلمة مستحقة للمراجعة الآن — المراجعة في وقتها تثبّت الكلمة أكثر من أي نشاط آخر.</p>
            : <p className="mt-2 leading-8 text-zinc-500">تابع قصتك التالية: <span className="en" dir="ltr">{next.titleEn}</span> ({next.titleAr}) — مستوى {next.level}.</p>}
          <div className="mt-4 flex gap-3">
            {due > 0 && <Link to="/review"><Button>راجع الآن</Button></Link>}
            <Link to={`/practice/${next.id}`}><Button variant={due > 0 ? 'outline' : 'default'}>افتح القصة</Button></Link>
          </div>
        </Card>
      </Reveal>
    </div>
  )
}
