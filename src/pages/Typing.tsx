import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { STORIES, type WordEntry } from '../data/content'
import { speak, useProgress } from '../lib/store'
import { wpm as calcWpm, accuracy } from '../lib/calc'
import { newSrs } from '../lib/srs'
import { Button } from '../components/ui/button'
import { Badge } from '../components/ui/badge'
import { Progress } from '../components/ui/progress'
import { Accordion } from '../components/ui/accordion'

export default function Typing() {
  const { id } = useParams()
  const story = STORIES.find(s => s.id === id) ?? STORIES[0]
  const { progress, recordLine, update } = useProgress()
  const [idx, setIdx] = useState(() => Math.min(progress.resume[story.id] ?? 0, story.lines.length - 1))
  const [typed, setTyped] = useState('')
  const [dictation, setDictation] = useState(false)
  const [rate, setRate] = useState(1)
  const [selected, setSelected] = useState<WordEntry | null>(null)
  const [finished, setFinished] = useState(false)
  const [session, setSession] = useState({ correct: 0, total: 0, ms: 0, errors: 0 })
  const startRef = useRef<number>(Date.now())
  const inputRef = useRef<HTMLInputElement>(null)
  const line = story.lines[idx]
  const target = line.en

  useEffect(() => { inputRef.current?.focus(); startRef.current = Date.now() }, [idx])
  useEffect(() => { update(p => ({ ...p, resume: { ...p.resume, [story.id]: idx } })) }, [idx]) // eslint-disable-line

  const live = useMemo(() => {
    let correct = 0
    for (let i = 0; i < typed.length; i++) if (typed[i] === target[i]) correct++
    return { correct, errors: typed.length - correct }
  }, [typed, target])

  const advance = () => {
    if (typed.length < target.length) return
    const ms = Date.now() - startRef.current
    recordLine(live.correct, target.length, ms)
    setSession(s => ({ correct: s.correct + live.correct, total: s.total + target.length, ms: s.ms + ms, errors: s.errors + live.errors }))
    setTyped(''); setSelected(null)
    if (idx + 1 >= story.lines.length) {
      update(p => ({ ...p, xp: p.xp + 25, completed: { ...p.completed, [story.id]: true }, resume: { ...p.resume, [story.id]: 0 } }))
      setFinished(true)
    } else setIdx(idx + 1)
  }

  const saveWord = (wd: WordEntry) => update(p => ({
    ...p, saved: { ...p.saved, [wd.en.toLowerCase()]: { ...wd, source: target, srs: p.saved[wd.en.toLowerCase()]?.srs ?? newSrs() } },
  }))
  const saved = (en: string) => Boolean(progress.saved[en.toLowerCase()])

  if (finished) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center sm:px-6">
        <Badge>اكتملت الجلسة</Badge>
        <h1 className="mt-4 text-3xl font-bold text-zinc-900">{story.titleAr} — أحسنت</h1>
        <div className="mt-8 grid grid-cols-3 gap-4 text-center">
          <div className="rounded-xl border border-zinc-200 p-4"><div className="en text-2xl font-bold" dir="ltr">{calcWpm(session.correct, session.ms)}</div><div className="mt-1 text-sm text-zinc-500">كلمة / دقيقة</div></div>
          <div className="rounded-xl border border-zinc-200 p-4"><div className="en text-2xl font-bold" dir="ltr">{accuracy(session.correct, session.total)}%</div><div className="mt-1 text-sm text-zinc-500">الدقة</div></div>
          <div className="rounded-xl border border-zinc-200 p-4"><div className="en text-2xl font-bold" dir="ltr">{session.errors}</div><div className="mt-1 text-sm text-zinc-500">أخطاء</div></div>
        </div>
        <p className="mt-4 text-sm text-zinc-500">+25 XP لإكمال القصة. الخطوة التالية الأقوى للذاكرة: اختبار ملء الفراغات الآن وأنت تتذكر.</p>
        <div className="mt-8 flex justify-center gap-3">
          <Link to={`/quiz/${story.id}`}><Button>اختبار الفراغات</Button></Link>
          <Link to="/stories"><Button variant="outline">عودة للمكتبة</Button></Link>
        </div>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="font-semibold text-zinc-900">{story.titleAr}</h1>
          <p className="en text-left text-sm text-zinc-400" dir="ltr">{story.titleEn} · {story.level}</p>
        </div>
        <Badge>السطر {idx + 1} من {story.lines.length}</Badge>
      </div>
      <Progress value={((idx) / story.lines.length) * 100} className="mt-4" />

      <div className="mt-6 flex flex-wrap items-center gap-2">
        <Button variant="outline" onClick={() => speak(target, rate)}>استمع للسطر</Button>
        <Button variant="secondary" onClick={() => setRate(rate === 1 ? 0.75 : 1)}>السرعة: <span dir="ltr">{rate}×</span></Button>
        <Button variant={dictation ? 'default' : 'ghost'} onClick={() => setDictation(!dictation)} aria-pressed={dictation}>إملاء سمعي {dictation ? '(مفعّل)' : ''}</Button>
        <Button variant="ghost" onClick={() => speak(target, 0.75)}>محاكاة: استمع وردّد بصوتك</Button>
      </div>

      <p className="mt-10 text-lg leading-9 text-zinc-600">{line.ar}</p>

      <div className="mt-4 cursor-text rounded-xl border border-zinc-200 bg-white p-5" onClick={() => inputRef.current?.focus()}>
        <p className="en text-xl leading-10 tracking-wide sm:text-2xl" dir="ltr" aria-label={dictation ? 'النص مخفي في وضع الإملاء' : target}>
          {dictation && typed.length === 0
            ? <span className="text-zinc-300">Listen, then type what you hear…</span>
            : target.split('').map((ch, i) => (
              <span key={i} className={`char ${i < typed.length ? (typed[i] === ch ? 'char-correct pop' : 'char-wrong') : 'text-zinc-300'}`}>{ch}</span>
            ))}
          <span className="caret-blink text-zinc-900">|</span>
        </p>
        <input ref={inputRef} value={typed} onChange={e => setTyped(e.target.value.slice(0, target.length))}
          onKeyDown={e => { if (e.key === 'Enter') advance() }}
          className="en mt-3 w-full border-t border-zinc-100 pt-3 text-base text-zinc-900 outline-none placeholder:text-zinc-300" dir="ltr"
          placeholder="Type here, then press Enter" aria-label="اكتب الجملة الإنجليزية هنا" autoComplete="off" autoCapitalize="off" spellCheck={false} />
      </div>

      <div className="mt-3 flex items-center justify-between text-sm text-zinc-500">
        <span>الأخطاء في هذا السطر: <span dir="ltr">{live.errors}</span></span>
        <Button onClick={advance} disabled={typed.length < target.length}>السطر التالي ←</Button>
      </div>

      <div className="mt-8">
        <p className="text-sm font-medium text-zinc-700">اضغط أي كلمة لمعناها — واحفظ ما يصعب عليك:</p>
        <div className="mt-3 flex flex-wrap gap-2" dir="ltr">
          {line.words.map(wd => (
            <button key={wd.en} onClick={() => setSelected(wd)} className="rounded-full border border-zinc-200 bg-white px-3 py-1.5 text-sm text-zinc-800 transition hover:border-zinc-400">
              <span className="en font-medium">{wd.en}</span> <span className="text-xs text-zinc-400">{wd.pos}</span>{saved(wd.en) ? ' ✓' : ''}
            </button>
          ))}
        </div>
        {selected && (
          <div className="mt-4 rounded-xl border border-zinc-200 bg-zinc-50 p-4">
            <div className="flex flex-wrap items-baseline gap-3">
              <span className="en text-lg font-semibold" dir="ltr">{selected.en}</span>
              <span className="en text-sm text-zinc-500" dir="ltr">{selected.ipa}</span>
              <span className="text-sm text-zinc-400">{selected.pos}</span>
              <span className="text-base font-medium text-zinc-900">{selected.ar}</span>
            </div>
            <div className="mt-3 flex gap-2">
              <Button variant="secondary" onClick={() => speak(selected.en, 0.9)}>نطق الكلمة</Button>
              <Button onClick={() => saveWord(selected)} disabled={saved(selected.en)}>{saved(selected.en) ? 'محفوظة في كلماتي' : 'احفظ الكلمة'}</Button>
            </div>
          </div>
        )}
      </div>

      <div className="mt-6">
        <Accordion title="لاحظ — نقطة لغوية في هذا السطر"><p className="text-sm leading-7 text-zinc-600">{line.note}</p></Accordion>
        <Accordion title="القاعدة وراء السطر">
          <p className="text-sm leading-7 text-zinc-600">كل كلمة أعلاه موسومة بنوعها (اسم، فعل، صفة…). لاحظ ترتيب الكلمات الإنجليزي: فاعل ثم فعل ثم مفعول — وقارنه بترتيب الترجمة العربية قبل أن تنتقل للسطر التالي.</p>
        </Accordion>
      </div>
    </div>
  )
}
