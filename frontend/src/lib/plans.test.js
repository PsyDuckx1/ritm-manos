import { describe, expect, it } from 'vitest'
import { buildPlanBundle } from './plan-share.js'
import {
  activePlanOf,
  createPlan,
  decodePlanCode,
  deletePlan,
  encodePlanCode,
  importPlanAsNew,
  listPlansOf,
  renamePlan,
  switchPlan,
} from './plans.js'

const sampleState = () => ({
  unit: 'kg',
  routines: [{ id: 'r1', name: 'Peito', emoji: 'arm', ex: [{ id: '0025', sets: 3, reps: 10, weight: 60 }] }],
  week: { 1: ['r1'] },
  customEx: [],
  plans: [],
  activePlanId: null,
})

describe('Multi-plan management & offline share codes', () => {
  it('creates, switches, renames, and deletes plans without losing routines', () => {
    const s = sampleState()
    const p2 = createPlan(s, 'Treino do Fabio', {}, 'Plano do Arthur')
    expect(s.plans).toHaveLength(2)
    expect(activePlanOf(s).name).toBe('Treino do Fabio')
    expect(s.routines).toEqual([])

    s.routines.push({ id: 'r2', name: 'Pernas', emoji: 'legs', ex: [] })
    switchPlan(s, 'plan-default', 'Plano do Arthur')
    expect(activePlanOf(s).name).toBe('Plano do Arthur')
    expect(s.routines.map(r => r.name)).toEqual(['Peito'])

    switchPlan(s, p2.id, 'Plano do Arthur')
    expect(s.routines.map(r => r.name)).toEqual(['Pernas'])

    renamePlan(s, p2.id, 'Treino B')
    expect(listPlansOf(s).find(p => p.id === p2.id)?.name).toBe('Treino B')

    expect(deletePlan(s, p2.id)).toBe(true)
    expect(s.plans).toHaveLength(1)
    expect(s.routines.map(r => r.name)).toEqual(['Peito'])
    expect(deletePlan(s, 'plan-default')).toBe(false)
  })

  it('encodes and decodes offline plan codes even with extra WhatsApp text', async () => {
    const s = sampleState()
    const bundle = buildPlanBundle(s, 'Treino do Arthur')
    const code = await encodePlanCode(bundle)
    expect(code).toMatch(/^RITM[01]:[A-Za-z0-9_-]+$/)

    const parsed = await decodePlanCode(`Olha meu treino mano:\n${code}\nTesta ai!`, 'kg')
    expect(parsed.name).toBe('Treino do Arthur')
    expect(parsed.routineCount).toBe(1)
    expect(parsed.scheduledDays).toBe(1)

    const target = sampleState()
    importPlanAsNew(target, parsed, 'Treino do Amigo', 'Meu plano')
    expect(target.plans).toHaveLength(2)
    expect(activePlanOf(target).name).toBe('Treino do Amigo')
    expect(target.routines[0].name).toBe('Peito')
    expect(target.week[1]).toHaveLength(1)

    switchPlan(target, 'plan-default', 'Meu plano')
    expect(target.routines[0].name).toBe('Peito')
  })
})
