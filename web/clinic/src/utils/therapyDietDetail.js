/** 膳食医嘱详情表（对齐 1216 getDietDetailDays / renderDietDetailTable） */

const MEAL_ORDER = ['早餐', '早点', '午餐', '午点', '晚餐', '晚点', '加餐']

function parseDateKeyFromUsage(usageText) {
  const m = String(usageText || '').match(/(\d{4}-\d{2}-\d{2})/)
  return m ? m[1] : ''
}

function normalizeDietLine(line) {
  const l = line || {}
  return {
    meal: l.meal || l.freq || '早餐',
    name: l.productName || l.name || '-',
    qty: l.qty != null ? l.qty : 1,
    unit: l.unit || l.doseUnit || '份'
  }
}

function sortDietLinesByMeal(lines) {
  return (lines || []).slice().sort((a, b) => {
    const ia = MEAL_ORDER.indexOf(a.meal || '')
    const ib = MEAL_ORDER.indexOf(b.meal || '')
    return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib)
  })
}

/** @returns {{ dateKey, dateLabel, lines }[]} */
export function getDietDetailDays(order) {
  if (!order) return []
  if (order.dietPlan && order.dietPlan.length) {
    return order.dietPlan.map((d) => ({
      dateKey: d.dateKey || '',
      dateLabel: d.dateLabel || '',
      lines: (d.lines || []).map(normalizeDietLine)
    }))
  }
  const items = order.items || []
  if (!items.length) return []
  const byKey = {}
  const orderKeys = []
  items.forEach((it) => {
    const key = parseDateKeyFromUsage(it.usageText) || '_one'
    if (!byKey[key]) {
      byKey[key] = []
      orderKeys.push(key)
    }
    byKey[key].push(
      normalizeDietLine({
        meal: it.freq,
        productName: it.productName,
        qty: it.qty,
        unit: it.doseUnit || it.unit,
        usageText: it.usageText
      })
    )
  })
  return orderKeys.map((key, i) => ({
    dateKey: key === '_one' ? '' : key,
    dateLabel: key === '_one' ? '' : key,
    lines: byKey[key]
  }))
}

export function countDietDetailDishes(order) {
  return getDietDetailDays(order).reduce((n, d) => n + (d.lines || []).length, 0)
}

export function countDietPlanDays(order) {
  if (!order || order.category !== '膳食') return 0
  if (order.dietPlan && order.dietPlan.length) return order.dietPlan.length
  const days = getDietDetailDays(order)
  return days.length || 0
}

/**
 * @returns {{ showDate, dateRowspan, showMeal, mealRowspan, dateText, meal, name, qty, unit }[]}
 */
export function buildDietDetailTableRows(order, formatOrderedDate) {
  const days = getDietDetailDays(order)
  if (!days.length) return []
  const fmt = formatOrderedDate || ((at) => {
    if (!at) return '-'
    const s = String(at)
    return s.length >= 10 ? s.slice(0, 10) : s
  })
  const fallbackDate = fmt(order && order.orderedAt)
  const rows = []

  days.forEach((day) => {
    const lines = sortDietLinesByMeal(day.lines)
    if (!lines.length) return
    const dateText =
      day.dateKey && day.dateKey !== '-' && day.dateKey !== '_one'
        ? day.dateKey
        : day.dateLabel || fallbackDate || '-'
    const mealGroups = []
    lines.forEach((l) => {
      const meal = l.meal || '-'
      const last = mealGroups[mealGroups.length - 1]
      if (!last || last.meal !== meal) mealGroups.push({ meal, lines: [l] })
      else last.lines.push(l)
    })
    const dayRowspan = lines.length
    let dateWritten = false
    mealGroups.forEach((mg) => {
      const mealRowspan = mg.lines.length
      let mealWritten = false
      mg.lines.forEach((l) => {
        rows.push({
          showDate: !dateWritten,
          dateRowspan: dayRowspan,
          showMeal: !mealWritten,
          mealRowspan,
          dateText,
          meal: mg.meal,
          name: l.name,
          qty: l.qty,
          unit: l.unit
        })
        dateWritten = true
        mealWritten = true
      })
    })
  })
  return rows
}