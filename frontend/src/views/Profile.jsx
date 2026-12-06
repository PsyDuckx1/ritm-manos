import { useNavigate } from 'react-router-dom'
import { useStore } from '../store/useStore.js'
import { lastBW } from '../lib/history.js'
import { fmtNum, fmtDate } from '../lib/format.js'
import { t } from '../lib/i18n.js'
import { bwSheet, goalSheet, profileInfoSheet, bwDeltaColor, weighInsSheet } from '../sheets.jsx'
import { calcBmi, bmiCategory, bmiBarPercent, healthyWeightRange, heightCmOf, weightGoalProgress } from '../lib/bmi.js'
import LineChart from '../components/LineChart.jsx'
import Icon from '../components/Icon.jsx'
import { Button } from '../components/ui.jsx'

export default function Profile() {
  const nav = useNavigate()
  const S = useStore(s => s.S)
  const update = useStore(s => s.update)
  const user = useStore(s => s.user)

  const bw = lastBW(S)
  const prevBW = S.bodyweight.length > 1 ? S.bodyweight[S.bodyweight.length - 2] : null
  const delta = bw && prevBW ? bw.w - prevBW.w : null
  const bwPoints = S.bodyweight.slice(-30).map((b, i) => ({ t: b.t || (new Date(b.d).getTime() + i), y: b.w, d: b.d }))

  const name = (S.displayName || user?.name || '').trim()
  const age = S.age ?? S.coach?.profile?.age ?? null
  const hCm = heightCmOf(S)
  const bmi = bw && hCm ? calcBmi(bw.w, hCm, S.unit) : null
  const cat = bmi ? bmiCategory(bmi) : null
  const range = hCm ? healthyWeightRange(hCm, S.unit) : null
  const goalProg = weightGoalProgress(S.bodyweight, S.targetW, S.weightGoalMode)

  const statBox = {
    background: 'var(--bg-2, rgba(255,255,255,0.03))',
    border: '1px solid var(--sep)',
    borderRadius: 12,
    padding: '10px 12px',
  }

  return <div className="narrow">
    <div className="hdr">
      <div className="row" style={{ gap: 10, alignItems: 'center' }}>
        <button className="iconbtn" onClick={() => nav(-1)} aria-label={t('Back')}><Icon name="chevronLeft" /></button>
        <div>
          <h1 style={{ margin: 0 }}>{name || t('My profile')}</h1>
          <div className="sub">{t('Your body metrics, weight and BMI')}</div>
        </div>
      </div>
      <button className="iconbtn" onClick={() => nav('/settings')} aria-label={t('Settings')}><Icon name="gear" /></button>
    </div>

    <div className="card">
      <div className="row between" style={{ marginBottom: 10 }}>
        <h2 style={{ margin: 0 }}>{t('Personal info')}</h2>
        <Button size="sm" icon="pencil" onClick={profileInfoSheet}>{t('Edit')}</Button>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
        <div style={statBox}>
          <div className="dim small">{t('Name')}</div>
          <div style={{ fontWeight: 600, marginTop: 2 }}>{name || t('Not set')}</div>
        </div>
        <div style={statBox}>
          <div className="dim small">{t('Age')}</div>
          <div style={{ fontWeight: 600, marginTop: 2 }}>{age ? t('{0} years', age) : t('Not set')}</div>
        </div>
        <div style={statBox}>
          <div className="dim small">{t('Height')}</div>
          <div style={{ fontWeight: 600, marginTop: 2 }}>{hCm ? `${hCm} cm` : t('Not set')}</div>
        </div>
        <div style={statBox}>
          <div className="dim small">{t('Body')}</div>
          <div style={{ fontWeight: 600, marginTop: 2 }}>{S.body === 'female' ? t('Female') : t('Male')}</div>
        </div>
        <div style={{ ...statBox, gridColumn: '1 / -1' }}>
          <div className="dim small">{t('Goal')}</div>
          <div style={{ fontWeight: 600, marginTop: 2 }}>
            {S.weightGoalMode === 'lose' ? t('Lose weight') : S.weightGoalMode === 'gain' ? t('Gain weight') : t('Not set')}
          </div>
        </div>
      </div>
    </div>

    <div className="card">
      <div className="row between bw-head" style={{ marginBottom: 6 }}>
        <h2 style={{ margin: 0 }}>{t('Body weight')}</h2>
        <div className="row" style={{ gap: 8 }}>
          <Button size="sm" icon="target" style={S.targetW ? { color: 'var(--yellow)' } : undefined} onClick={goalSheet}>{S.targetW ? fmtNum(S.targetW) : t('Goal')}</Button>
          <Button size="sm" icon="pencil" onClick={() => bwSheet({ mode: 'edit' })}>{bw ? t('Edit weight') : t('Set weight')}</Button>
        </div>
      </div>
      {bw ? <>
        <div className="row" style={{ gap: 8, alignItems: 'center' }}>
          <div className="big">{fmtNum(bw.w)} <span className="muted" style={{ fontSize: '1rem' }}>{S.unit}</span></div>
          <button
            className="iconbtn"
            style={{ width: 30, height: 30, fontSize: 14 }}
            onClick={() => bwSheet({ mode: 'edit' })}
            aria-label={t('Edit body weight')}
            title={t('Edit body weight')}
          >
            <Icon name="pencil" />
          </button>
          {!!delta && (
            <span className="small row" style={{ gap: 2, fontWeight: 500, color: bwDeltaColor(delta, bw.w) }}>
              <Icon name={delta > 0 ? 'arrowUp' : 'arrowDown'} style={{ fontSize: 12 }} />
              {fmtNum(Math.abs(delta))}
            </span>
          )}
          <span className="dim small" style={{ marginInlineStart: 'auto' }}>{fmtDate(bw.d, true)}</span>
        </div>
        {S.targetW && (
          <div className="small row" style={{ color: 'var(--yellow)', marginTop: 4, gap: 5 }}>
            <Icon name="target" style={{ fontSize: 13 }} />
            <span>{t('Goal')} {fmtNum(S.targetW)} {S.unit} · {Math.abs(S.targetW - bw.w) < 0.05 ? t('reached!') : t(S.targetW > bw.w ? '{0} to gain' : '{0} to lose', fmtNum(Math.abs(S.targetW - bw.w)) + ' ' + S.unit)}</span>
          </div>
        )}
        <div className="chart" style={{ marginTop: 8 }}><LineChart points={bwPoints} h={130} unit={S.unit} goal={S.targetW} /></div>
        <div className="row between" style={{ marginTop: 8, gap: 6, flexWrap: 'nowrap' }}>
          <Button size="sm" variant="ghost" icon="plus" style={{ paddingInline: 6, whiteSpace: 'nowrap' }} onClick={() => bwSheet({ recordNew: true })}>{t('Register new weight')}</Button>
          <Button size="sm" variant="ghost" trailingIcon="chevronRight" style={{ paddingInline: 6, whiteSpace: 'nowrap' }} onClick={weighInsSheet}>{t('Weight history')}</Button>
        </div>
      </> : (
        <div style={{ marginTop: 6 }}>
          <div className="muted small" style={{ marginBottom: 10 }}>{t('No entries yet — log your weight to start the curve.')}</div>
          <Button variant="primary" icon="plus" onClick={() => bwSheet({ recordNew: true })}>{t('Register new weight')}</Button>
        </div>
      )}
    </div>

    <div className="card">
      <div className="row between" style={{ marginBottom: 8 }}>
        <h2 style={{ margin: 0 }}>{t('BMI')}</h2>
        {hCm && <span className="dim small">{hCm} cm</span>}
      </div>
      {bmi && cat ? <>
        <div className="row" style={{ gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
          <span className="big">{fmtNum(bmi)}</span>
          <span className="small" style={{
            color: cat.color,
            background: 'color-mix(in srgb, currentColor 14%, transparent)',
            padding: '3px 10px',
            borderRadius: 999,
            fontWeight: 600,
          }}>{t(cat.key)}</span>
        </div>
        <div style={{ position: 'relative', marginTop: 12, marginBottom: 4 }}>
          <div style={{
            height: 7,
            borderRadius: 999,
            background: 'linear-gradient(90deg, var(--blue) 0%, var(--blue) 11.7%, var(--acc) 11.7%, var(--acc) 33.3%, var(--yellow) 33.3%, var(--yellow) 50%, var(--orange) 50%, var(--orange) 66.7%, var(--red) 66.7%, var(--red) 100%)',
            opacity: 0.88,
          }} />
          <div style={{
            position: 'absolute',
            top: '50%',
            left: `${bmiBarPercent(bmi)}%`,
            transform: 'translate(-50%, -50%)',
            width: 13,
            height: 13,
            borderRadius: 999,
            background: '#fff',
            border: `2.5px solid ${cat.color}`,
            boxShadow: '0 0 0 2px rgba(0,0,0,0.45)',
          }} />
        </div>
        <div className="row between dim" style={{ fontSize: 11, marginTop: 4 }}>
          <span>18,5</span>
          <span>25</span>
          <span>30</span>
          <span>35</span>
          <span>40+</span>
        </div>
        {range && (
          <div className="muted small" style={{ marginTop: 8 }}>
            {t('Healthy range: {0} – {1} {2}', fmtNum(range.min), fmtNum(range.max), S.unit)}
          </div>
        )}
      </> : (
        <div className="row between" style={{ gap: 10, alignItems: 'center' }}>
          <div className="muted small">
            {!bw
              ? t('Log your weight and height to calculate your BMI.')
              : t('Fill in your height in Personal info to calculate your BMI.')}
          </div>
          {!hCm && <Button size="sm" icon="pencil" onClick={profileInfoSheet}>{t('Edit')}</Button>}
        </div>
      )}
    </div>

    {goalProg && (
      <div className="card">
        <div className="row between" style={{ marginBottom: 10 }}>
          <h2 style={{ margin: 0 }}>{t('Goal progress')}</h2>
          <span className="small" style={{
            color: 'var(--acc)',
            background: 'color-mix(in srgb, var(--acc) 14%, transparent)',
            padding: '2px 9px',
            borderRadius: 999,
            fontWeight: 700,
          }}>{goalProg.pct}%</span>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8 }}>
          <div style={statBox}>
            <div className="dim small">{t('Start weight')}</div>
            <div style={{ fontWeight: 600, marginTop: 2 }}>{fmtNum(goalProg.startW)} {S.unit}</div>
          </div>
          <div style={statBox}>
            <div className="dim small">{goalProg.mode === 'gain' ? t('Gained so far') : t('Lost so far')}</div>
            <div style={{
              fontWeight: 700,
              marginTop: 2,
              color: (goalProg.mode === 'gain' ? goalProg.gained : goalProg.lost) > 0
                ? 'var(--acc)'
                : (goalProg.mode === 'gain' ? goalProg.gained : goalProg.lost) < 0
                  ? 'var(--red)'
                  : undefined,
            }}>
              {(() => {
                const val = goalProg.mode === 'gain' ? goalProg.gained : goalProg.lost
                if (val === 0) return `0 ${S.unit}`
                return `${val > 0 ? '' : '+'}${fmtNum(Math.abs(val))} ${S.unit}`
              })()}
            </div>
          </div>
          <div style={statBox}>
            <div className="dim small">{t('Remaining')}</div>
            <div style={{ fontWeight: 600, marginTop: 2 }}>
              {goalProg.reached ? t('reached!') : `${fmtNum(goalProg.remaining)} ${S.unit}`}
            </div>
          </div>
        </div>
        <div style={{
          marginTop: 12,
          height: 7,
          borderRadius: 999,
          background: 'var(--sep)',
          overflow: 'hidden',
        }}>
          <div style={{
            width: `${goalProg.pct}%`,
            height: '100%',
            borderRadius: 999,
            background: 'var(--acc)',
            transition: 'width 200ms ease',
          }} />
        </div>
      </div>
    )}

    <div style={{ marginTop: 12, marginBottom: 8 }}>
      <Button variant="ghost" icon="sparkles" onClick={() => { update(s => { s.onboardingDone = false }); nav('/home') }}>
        {t('Replay tutorial')}
      </Button>
    </div>
  </div>
}
