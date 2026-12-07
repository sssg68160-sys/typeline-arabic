import { useState } from 'react'
import { MINIMAL_PAIRS } from '../data/content'
import { speak, useProgress } from '../lib/store'
import { Card } from '../components/ui/card'
import { Button } from '../components/ui/button'
import { Badge } from '../components/ui/badge'

export default function Pronunciation() {
  const { update } = useProgress()
  const [self, setSelf] = useState<Record<string, string>>({})
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
      <h1 className="text-3xl font-bold text-zinc-900">النطق والأصوات الصعبة</h1>
      <p className="mt-3 leading-8 text-zinc-500">
        تدريب استماع ونطق باستخدام تشغيل الصوت في متصفحك: استمع للكلمتين، قارن الفرق، ثم ردّد بصوتك وقيّم نفسك بصراحة.
      </p>
      <div className="mt-4 rounded-xl border border-zinc-200 bg-zinc-50 p-4 text-sm leading-7 text-zinc-600" role="note">
        تنبيه صادق: هذا <strong>تدريب تشغيل وترديد</strong> وليس تقييم نطق بالذكاء الاصطناعي — لا توجد درجات آلية هنا، لأن التقييم الحقيقي للنطق يتطلب خدمة متخصصة مدفوعة، وهذا المشروع مجاني بالكامل.
      </div>
      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        {MINIMAL_PAIRS.map((p, i) => {
          const key = `${p.a}-${p.b}`
          return (
            <Card key={key} className="p-6">
              <Badge>{p.focus}</Badge>
              <p className="mt-2 text-sm leading-7 text-zinc-500">{p.focusAr}</p>
              <div className="mt-4 grid grid-cols-2 gap-3" dir="ltr">
                {[{ w: p.a, ar: p.aAr }, { w: p.b, ar: p.bAr }].map(x => (
                  <button key={x.w} onClick={() => speak(x.w, 0.85)} className="rounded-lg border border-zinc-200 p-3 text-left transition hover:border-zinc-400">
                    <span className="en block text-lg font-semibold text-zinc-900">{x.w}</span>
                    <span className="mt-1 block text-sm text-zinc-500" dir="rtl">{x.ar}</span>
                    <span className="mt-2 block text-xs text-zinc-400">اضغط للاستماع</span>
                  </button>
                ))}
              </div>
              <div className="mt-4 flex items-center gap-2">
                <span className="text-sm text-zinc-500">تقييمي لنفسي بعد الترديد:</span>
                {['أحتاج تدريبًا', 'جيد'].map(v => (
                  <Button key={v} variant={self[key] === v ? 'default' : 'outline'} className="px-3 py-1.5 text-xs"
                    onClick={() => { setSelf(s => ({ ...s, [key]: v })); if (v === 'جيد') update(pr => ({ ...pr, xp: pr.xp + 3 })) }}>{v}</Button>
                ))}
                <span className="sr-only">زوج {i + 1}</span>
              </div>
            </Card>
          )
        })}
      </div>
    </div>
  )
}
