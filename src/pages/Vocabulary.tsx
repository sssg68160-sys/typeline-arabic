import { useState } from 'react'
import { ALL_WORDS } from '../data/content'
import { speak, useProgress } from '../lib/store'
import { newSrs } from '../lib/srs'
import { Card } from '../components/ui/card'
import { Input } from '../components/ui/input'
import { Button } from '../components/ui/button'
import { Badge } from '../components/ui/badge'

export default function Vocabulary() {
  const { progress, update } = useProgress()
  const [q, setQ] = useState('')
  const [onlySaved, setOnlySaved] = useState(false)
  const list = ALL_WORDS.filter(wd =>
    (!onlySaved || progress.saved[wd.en.toLowerCase()]) &&
    (wd.en.toLowerCase().includes(q.toLowerCase()) || wd.ar.includes(q)))
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <h1 className="text-3xl font-bold text-zinc-900">كلماتي</h1>
      <p className="mt-2 leading-8 text-zinc-500">كل كلمات القصص والحوارات مع معناها ونطقها — احفظ ما تحتاجه ليدخل جدول مراجعتك المتباعدة.</p>
      <div className="mt-6 flex flex-wrap items-center gap-3">
        <Input value={q} onChange={e => setQ(e.target.value)} placeholder="ابحث بكلمة إنجليزية أو معنى عربي…" className="max-w-sm" aria-label="بحث في الكلمات" />
        <Button variant={onlySaved ? 'default' : 'outline'} onClick={() => setOnlySaved(!onlySaved)}>المحفوظة فقط ({Object.keys(progress.saved).length})</Button>
      </div>
      <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {list.map(wd => {
          const isSaved = Boolean(progress.saved[wd.en.toLowerCase()])
          return (
            <Card key={wd.en} className="p-5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="en text-lg font-semibold text-zinc-900" dir="ltr">{wd.en}</span>
                  <span className="en ms-2 text-sm text-zinc-400" dir="ltr">{wd.ipa}</span>
                </div>
                <Badge>{wd.pos}</Badge>
              </div>
              <p className="mt-2 font-medium text-zinc-700">{wd.ar}</p>
              {isSaved && progress.saved[wd.en.toLowerCase()].source && (
                <p className="en mt-2 text-left text-sm text-zinc-400" dir="ltr">“{progress.saved[wd.en.toLowerCase()].source}”</p>
              )}
              <div className="mt-4 flex gap-2">
                <Button variant="secondary" onClick={() => speak(wd.en, 0.9)}>استمع</Button>
                {isSaved
                  ? <Button variant="outline" onClick={() => update(p => { const saved = { ...p.saved }; delete saved[wd.en.toLowerCase()]; return { ...p, saved } })}>إزالة</Button>
                  : <Button onClick={() => update(p => ({ ...p, saved: { ...p.saved, [wd.en.toLowerCase()]: { ...wd, source: '', srs: newSrs() } } }))}>احفظ</Button>}
              </div>
            </Card>
          )
        })}
      </div>
      {list.length === 0 && <p className="py-16 text-center text-zinc-400">لا نتائج — جرّب كلمة أخرى أو ألغِ تصفية المحفوظة.</p>}
    </div>
  )
}
