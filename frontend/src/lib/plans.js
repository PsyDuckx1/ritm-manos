import { uid } from './format.js'
import { mergePlan, parsePlan } from './plan-share.js'
import { t } from './i18n-core.js'

const clone = v => JSON.parse(JSON.stringify(v))

const toBase64Url = bytes => {
  let bin = ''
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i])
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

const fromBase64Url = str => {
  const norm = str.replace(/-/g, '+').replace(/_/g, '/')
  const pad = norm.length % 4 ? '='.repeat(4 - (norm.length % 4)) : ''
  const bin = atob(norm + pad)
  const out = new Uint8Array(bin.length)
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i)
  return out
}

async function streamTransform(bytes, Ctor) {
  const stream = new Blob([bytes]).stream().pipeThrough(new Ctor('deflate-raw'))
  const buf = await new Response(stream).arrayBuffer()
  return new Uint8Array(buf)
}

export async function encodePlanCode(bundle) {
  const json = JSON.stringify(bundle)
  const raw = new TextEncoder().encode(json)
  if (typeof CompressionStream === 'function') {
    const compressed = await streamTransform(raw, CompressionStream)
    return 'RITM1:' + toBase64Url(compressed)
  }
  return 'RITM0:' + toBase64Url(raw)
}

export async function decodePlanCode(input, destinationUnit = 'kg') {
  const text = String(input || '').trim()
  const match = text.match(/RITM([01]):([A-Za-z0-9_-]+)/)
  if (!match) throw new Error(t('invalid plan code'))
  const [, ver, payload] = match
  const bytes = fromBase64Url(payload)
  let raw = bytes
  if (ver === '1') {
    if (typeof DecompressionStream !== 'function') throw new Error(t('this browser cannot decode compressed plan codes'))
    raw = await streamTransform(bytes, DecompressionStream)
  }
  const json = new TextDecoder().decode(raw)
  return parsePlan(json, destinationUnit)
}

export function ensurePlans(s, defaultName = t('My plan')) {
  if (!Array.isArray(s.plans) || !s.plans.length) {
    const id = 'plan-default'
    s.plans = [{
      id,
      name: defaultName,
      routines: clone(s.routines || []),
      week: clone(s.week || {}),
    }]
    s.activePlanId = id
    return s.plans[0]
  }
  let active = s.plans.find(p => p.id === s.activePlanId)
  if (!active) {
    active = s.plans[0]
    s.activePlanId = active.id
  }
  return active
}

export function syncActivePlanSnapshot(s, defaultName = t('My plan')) {
  const active = ensurePlans(s, defaultName)
  active.routines = clone(s.routines || [])
  active.week = clone(s.week || {})
  return active
}

export function listPlansOf(S, defaultName = t('My plan')) {
  if (!Array.isArray(S?.plans) || !S.plans.length) {
    return [{
      id: 'plan-default',
      name: defaultName,
      routines: S?.routines || [],
      week: S?.week || {},
      active: true,
    }]
  }
  const activeId = S.plans.some(p => p.id === S.activePlanId) ? S.activePlanId : S.plans[0].id
  return S.plans.map(p => (p.id === activeId
    ? { ...p, routines: S.routines || [], week: S.week || {}, active: true }
    : { ...p, active: false }))
}

export function activePlanOf(S, defaultName = t('My plan')) {
  return listPlansOf(S, defaultName).find(p => p.active) || listPlansOf(S, defaultName)[0]
}

export function switchPlan(s, planId, defaultName = t('My plan')) {
  const current = syncActivePlanSnapshot(s, defaultName)
  if (current.id === planId) return current
  const target = s.plans.find(p => p.id === planId)
  if (!target) return current
  s.activePlanId = target.id
  s.routines = clone(target.routines || [])
  s.week = clone(target.week || {})
  return target
}

export function createPlan(s, name, { routines = [], week = {} } = {}, defaultName = t('My plan')) {
  syncActivePlanSnapshot(s, defaultName)
  const cleanName = String(name || '').trim().slice(0, 50) || t('New plan')
  const created = {
    id: 'plan-' + uid(),
    name: cleanName,
    routines: clone(routines),
    week: clone(week),
  }
  s.plans.push(created)
  s.activePlanId = created.id
  s.routines = clone(created.routines)
  s.week = clone(created.week)
  return created
}

export function renamePlan(s, planId, newName, defaultName = t('My plan')) {
  ensurePlans(s, defaultName)
  const target = s.plans.find(p => p.id === planId)
  if (!target) return null
  const clean = String(newName || '').trim().slice(0, 50)
  if (clean) target.name = clean
  return target
}

export function deletePlan(s, planId, defaultName = t('My plan')) {
  syncActivePlanSnapshot(s, defaultName)
  if (s.plans.length <= 1) return false
  const idx = s.plans.findIndex(p => p.id === planId)
  if (idx < 0) return false
  const wasActive = s.activePlanId === planId
  s.plans.splice(idx, 1)
  if (wasActive) {
    const next = s.plans[0]
    s.activePlanId = next.id
    s.routines = clone(next.routines || [])
    s.week = clone(next.week || {})
  }
  return true
}

export function importPlanAsNew(s, bundle, name, defaultName = t('My plan')) {
  const plan = createPlan(s, name || bundle.name || t('Imported plan'), { routines: [], week: {} }, defaultName)
  mergePlan(s, bundle, { schedule: true })
  syncActivePlanSnapshot(s, defaultName)
  return plan
}
