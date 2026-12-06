import { useLocation, useNavigate } from 'react-router-dom'
import { useStore } from '../store/useStore.js'
import { useUI } from '../store/useUI.js'
import { deleteRoutine } from '../lib/routines.js'
import { t } from '../lib/i18n.js'
import Icon from './Icon.jsx'

// Module scope, not TabBar's render body. Declared inside it, `Tab` was a new function on every
// render, so React saw a different component type each time and threw the button away and built a
// fresh one — on a bar that is fixed on screen, and once a second for the whole of a rest. The
// state it took with it is the DOM node itself: focus, the :active tint, any in-flight transition.
function Tab({ active, icon, label, onClick, tour }) {
  return (
    <button className={active ? 'on' : ''} onClick={onClick} data-tour={tour}>
      <Icon name={icon} /><span>{label}</span>
    </button>
  )
}

export default function TabBar({ onStart }) {
  const nav = useNavigate()
  const loc = useLocation()
  const S = useStore(s => s.S)
  const coachLocal = useStore(s => s.coachLocal)
  const user = useStore(s => s.user)
  const isGuest = useStore(s => s.isGuest())
  if (!user && !isGuest) return null
  const cur = loc.pathname.split('/')[1] || 'home'
  const on = k => cur === k || (cur === 'history' && k === 'stats') || (cur === 'settings' && k === 'home') || (cur === 'muscles' && k === 'library') || (cur === 'structural-balance' && k === 'stats')

  const isRoutineEdit = loc.pathname.startsWith('/plan/r/')
  const cleanupEmptyRoutine = () => {
    if (!isRoutineEdit) return
    const rid = loc.pathname.split('/')[3]
    const routine = S.routines.find(x => x.id === rid)
    if (routine && routine.ex.length === 0) {
      useStore.getState().update(s => { deleteRoutine(s, rid) })
    }
  }
  const goTab = path => {
    cleanupEmptyRoutine()
    nav(path)
  }
  const startWorkout = () => {
    if (isRoutineEdit) {
      const rid = loc.pathname.split('/')[3]
      const routine = S.routines.find(x => x.id === rid)
      if (!routine || routine.ex.length === 0) {
        useUI.getState().toast(t('Add at least one exercise before saving.'))
        return
      }
      useUI.getState().toast(t('Routine saved'))
      nav('/plan')
      return
    }
    nav('/workout')
  }

  return (
    <div className="ritm-bottom-dock">
    <nav id="tabbar">
      <Tab active={on('home')} icon="house" label={t('Home')} tour="tab-home" onClick={() => goTab('/home')} />
      <Tab active={on('plan')} icon="calendar" label={t('Plan')} tour="tab-plan" onClick={() => goTab('/plan')} />
      {/* On the workout screen itself there is nothing to resume, so the button reads as the
          tab it is and stays lit (#29); anywhere else it brings you back to the exercise you
          were on — the marker is kept in S.active.cur and never moves on its own (#21). */}
      {cur !== 'protection' && cur !== 'assistant' && <button data-tour="tab-start" className={'start' + (!isRoutineEdit && S.active ? ' rec' : '') + (!isRoutineEdit && S.active && cur === 'workout' ? ' on' : '')} onClick={startWorkout}>
        <span className="cir"><Icon name={isRoutineEdit ? 'check' : (S.active ? (cur === 'workout' ? 'dumbbell' : 'play') : 'dumbbell')} /></span>
        <span>{isRoutineEdit ? t('Save routine') : (S.active ? (cur === 'workout' ? t('Workout') : S.active.editingWorkoutId ? t('Edit workout') : t('Resume')) : t('Start'))}</span>
      </button>}
      <Tab active={on('stats')} icon="chart" label={t('Stats')} tour="tab-stats" onClick={() => goTab('/stats')} />
      <Tab active={on('library')} icon="list" label={t('Exercises')} tour="tab-library" onClick={() => goTab('/library')} />
      <Tab active={on('profile')} icon="personCircle" label={t('Profile')} tour="tab-profile" onClick={() => goTab('/profile')} />
    </nav>
    {coachLocal?.mode !== 'off' && cur !== 'assistant' && cur !== 'protection' && !cur.startsWith('coach') && <button className="ritm-assistant-launcher" onClick={() => nav('/assistant')} aria-label={t('Open assistant')} title={t('Open assistant')}>
      <span className="ritm-assistant-orb" aria-hidden="true" /><span className="ritm-assistant-launcher-label">AI</span>
    </button>}
    </div>
  )
}
