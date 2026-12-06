// @vitest-environment happy-dom
import React, { act } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createRoot } from 'react-dom/client'
import { useStore } from '../store/useStore.js'
import Home from './Home.jsx'
import Profile from './Profile.jsx'

vi.mock('react-router-dom', () => ({ useNavigate: () => vi.fn() }))
vi.mock('../sheets.jsx', () => ({
  starterPlanSheet: vi.fn(), bwSheet: vi.fn(), goalSheet: vi.fn(), heightSheet: vi.fn(),
  profileInfoSheet: vi.fn(), dayOverrideSheet: vi.fn(), calendarSheet: vi.fn(),
  startFlow: vi.fn(), weighInsSheet: vi.fn(), bwDeltaColor: () => '',
}))

let host, root
beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  host = document.createElement('div')
  document.body.appendChild(host)
  root = createRoot(host)
})
afterEach(() => { act(() => root.unmount()); host.remove() })

describe('Profile body-weight & BMI placement', () => {
  it('keeps the body-weight card out of Home and shows it inside Profile', () => {
    useStore.setState(s => ({
      S: { ...s.S, routines: [], workouts: [], bodyweight: [{ d: '2026-12-05', w: 143.5 }], dayPlan: {}, week: {}, active: null, heightCm: 180 },
      user: null,
    }))
    act(() => root.render(<Home />))
    expect([...host.querySelectorAll('h2')].find(el => el.textContent === 'Body weight')).toBeFalsy()

    act(() => root.render(<Profile />))
    const headings = [...host.querySelectorAll('h2')].map(el => el.textContent)
    expect(headings).toContain('Personal info')
    expect(headings).toContain('Body weight')
    expect(headings).toContain('BMI')
  })
})
