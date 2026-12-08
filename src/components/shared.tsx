import { useEffect, useRef, useState, type ReactNode, type MouseEvent } from 'react'
import { Link, NavLink, Outlet } from 'react-router-dom'
import { useAuth } from '../lib/auth'

export function Logo({ size = 36 }: { size?: number }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
        <rect x="4" y="4" width="56" height="56" rx="14" fill="#09090b" />
        <path d="M18 24h28M18 33h20" stroke="#fff" strokeWidth="4" strokeLinecap="round" />
        <path d="M38 47l7-14 3 6 4-3-6 11z" fill="#fff" />
      </svg>
      <span className="leading-tight">
        <span className="block text-base font-bold text-zinc-900">سطر بسطر</span>
        <span className="block text-[11px] font-medium tracking-wide text-zinc-500" dir="ltr">Line by Line</span>
      </span>
    </span>
  )
}

const NAV = [
  { to: '/', label: 'الرئيسية' }, { to: '/dashboard', label: 'لوحتي' },
  { to: '/stories', label: 'القصص' }, { to: '/vocabulary', label: 'كلماتي' },
  { to: '/review', label: 'المراجعة' }, { to: '/pronunciation', label: 'النطق' },
  { to: '/progress', label: 'تقدمي' },
]
export function Layout() {
  const { user, signOut } = useAuth()
  return (
    <div className="min-h-screen bg-white text-zinc-950">
      <header className="sticky top-0 z-40 border-b border-zinc-200 bg-white/85 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <Link to="/" aria-label="Line by Line"><Logo /></Link>
          <nav className="hidden items-center gap-1 lg:flex" aria-label="التنقل الرئيسي">
            {NAV.slice(1).map(n => <NavLink key={n.to} to={n.to} className={({ isActive }) => `rounded-lg px-3 py-2 text-sm font-medium transition ${isActive ? 'bg-zinc-100 text-zinc-900' : 'text-zinc-500 hover:text-zinc-900'}`}>{n.label}</NavLink>)}
          </nav>
          <div className="flex items-center gap-2">
            {user
              ? <><Link to="/profile" className="hidden text-sm font-medium text-zinc-600 hover:text-zinc-900 sm:block">{user.email}</Link><button onClick={signOut} className="rounded-lg border border-zinc-200 px-3 py-1.5 text-sm font-medium hover:bg-zinc-50">خروج</button></>
              : <Link to="/login" className="rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-800">دخول</Link>}
          </div>
        </div>
      </header>
      <main className="pb-24 lg:pb-10"><Outlet /></main>
      <footer className="hidden border-t border-zinc-200 py-6 lg:block">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 sm:px-6">
          <p className="text-sm text-zinc-500">سطر بسطر — تعلّم الإنجليزية بكتابة القصص</p>
          <Link to="/privacy" className="text-sm font-medium text-zinc-500 hover:text-zinc-900">سياسة الخصوصية</Link>
        </div>
      </footer>
      <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-zinc-200 bg-white/95 backdrop-blur lg:hidden" aria-label="تنقل الجوال">
        <div className="grid grid-cols-5">
          {[{ to: '/', label: 'الرئيسية' }, { to: '/stories', label: 'القصص' }, { to: '/vocabulary', label: 'كلماتي' }, { to: '/review', label: 'مراجعة' }, { to: '/progress', label: 'تقدمي' }].map(n => (
            <NavLink key={n.to} to={n.to} className={({ isActive }) => `py-3 text-center text-xs font-medium ${isActive ? 'text-zinc-900' : 'text-zinc-400'}`}>{n.label}</NavLink>
          ))}
        </div>
      </nav>
    </div>
  )
}

export function Reveal({ children, delay = 0, className = '' }: { children: ReactNode; delay?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(false)
  useEffect(() => {
    const el = ref.current; if (!el) return
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setVisible(true); obs.disconnect() } }, { threshold: 0.12 })
    obs.observe(el); return () => obs.disconnect()
  }, [])
  return <div ref={ref} style={{ transitionDelay: `${delay}ms` }} className={`transition-all duration-700 ${visible ? 'translate-y-0 opacity-100' : 'translate-y-6 opacity-0'} ${className}`}>{children}</div>
}

/** Pointer tilt + glow wrapper (disabled for touch / reduced motion by CSS). */
export function Tilt({ children, className = '' }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const onMove = (e: MouseEvent) => {
    const el = ref.current; if (!el) return
    const r = el.getBoundingClientRect()
    const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5
    el.style.transform = `perspective(900px) rotateY(${x * 5}deg) rotateX(${-y * 5}deg)`
    el.style.setProperty('--gx', `${(x + 0.5) * 100}%`); el.style.setProperty('--gy', `${(y + 0.5) * 100}%`)
  }
  const reset = () => { if (ref.current) ref.current.style.transform = '' }
  return <div ref={ref} onMouseMove={onMove} onMouseLeave={reset} className={`tilt-card transition-transform duration-200 ${className}`}>{children}</div>
}

export function Magnetic({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLSpanElement>(null)
  const onMove = (e: MouseEvent) => {
    const el = ref.current; if (!el) return
    const r = el.getBoundingClientRect()
    el.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.15}px, ${(e.clientY - r.top - r.height / 2) * 0.25}px)`
  }
  return <span ref={ref} onMouseMove={onMove} onMouseLeave={() => { if (ref.current) ref.current.style.transform = '' }} className="inline-block transition-transform duration-200">{children}</span>
}

/** Pure CSS-3D floating objects scene (lazy, decorative). See README for the Three.js decision. */
export function HeroScene() {
  return (
    <div className="scene3d" aria-hidden="true">
      <div className="orb orb-a" /><div className="orb orb-b" /><div className="orb orb-c" />
      <div className="ring3d" /><div className="cube3d"><span /><span /><span /></div>
      <svg className="ribbon" viewBox="0 0 600 200" preserveAspectRatio="none"><path d="M0 120 C 150 40, 300 190, 450 90 S 600 120, 600 120" fill="none" stroke="#e4e4e7" strokeWidth="26" strokeLinecap="round" opacity="0.7" /></svg>
    </div>
  )
}

export function NotConfigured() {
  return (
    <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-7 text-amber-900" role="note">
      الحسابات غير مفعّلة على هذا النشر بعد: لم يتم ضبط <span dir="ltr">VITE_SUPABASE_URL</span> و <span dir="ltr">VITE_SUPABASE_ANON_KEY</span>.
      يمكنك المتابعة كزائر — تقدمك محفوظ على هذا الجهاز. خطوات التفعيل الكاملة في ملف README داخل المشروع.
    </div>
  )
}
