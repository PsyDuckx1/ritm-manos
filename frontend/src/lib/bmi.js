const LB_TO_KG = 0.45359237

export const BMI_MIN = 15
export const BMI_MAX = 45

export function heightCmOf(state) {
  const raw = state?.heightCm ?? state?.coach?.profile?.heightCm
  const n = Number(raw)
  return Number.isFinite(n) && n >= 80 && n <= 250 ? Math.round(n) : null
}

export function calcBmi(weight, heightCm, unit = 'kg') {
  const w = Number(weight)
  const h = Number(heightCm)
  if (!Number.isFinite(w) || w <= 0 || !Number.isFinite(h) || h < 80 || h > 250) return null
  const kg = unit === 'lb' ? w * LB_TO_KG : w
  const m = h / 100
  return Math.round((kg / (m * m)) * 10) / 10
}

export function bmiCategory(bmi) {
  if (!Number.isFinite(bmi)) return null
  if (bmi < 18.5) return { key: 'Underweight', color: 'var(--blue)' }
  if (bmi < 25) return { key: 'Normal weight', color: 'var(--acc)' }
  if (bmi < 30) return { key: 'Overweight', color: 'var(--yellow)' }
  if (bmi < 35) return { key: 'Obesity I', color: 'var(--orange)' }
  if (bmi < 40) return { key: 'Obesity II', color: 'var(--red)' }
  return { key: 'Obesity III', color: 'var(--red)' }
}

export function bmiBarPercent(bmi) {
  if (!Number.isFinite(bmi)) return 0
  const clamped = Math.min(BMI_MAX, Math.max(BMI_MIN, bmi))
  return ((clamped - BMI_MIN) / (BMI_MAX - BMI_MIN)) * 100
}

export function healthyWeightRange(heightCm, unit = 'kg') {
  const h = Number(heightCm)
  if (!Number.isFinite(h) || h < 80 || h > 250) return null
  const m = h / 100
  let min = 18.5 * m * m
  let max = 24.9 * m * m
  if (unit === 'lb') {
    min /= LB_TO_KG
    max /= LB_TO_KG
  }
  return {
    min: Math.round(min * 10) / 10,
    max: Math.round(max * 10) / 10,
  }
}

export function weightGoalProgress(bodyweight, targetW, goalMode = null) {
  const target = Number(targetW)
  if (!Array.isArray(bodyweight) || !bodyweight.length || !Number.isFinite(target) || target <= 0) return null
  const startW = Number(bodyweight[0]?.w)
  const currentW = Number(bodyweight[bodyweight.length - 1]?.w)
  if (!Number.isFinite(startW) || !Number.isFinite(currentW)) return null
  const mode = goalMode === 'lose' || goalMode === 'gain'
    ? goalMode
    : (target < startW ? 'lose' : target > startW ? 'gain' : 'maintain')
  const lost = Math.round((startW - currentW) * 10) / 10
  const gained = Math.round((currentW - startW) * 10) / 10
  const totalNeeded = Math.abs(startW - target)
  const remaining = Math.round(Math.abs(currentW - target) * 10) / 10
  const achieved = mode === 'lose' ? startW - currentW : mode === 'gain' ? currentW - startW : 0
  const pct = totalNeeded > 0 ? Math.min(100, Math.max(0, Math.round((achieved / totalNeeded) * 100))) : 100
  return {
    startW,
    currentW,
    target,
    mode,
    lost,
    gained,
    remaining,
    pct,
    reached: remaining < 0.05,
  }
}
