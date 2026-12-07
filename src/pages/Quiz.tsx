import { useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { STORIES } from '../data/content'
import { checkCloze, makeCloze } from '../lib/cloze'
import { speak, useProgress } from '../lib/store'
import { Button } from '../components/ui/button'
import { Card } from '../components/ui/card'
import { Input } from '../components/ui/input'
import { Progress } from '../components/ui/progress'

export default function Quiz() {
  const { id } = useParams()
  const story = STORIES.find(s => s.id === id) ?? STORIES[0]
  const { update } = useProgress()
  const items = useMemo(() =>
    story.lines.map(l => makeCloze(l.en, l.words.map(x => x.en))).filter((x): x is NonNullable<typeof x> => Boolean(x)),
    [story])
  const [answers, setAnswers] = useState<Record<number, string>>({})
  const [checked, setChecked] = useState(false)
  const score = items.filter((it, i) => checkCloze(answers[i] ?? '', it.answer)).length

  return (
    <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6">
      <h1 className="text-2xl font-bold text-zinc-900">اختبار الفراغات — {story.titleAr}</h1>
      <p className="mt-2 leading-8 text-zinc-500">أكمل كل جملة بالكلمة الناقصة من ذاكرتك. الاسترجاع من الذاكرة هو ما يحوّل المعرفة إلى مهارة.</p>
      <div className="mt-8 space-y-4">
        {items.map((it, i) => {
          const ok = checked && checkCloze(answers[i] ?? '', it.answer)
          const wrong = checked && !ok
          return (
            <Card key={i} className="p-5">
              <p className="en text-left text-base leading-8 text-zinc-800" dir="ltr">{it.text}</p>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <Input value={answers[i] ?? ''} onChange={e => setAnswers(a => ({ ...a, [i]: e.target.value }))} className="en max-w-[220px]" dir="ltr" placeholder="Missing word" aria-label={`الكلمة الناقصة في الجملة ${i + 1}`} disabled={checked} />
                <Button variant="ghost" onClick={() => speak(it.text.replace('_____', it.answer))}>استمع للجملة كاملة</Button>
                {checked && <span className={`text-sm font-medium ${ok ? 'text-green-700' : 'text-red-600'}`}>{ok ? 'صحيحة' : `الصحيحة: ${it.answer}`}</span>}
              </div>
            </Card>
          )
        })}
      </div>
      <div className="mt-8">
        {!checked
          ? <Button className="w-full py-3" onClick={() => { setChecked(true); update(p => ({ ...p, xp: p.xp + score * 5 })) }}>صحّح إجاباتي</Button>
          : <>
            <Progress value={(score / Math.max(1, items.length)) * 100} />
            <p className="mt-3 text-center font-medium text-zinc-900">نتيجتك: {score} من {items.length} — وحصلت على {score * 5} XP</p>
            <div className="mt-4 flex justify-center gap-3">
              <Button variant="outline" onClick={() => { setAnswers({}); setChecked(false) }}>حاول مجددًا</Button>
              <Link to="/stories"><Button>قصص أخرى</Button></Link>
            </div>
          </>}
      </div>
    </div>
  )
}
