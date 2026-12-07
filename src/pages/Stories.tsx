import { useState } from 'react'
import { Link } from 'react-router-dom'
import { STORIES } from '../data/content'
import { useProgress } from '../lib/store'
import { Card } from '../components/ui/card'
import { Badge } from '../components/ui/badge'
import { Progress } from '../components/ui/progress'
import { Tabs } from '../components/ui/tabs'
import { Reveal, Tilt } from '../components/shared'

type Filter = 'all' | 'A1' | 'A2' | 'B1'
export default function Stories() {
  const [filter, setFilter] = useState<Filter>('all')
  const { progress } = useProgress()
  const list = STORIES.filter(s => filter === 'all' || s.level === filter)
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <h1 className="text-3xl font-bold text-zinc-900">المكتبة</h1>
      <p className="mt-2 leading-8 text-zinc-500">قصص أصلية وحوارات من مواقف الحياة — كلها مكتوبة لهذا الموقع ومدرّجة حسب مستواها.</p>
      <div className="mt-6">
        <Tabs value={filter} onChange={setFilter} options={[
          { value: 'all', label: 'الكل' }, { value: 'A1', label: 'A1 مبتدئ' },
          { value: 'A2', label: 'A2 أساسي' }, { value: 'B1', label: 'B1 متوسط' },
        ]} />
      </div>
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((s, i) => {
          const done = progress.completed[s.id]
          const at = progress.resume[s.id] ?? 0
          const pct = done ? 100 : Math.round((at / s.lines.length) * 100)
          return (
            <Reveal key={s.id} delay={i * 50}>
              <Tilt><Card className="flex h-full flex-col p-6">
                <div className="flex items-center gap-2">
                  <Badge>{s.level}</Badge>
                  <Badge className="bg-white ring-1 ring-inset ring-zinc-200">{s.kind === 'story' ? 'قصة' : `حوار · ${s.situation ?? ''}`}</Badge>
                  {done && <Badge className="bg-green-50 text-green-700">مكتملة</Badge>}
                </div>
                <h2 className="en mt-4 text-left text-lg font-semibold text-zinc-900" dir="ltr">{s.titleEn}</h2>
                <p className="mt-1 font-medium text-zinc-600">{s.titleAr}</p>
                <p className="mt-2 text-sm text-zinc-400">{s.lines.length} سطرًا · نحو {s.minutes} دقائق</p>
                <div className="mt-4 flex-1" />
                {pct > 0 && <Progress value={pct} className="mb-4" />}
                <Link to={`/practice/${s.id}`} className="rounded-lg bg-zinc-900 px-4 py-2 text-center text-sm font-medium text-white hover:bg-zinc-800">
                  {done ? 'إعادة التدريب' : at > 0 ? `متابعة من السطر ${at + 1}` : 'ابدأ'}
                </Link>
              </Card></Tilt>
            </Reveal>
          )
        })}
      </div>
      {list.length === 0 && <p className="py-16 text-center text-zinc-400">لا توجد عناصر في هذا المستوى بعد.</p>}
    </div>
  )
}
