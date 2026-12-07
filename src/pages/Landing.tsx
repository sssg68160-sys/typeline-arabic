import { Link } from 'react-router-dom'
import { Button } from '../components/ui/button'
import { Badge } from '../components/ui/badge'
import { Card } from '../components/ui/card'
import { HeroScene, Magnetic, Reveal, Tilt } from '../components/shared'

const STEPS = [
  { n: '01', en: 'Listen', ar: 'استمع', d: 'استمع إلى السطر بصوت واضح، وأعده بالسرعة التي تناسبك.' },
  { n: '02', en: 'Read', ar: 'اقرأ', d: 'اقرأ المعنى بالعربية أولًا، ثم انظر إلى الجملة الإنجليزية.' },
  { n: '03', en: 'Type', ar: 'اكتب', d: 'اكتب الجملة حرفًا بحرف وتلقَّ تصحيحًا فوريًا لكل حرف.' },
  { n: '04', en: 'Understand', ar: 'افهم', d: 'اضغط أي كلمة لترى معناها ونطقها ونوعها في سياقها.' },
  { n: '05', en: 'Save', ar: 'احفظ', d: 'احفظ الكلمات الصعبة مع السطر الذي وجدتها فيه.' },
  { n: '06', en: 'Practice', ar: 'تدرّب', d: 'راجع كلماتك بالتكرار المتباعد واختبر نفسك بملء الفراغات.' },
  { n: '07', en: 'Improve', ar: 'تقدّم', d: 'تابع سرعتك ودقتك وسلسلة أيامك، سطرًا بعد سطر.' },
]
const WHY = [
  { t: 'مدخلات مفهومة', d: 'قصص مدرّجة A1 إلى B1 تفهم معظمها، والتحدي فيها بقدر خطوة واحدة فوق مستواك.' },
  { t: 'استرجاع نشط', d: 'الكتابة من الذاكرة مع تصحيح فوري تبني اللغة أعمق من القراءة الصامتة وحدها.' },
  { t: 'تكرار متباعد', d: 'كلماتك المحفوظة تعود إليك قبل أن تنساها، بجدولة مبنية على منحنى النسيان.' },
  { t: 'تنبيه لأخطاء العرب', d: 'ملاحظة عربية في كل سطر لأخطاء شائعة: أدوات التعريف، و p/b، و v/f، و s الغائب.' },
]

export default function Landing() {
  return (
    <div>
      <section className="relative overflow-hidden">
        <HeroScene />
        <div className="relative mx-auto max-w-3xl px-4 pb-24 pt-20 text-center sm:px-6 sm:pt-28">
          <Reveal><Badge>عربي ← إنجليزي فقط</Badge></Reveal>
          <Reveal delay={90}>
            <h1 className="mt-6 text-4xl font-bold leading-[1.25] tracking-tight text-zinc-900 sm:text-5xl sm:leading-[1.2]">
              تعلّم الإنجليزية<br />سطرًا واحدًا في كل مرة
            </h1>
          </Reveal>
          <Reveal delay={180}>
            <p className="mx-auto mt-5 max-w-xl text-lg leading-9 text-zinc-500">
              قصص وحوارات حقيقية مقسّمة إلى سطور قصيرة: تستمع، تقرأ المعنى بالعربية، ثم تكتب الإنجليزية حرفًا بحرف. عشر دقائق هادئة في اليوم تكفي.
            </p>
          </Reveal>
          <Reveal delay={270}>
            <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
              <Magnetic><Link to="/stories"><Button className="px-7 py-3 text-base">ابدأ أول قصة</Button></Link></Magnetic>
              <Link to="/dashboard"><Button variant="outline" className="px-7 py-3 text-base">لوحة تعلّمي</Button></Link>
            </div>
            <p className="mt-4 text-sm text-zinc-400">بدون تسجيل للبدء — تقدم الزائر يُحفظ على جهازه</p>
          </Reveal>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <Reveal><h2 className="text-center text-2xl font-bold text-zinc-900">كيف يعمل التعلّم هنا؟</h2></Reveal>
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {STEPS.map((s, i) => (
            <Reveal key={s.n} delay={i * 60}>
              <Tilt><Card className="h-full p-6">
                <div className="text-xs font-semibold tracking-widest text-zinc-400" dir="ltr">{s.n} · {s.en}</div>
                <h3 className="mt-2 text-lg font-semibold text-zinc-900">{s.ar}</h3>
                <p className="mt-2 text-sm leading-7 text-zinc-500">{s.d}</p>
              </Card></Tilt>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <Reveal><h2 className="text-center text-2xl font-bold text-zinc-900">مبني على ما يثبته البحث</h2></Reveal>
        <div className="mt-10 grid gap-4 sm:grid-cols-2">
          {WHY.map((x, i) => (
            <Reveal key={x.t} delay={i * 60}><Card className="h-full p-6">
              <h3 className="font-semibold text-zinc-900">{x.t}</h3>
              <p className="mt-2 text-sm leading-7 text-zinc-500">{x.d}</p>
            </Card></Reveal>
          ))}
        </div>
        <Reveal>
          <div className="mt-16 rounded-2xl border border-zinc-200 bg-zinc-50 px-6 py-12 text-center">
            <h2 className="text-2xl font-bold text-zinc-900">أول سطر ينتظرك</h2>
            <p className="mx-auto mt-3 max-w-md leading-8 text-zinc-500">اختر قصة بمستواك واكتب سطرها الأول — ستندهش كم تعرف already.</p>
            <Link to="/stories"><Button className="mt-6 px-7 py-3">تصفح القصص</Button></Link>
          </div>
        </Reveal>
      </section>
    </div>
  )
}
