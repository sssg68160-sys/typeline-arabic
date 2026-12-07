import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { schedule, type Grade } from '../lib/srs'
import { speak, useProgress, type SavedWord } from '../lib/store'
import { Button } from '../components/ui/button'
import { Card } from '../components/ui/card'
import { Input } from '../components/ui/input'
import { Tabs } from '../components/ui/tabs'

type Mode = 'flash' | 'type'
export default function Review() {
  const { progress, update } = useProgress()
  const [mode, setMode] = useState<Mode>('flash')
  const [flipped, setFlipped] = useState(false)
  const [answer, setAnswer] = useState('')
  const [feedback, setFeedback] = useState('')
  const due: SavedWord[] = useMemo(() =>
    Object.values(progress.saved).filter(s => s.srs.dueAt <= Date.now()).sort((a, b) => a.srs.dueAt - b.srs.dueAt),
    [progress.saved])
  const current = due[0]

  const grade = (g: Grade) => {
    if (!current) return
    update(p => ({ ...p, xp: p.xp + (g === 'again' ? 2 : 5), saved: { ...p.saved, [current.en.toLowerCase()]: { ...current, srs: schedule(current.srs, g) } } }))
    setFlipped(false); setAnswer(''); setFeedback('')
  }
  const checkType = () => {
    if (!current) return
    const ok = answer.trim().toLowerCase() === current.en.toLowerCase()
    setFeedback(ok ? 'صحيح! اختر «جيد» للمتابعة.' : `ليس تمامًا — الكلمة هي ${current.en}. اختر «مجددًا» لتعود قريبًا.`)
    if (ok) speak(current.en)
  }

  if (!Object.keys(progress.saved).length) return (
    <div className="mx-auto max-w-xl px-4 py-20 text-center">
      <h1 className="text-2xl font-bold text-zinc-900">لا كلمات محفوظة بعد</h1>
      <p className="mt-3 leading-8 text-zinc-500">افتح قصة، اضغط أي كلمة، واحفظها — ستظهر هنا في جدول مراجعتك المتباعدة.</p>
      <Link to="/stories"><Button className="mt-6">تصفح القصص</Button></Link>
    </div>
  )
  if (!current) return (
    <div className="mx-auto max-w-xl px-4 py-20 text-center">
      <h1 className="text-2xl font-bold text-zinc-900">لا شيء مستحق الآن</h1>
      <p className="mt-3 leading-8 text-zinc-500">راجعت كل كلماتك في وقتها. ستظهر كلمات جديدة هنا عندما يحين موعدها حسب منحنى النسيان.</p>
      <Link to="/vocabulary"><Button className="mt-6" variant="outline">كل كلماتي</Button></Link>
    </div>
  )
  return (
    <div className="mx-auto max-w-xl px-4 py-12 sm:px-6">
      <h1 className="text-2xl font-bold text-zinc-900">مراجعة متباعدة</h1>
      <p className="mt-2 text-zinc-500">{due.length} كلمة مستحقة الآن</p>
      <div className="mt-5"><Tabs value={mode} onChange={setMode} options={[{ value: 'flash', label: 'بطاقات' }, { value: 'type', label: 'اكتب الكلمة' }]} /></div>
      <Card className="mt-6 p-8 text-center">
        {mode === 'flash' ? <>
          <p className="text-sm text-zinc-400">ما معنى هذه الكلمة؟</p>
          <p className="en mt-3 text-3xl font-bold text-zinc-900" dir="ltr">{current.en}</p>
          <p className="en mt-1 text-zinc-400" dir="ltr">{current.ipa}</p>
          {current.source && <p className="en mt-3 text-left text-sm text-zinc-400" dir="ltr">“{current.source}”</p>}
          {flipped ? <p className="mt-5 text-xl font-semibold text-zinc-900">{current.ar}</p>
            : <Button className="mt-5" variant="secondary" onClick={() => setFlipped(true)}>أظهر المعنى</Button>}
        </> : <>
          <p className="text-sm text-zinc-400">اكتب الكلمة الإنجليزية التي معناها:</p>
          <p className="mt-3 text-2xl font-bold text-zinc-900">{current.ar}</p>
          <div className="mt-5 flex gap-2">
            <Input value={answer} onChange={e => setAnswer(e.target.value)} onKeyDown={e => e.key === 'Enter' && checkType()} className="en" dir="ltr" placeholder="Type the word" aria-label="اكتب الكلمة الإنجليزية" />
            <Button onClick={checkType}>تحقق</Button>
          </div>
          {feedback && <p className="mt-3 text-sm leading-7 text-zinc-600">{feedback}</p>}
        </>}
        <div className="mt-6"><Button variant="ghost" onClick={() => speak(current.en, 0.9)}>استمع للكلمة</Button></div>
      </Card>
      <div className="mt-5 grid grid-cols-3 gap-3">
        <Button variant="outline" onClick={() => grade('again')}>مجددًا<span className="text-xs text-zinc-400">بعد ١٠ دقائق</span></Button>
        <Button variant="secondary" onClick={() => grade('hard')}>صعب</Button>
        <Button onClick={() => grade('good')}>جيد</Button>
      </div>
    </div>
  )
}
