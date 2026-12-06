import { useEffect, useLayoutEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useStore } from '../store/useStore.js'
import { useUI } from '../store/useUI.js'
import { lastBW } from '../lib/history.js'
import { todayISO } from '../lib/format.js'
import { t } from '../lib/i18n.js'
import Icon from './Icon.jsx'
import RitmBrand from './RitmBrand.jsx'
import { Button } from './ui.jsx'

const TOUR_STEPS = [
  {
    selector: '[data-tour="home-hero"]',
    title: 'Home & today’s workout',
    body: 'Here at the top you see today’s scheduled workout and the main highlights of your day.',
  },
  {
    selector: '[data-tour="home-profile"]',
    title: 'Your profile summary',
    body: 'Your weight, BMI and goal stay visible right here. Tap this card anytime to open your full profile.',
  },
  {
    selector: '[data-tour="tab-start"]',
    title: 'Start workout',
    body: 'Tap Start whenever you are ready to train. You can follow your Scheduled calendar (auto-detected weekday) or pick a Free routine.',
  },
  {
    selector: '[data-tour="tab-plan"]',
    title: 'Weekly plan',
    body: 'Create your routines (like Chest, Legs, Cardio) and organize which ones you do on each day of the week.',
  },
  {
    selector: '[data-tour="tab-stats"]',
    title: 'Stats & progress',
    body: 'Track your strength evolution, workout history and muscle balance map over time.',
  },
  {
    selector: '[data-tour="tab-library"]',
    title: 'Exercises library',
    body: 'Browse standalone exercises with animations and instructions whenever you want to check form or build routines.',
  },
  {
    selector: '[data-tour="tab-profile"]',
    title: 'Profile, BMI & goal',
    body: 'Your personal info, goal (lose or gain weight), weight history, BMI meter and goal progress all live here.',
  },
]

export default function OnboardingTour() {
  const S = useStore(s => s.S)
  const update = useStore(s => s.update)
  const toast = useUI(s => s.toast)
  const nav = useNavigate()
  const loc = useLocation()

  const bw = lastBW(S)
  const [phase, setPhase] = useState('setup') // 'setup' | 'tour'
  const [stepIdx, setStepIdx] = useState(0)
  const [rect, setRect] = useState(null)

  const [name, setName] = useState(S.displayName || '')
  const [age, setAge] = useState(S.age ?? S.coach?.profile?.age ?? '')
  const [height, setHeight] = useState(S.heightCm ?? S.coach?.profile?.heightCm ?? '')
  const [weight, setWeight] = useState(bw ? String(bw.w) : '')
  const [goalMode, setGoalMode] = useState(S.weightGoalMode || 'lose')

  const active = S.onboardingDone === false

  // Reset to setup whenever the user replays the tutorial
  useEffect(() => {
    if (!active) return
    setPhase('setup')
    setStepIdx(0)
    setName(S.displayName || '')
    setAge(S.age ?? S.coach?.profile?.age ?? '')
    setHeight(S.heightCm ?? S.coach?.profile?.heightCm ?? '')
    const latest = lastBW(S)
    setWeight(latest ? String(latest.w) : '')
    setGoalMode(S.weightGoalMode || 'lose')
  }, [active])

  // Ensure we are on /home during the spotlight tour so every home + tabbar target exists
  useEffect(() => {
    if (active && phase === 'tour' && loc.pathname !== '/home') {
      nav('/home', { replace: true })
    }
  }, [active, phase, loc.pathname, nav])

  // Track highlighted element position
  useLayoutEffect(() => {
    if (!active || phase !== 'tour') { setRect(null); return }
    const step = TOUR_STEPS[stepIdx]
    if (!step) return

    const measure = () => {
      const el = document.querySelector(step.selector)
      if (!el) { setRect(null); return }
      const r = el.getBoundingClientRect()
      setRect({ top: r.top, left: r.left, width: r.width, height: r.height })
    }

    const el = document.querySelector(step.selector)
    if (el && step.selector.includes('home-')) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' })
    }
    measure()
    const t1 = setTimeout(measure, 120)
    const t2 = setTimeout(measure, 320)
    window.addEventListener('resize', measure)
    window.addEventListener('scroll', measure, { passive: true })
    return () => {
      clearTimeout(t1)
      clearTimeout(t2)
      window.removeEventListener('resize', measure)
      window.removeEventListener('scroll', measure)
    }
  }, [active, phase, stepIdx, loc.pathname])

  if (!active) return null

  const saveSetupData = () => {
    const cleanName = name.trim().slice(0, 40)
    const ageRaw = String(age).trim()
    const ageNum = ageRaw ? Math.round(Number(ageRaw)) : null
    if (ageRaw && (!Number.isFinite(ageNum) || ageNum < 10 || ageNum > 120)) {
      toast(t('Enter a valid age (10–120)'))
      return false
    }
    const hRaw = String(height).trim()
    const hNum = hRaw ? Math.round(Number(hRaw.replace(',', '.'))) : null
    if (hRaw && (!Number.isFinite(hNum) || hNum < 80 || hNum > 250)) {
      toast(t('Enter a valid height (80–250 cm)'))
      return false
    }
    const wRaw = String(weight).trim()
    const wNum = wRaw ? Math.round(Number(wRaw.replace(',', '.')) * 10) / 10 : null
    if (wRaw && (!Number.isFinite(wNum) || wNum <= 0 || wNum > 500)) {
      toast(t('Enter a valid weight'))
      return false
    }

    update(s => {
      if (cleanName) s.displayName = cleanName
      if (ageNum != null) s.age = ageNum
      if (hNum != null) s.heightCm = hNum
      s.weightGoalMode = goalMode
      if (s.coach?.profile) {
        if (ageNum != null) s.coach.profile.age = ageNum
        if (hNum != null) s.coach.profile.heightCm = hNum
      }
      if (wNum != null) {
        const latest = s.bodyweight[s.bodyweight.length - 1]
        if (!latest || Math.abs(latest.w - wNum) >= 0.05) {
          const iso = todayISO()
          const now = Date.now()
          const ts = latest && latest.t >= now ? latest.t + 1 : now
          s.bodyweight.push({ d: iso, w: wNum, t: ts })
        }
      }
    })
    return true
  }

  const finishTour = () => {
    update(s => { s.onboardingDone = true })
  }

  if (phase === 'setup') {
    return (
      <div
        role="dialog"
        aria-modal="true"
        style={{
          position: 'fixed',
          inset: 0,
          zIndex: 1200,
          background: 'rgba(6, 9, 13, 0.92)',
          backdropFilter: 'blur(10px)',
          overflowY: 'auto',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '20px 16px',
        }}
      >
        <div style={{
          width: '100%',
          maxWidth: 400,
          background: 'var(--card, #141920)',
          borderRadius: 22,
          padding: 20,
          border: '1.5px solid color-mix(in srgb, var(--acc) 55%, transparent)',
          boxShadow: '0 0 38px -6px color-mix(in srgb, var(--acc) 35%, transparent), 0 24px 48px rgba(0,0,0,0.65)',
        }}>
          <div className="row between" style={{ marginBottom: 14 }}>
            <RitmBrand compact />
            <Button size="sm" variant="ghost" onClick={finishTour}>{t('Skip')}</Button>
          </div>
          <h2 style={{ margin: '0 0 6px', fontSize: 22 }}>{t('Set up your profile')}</h2>
          <div className="muted small" style={{ marginBottom: 14, lineHeight: 1.45 }}>
            {t('Fill in your basic info so RITM can calculate your BMI and track your goal.')}
          </div>

          <label className="small muted" style={{ display: 'block', marginBottom: 4 }}>{t('Name')}</label>
          <input className="input" type="text" placeholder={t('Your name')} value={name} onChange={e => setName(e.target.value)} maxLength={40} />
          <div style={{ height: 10 }} />

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <div>
              <label className="small muted" style={{ display: 'block', marginBottom: 4 }}>{t('Age')}</label>
              <input className="input" type="number" inputMode="numeric" min={10} max={120} placeholder="25" value={age} onChange={e => setAge(e.target.value)} />
            </div>
            <div>
              <label className="small muted" style={{ display: 'block', marginBottom: 4 }}>{t('Height (cm)')}</label>
              <input className="input" type="number" inputMode="numeric" min={80} max={250} placeholder="175" value={height} onChange={e => setHeight(e.target.value)} />
            </div>
          </div>
          <div style={{ height: 10 }} />

          <label className="small muted" style={{ display: 'block', marginBottom: 4 }}>{t('Current weight ({0})', S.unit)}</label>
          <input className="input" type="number" inputMode="decimal" step="0.1" placeholder="80" value={weight} onChange={e => setWeight(e.target.value)} />
          <div style={{ height: 12 }} />

          <label className="small muted" style={{ display: 'block', marginBottom: 6 }}>{t('What is your goal?')}</label>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
            <Button variant={goalMode === 'lose' ? 'primary' : undefined} icon="arrowDown" onClick={() => setGoalMode('lose')}>
              {t('Lose weight')}
            </Button>
            <Button variant={goalMode === 'gain' ? 'primary' : undefined} icon="arrowUp" onClick={() => setGoalMode('gain')}>
              {t('Gain weight')}
            </Button>
          </div>

          <div style={{ height: 16 }} />
          <Button variant="primary" icon="sparkles" onClick={() => {
            if (!saveSetupData()) return
            nav('/home', { replace: true })
            setStepIdx(0)
            setPhase('tour')
          }}>
            {t('Start quick tour')}
          </Button>
          <div style={{ height: 6 }} />
          <Button variant="ghost" onClick={() => {
            if (!saveSetupData()) return
            finishTour()
          }}>
            {t('Skip tutorial')}
          </Button>
        </div>
      </div>
    )
  }

  // Phase 2: Interactive spotlight tutorial
  const step = TOUR_STEPS[stepIdx]
  const pad = 6
  const vh = typeof window !== 'undefined' ? window.innerHeight : 800
  const vw = typeof window !== 'undefined' ? window.innerWidth : 400
  const placeBelow = rect ? rect.top < vh * 0.45 : true
  const cardTop = rect
    ? (placeBelow
        ? Math.min(vh - 230, rect.top + rect.height + pad + 14)
        : Math.max(16, rect.top - pad - 228))
    : Math.round(vh * 0.35)

  return (
    <div
      role="dialog"
      aria-modal="true"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 1200,
        pointerEvents: 'auto',
      }}
    >
      {/* Dimmed backdrop when target rect isn't measured yet */}
      {!rect && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(4, 7, 11, 0.82)' }} />
      )}

      {/* Glowing green spotlight cutout */}
      {rect && (
        <div
          aria-hidden="true"
          style={{
            position: 'fixed',
            top: Math.max(4, rect.top - pad),
            left: Math.max(4, rect.left - pad),
            width: Math.min(vw - 8, rect.width + pad * 2),
            height: rect.height + pad * 2,
            borderRadius: 16,
            border: '2px solid var(--acc)',
            boxShadow:
              '0 0 0 9999px rgba(4, 7, 11, 0.82), 0 0 26px 4px color-mix(in srgb, var(--acc) 70%, transparent), inset 0 0 14px color-mix(in srgb, var(--acc) 22%, transparent)',
            transition: 'all 240ms cubic-bezier(.22,1,.36,1)',
            pointerEvents: 'none',
          }}
        />
      )}

      {/* Floating explanation card */}
      <div
        style={{
          position: 'fixed',
          left: 16,
          right: 16,
          top: cardTop,
          maxWidth: 420,
          marginInline: 'auto',
          background: 'var(--card, #141920)',
          borderRadius: 18,
          padding: 16,
          border: '1.5px solid color-mix(in srgb, var(--acc) 60%, transparent)',
          boxShadow: '0 0 30px -4px color-mix(in srgb, var(--acc) 40%, transparent), 0 18px 40px rgba(0,0,0,0.75)',
          transition: 'top 240ms cubic-bezier(.22,1,.36,1)',
        }}
      >
        <div className="row between" style={{ marginBottom: 6 }}>
          <span className="small" style={{
            color: 'var(--acc)',
            background: 'color-mix(in srgb, var(--acc) 14%, transparent)',
            padding: '2px 9px',
            borderRadius: 999,
            fontWeight: 700,
          }}>
            {stepIdx + 1} / {TOUR_STEPS.length}
          </span>
          <Button size="sm" variant="ghost" onClick={finishTour}>{t('Skip')}</Button>
        </div>
        <h3 style={{ margin: '0 0 6px', fontSize: 17 }}>{t(step.title)}</h3>
        <div className="muted small" style={{ lineHeight: 1.5, marginBottom: 14 }}>
          {t(step.body)}
        </div>
        <div className="row between" style={{ gap: 8 }}>
          <Button size="sm" variant="ghost" disabled={stepIdx === 0} onClick={() => setStepIdx(i => Math.max(0, i - 1))}>
            {t('Back')}
          </Button>
          <div className="row" style={{ gap: 5 }}>
            {TOUR_STEPS.map((_, i) => (
              <span key={i} style={{
                width: i === stepIdx ? 16 : 6,
                height: 6,
                borderRadius: 999,
                background: i === stepIdx ? 'var(--acc)' : 'var(--sep)',
                transition: 'width 180ms ease',
              }} />
            ))}
          </div>
          {stepIdx < TOUR_STEPS.length - 1 ? (
            <Button size="sm" variant="primary" onClick={() => setStepIdx(i => i + 1)}>
              {t('Next')}
            </Button>
          ) : (
            <Button size="sm" variant="primary" onClick={finishTour}>
              {t('Get started')}
            </Button>
          )}
        </div>
      </div>
    </div>
  )
}
