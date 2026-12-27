import { MEALS_ALL } from '@/utils/nutrientAnalysis'
import { lineNutrients, sumNutrients } from '@/utils/nutrientTotals'
import { freqTimes } from '@/utils/therapyOrderCalc'

function round2(v) {
  const n = Number(v)
  return Math.round((Number.isFinite(n) ? n : 0) * 100) / 100
}

function scaleNutrients(totals, factor) {
  const f = Number(factor) || 1
  return {
    energyKcal: round2((totals.energyKcal || 0) * f),
    proteinG: round2((totals.proteinG || 0) * f),
    fatG: round2((totals.fatG || 0) * f),
    carbG: round2((totals.carbG || 0) * f)
  }
}

function dietDaysWithLines(dietDays) {
  return (dietDays || []).filter((d) => (d.lines || []).length > 0)
}

/** 宣教食谱方案 → 与治疗膳食一致的 dietDays 结构（用于营养素分析） */
export function recipePlanToDietDays(plan) {
  return (plan || []).map((day, idx) => ({
    day: day.day != null ? day.day : idx + 1,
    lines: (day.items || []).map((it) => ({
      productId: it.productId,
      productName: it.productName || it.dish || '-',
      meal: it.meal || '早餐',
      qty: Number(it.qty) || 1,
      unit: it.unit || '份',
      energyKcal: Number(it.energyKcal != null ? it.energyKcal : it.energy) || 0,
      proteinG: Number(it.proteinG != null ? it.proteinG : it.protein) || 0,
      fatG: Number(it.fatG != null ? it.fatG : it.fat) || 0,
      carbG: Number(it.carbG != null ? it.carbG : it.carb) || 0
    }))
  }))
}

export function dietPlanAverageIntake(dietDays) {
  const days = dietDaysWithLines(dietDays)
  if (!days.length) return sumNutrients([])
  let sum = sumNutrients([])
  days.forEach((day) => {
    sum = {
      energyKcal: sum.energyKcal + sumNutrients(day.lines).energyKcal,
      proteinG: sum.proteinG + sumNutrients(day.lines).proteinG,
      fatG: sum.fatG + sumNutrients(day.lines).fatG,
      carbG: sum.carbG + sumNutrients(day.lines).carbG
    }
  })
  return scaleNutrients(sum, 1 / days.length)
}

export function dietDayMealEnergy(lines) {
  const meals = {}
  MEALS_ALL.forEach((m) => { meals[m] = 0 })
  ;(lines || []).forEach((l) => {
    const de = lineNutrients(l).energyKcal
    const meal = l.meal || '早餐'
    meals[meal] = (meals[meal] || 0) + de
  })
  MEALS_ALL.forEach((m) => { meals[m] = round2(meals[m]) })
  return meals
}

export function dietPlanAverageMealEnergy(dietDays) {
  const days = dietDaysWithLines(dietDays)
  const meals = {}
  MEALS_ALL.forEach((m) => { meals[m] = 0 })
  if (!days.length) return meals
  days.forEach((day) => {
    const dayMeals = dietDayMealEnergy(day.lines)
    MEALS_ALL.forEach((m) => { meals[m] += dayMeals[m] || 0 })
  })
  const n = days.length
  MEALS_ALL.forEach((m) => { meals[m] = round2((meals[m] || 0) / n) })
  return meals
}

export function draftLinesIntake(items) {
  const rows = (items || []).map((l) => ({
    energyKcal: l.energyKcal,
    proteinG: l.proteinG,
    fatG: l.fatG,
    carbG: l.carbG,
    qty: (Number(l.qty) || 1) * freqTimes(l.freq)
  }))
  return sumNutrients(rows)
}

function serializeDietLine(l) {
  return {
    productId: l.productId,
    productName: l.productName,
    price: l.price,
    dose: l.dose,
    doseUnit: l.doseUnit,
    freq: l.meal || l.freq,
    usageText: l.usageText,
    qty: Number(l.qty) || 1,
    meal: l.meal || '早餐',
    kind: l.kind || '膳食',
    unit: l.unit || l.doseUnit || '份',
    energyKcal: l.energyKcal,
    proteinG: l.proteinG,
    fatG: l.fatG,
    carbG: l.carbG,
    riskTags: l.riskTags || ''
  }
}

/** 开嘱提交：营养素快照 + 膳食方案 */
export function buildOrderNutrientPayload({ category, items, dietDays }) {
  if (category === '膳食') {
    const days = dietDays || []
    return {
      nutrientSnapshot: dietPlanAverageIntake(days),
      mealEnergy: dietPlanAverageMealEnergy(days),
      dietPlan: days.map((d) => ({
        dateKey: d.dateKey,
        dateLabel: d.dateLabel,
        lines: (d.lines || []).map(serializeDietLine)
      }))
    }
  }
  return {
    nutrientSnapshot: draftLinesIntake(items),
    mealEnergy: null,
    dietPlan: null
  }
}