import { describe, expect, it } from 'vitest'
import { bmiBarPercent, bmiCategory, calcBmi, healthyWeightRange, heightCmOf, weightGoalProgress } from './bmi.js'

describe('BMI helpers', () => {
  it('computes BMI in kg and lb', () => {
    expect(calcBmi(75, 175, 'kg')).toBe(24.5)
    expect(calcBmi(143.5, 180, 'kg')).toBe(44.3)
    expect(calcBmi(165.347, 175, 'lb')).toBe(24.5)
    expect(calcBmi(0, 175, 'kg')).toBe(null)
    expect(calcBmi(75, 40, 'kg')).toBe(null)
  })

  it('classifies WHO BMI categories', () => {
    expect(bmiCategory(17.9)?.key).toBe('Underweight')
    expect(bmiCategory(22.0)?.key).toBe('Normal weight')
    expect(bmiCategory(27.5)?.key).toBe('Overweight')
    expect(bmiCategory(32.0)?.key).toBe('Obesity I')
    expect(bmiCategory(37.0)?.key).toBe('Obesity II')
    expect(bmiCategory(44.3)?.key).toBe('Obesity III')
  })

  it('clamps bar percentage between 0 and 100', () => {
    expect(bmiBarPercent(10)).toBe(0)
    expect(bmiBarPercent(15)).toBe(0)
    expect(bmiBarPercent(30)).toBe(50)
    expect(bmiBarPercent(45)).toBe(100)
    expect(bmiBarPercent(60)).toBe(100)
  })

  it('reads height from root state or coach profile fallback', () => {
    expect(heightCmOf({ heightCm: 178 })).toBe(178)
    expect(heightCmOf({ coach: { profile: { heightCm: 181.4 } } })).toBe(181)
    expect(heightCmOf({})).toBe(null)
  })

  it('computes healthy weight range', () => {
    expect(healthyWeightRange(180, 'kg')).toEqual({ min: 59.9, max: 80.7 })
    expect(healthyWeightRange(null, 'kg')).toBe(null)
  })

  it('computes weight goal loss progress', () => {
    const p = weightGoalProgress([{ d: '2026-12-01', w: 143.5 }, { d: '2026-12-05', w: 138.5 }], 93.5)
    expect(p).toMatchObject({ startW: 143.5, currentW: 138.5, target: 93.5, mode: 'lose', lost: 5, remaining: 45, pct: 10, reached: false })
    expect(weightGoalProgress([], 90)).toBe(null)
    expect(weightGoalProgress([{ d: '2026-12-05', w: 100 }], null)).toBe(null)
  })
})
