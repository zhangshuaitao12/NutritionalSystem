/** 宣教结构化方案：对齐原型 mock-edu / patient-edu */

export const RECIPE_MEALS = ['早餐', '早加', '午餐', '午加', '晚餐', '晚加']

export const EXCHANGE_MEAL_SLOTS = ['早餐', '早点', '午餐', '午点', '晚餐', '晚点']

export const FOOD_EXCHANGE_TYPES = [
  {
    key: 'cereal', name: '谷薯类', gPerServing: 25, energy: 90, protein: 2.0, fat: 0.5, carb: 20,
    examples: [
      { name: '大米', amount: '25g', meal: '午餐' },
      { name: '小米', amount: '25g', meal: '早餐' },
      { name: '面粉', amount: '25g', meal: '早餐' },
      { name: '燕麦片', amount: '25g', meal: '早餐' },
      { name: '挂面', amount: '25g', meal: '午餐' },
      { name: '馒头', amount: '35g', meal: '早餐' },
      { name: '土豆', amount: '100g', meal: '午餐' },
      { name: '鲜玉米（带芯）', amount: '200g', meal: '加餐' }
    ]
  },
  {
    key: 'veg', name: '蔬菜类', gPerServing: 500, energy: 90, protein: 5.0, fat: 0, carb: 17,
    examples: [
      { name: '大白菜', amount: '500g', meal: '午餐' },
      { name: '油菜', amount: '500g', meal: '晚餐' },
      { name: '西红柿', amount: '500g', meal: '早餐' },
      { name: '黄瓜', amount: '500g', meal: '加餐' },
      { name: '菠菜', amount: '400g', meal: '晚餐' },
      { name: '胡萝卜', amount: '200g', meal: '午餐' }
    ]
  },
  {
    key: 'fruit', name: '水果类', gPerServing: 200, energy: 90, protein: 1.0, fat: 0, carb: 21,
    examples: [
      { name: '苹果', amount: '200g', meal: '加餐' },
      { name: '猕猴桃', amount: '200g', meal: '早加' },
      { name: '橙子', amount: '200g', meal: '加餐' },
      { name: '梨', amount: '250g', meal: '午加' },
      { name: '香蕉', amount: '150g', meal: '加餐' }
    ]
  },
  {
    key: 'soy', name: '大豆类', gPerServing: 25, energy: 90, protein: 9.0, fat: 4.0, carb: 4,
    examples: [
      { name: '黄豆', amount: '25g', meal: '早餐' },
      { name: '豆腐干', amount: '50g', meal: '午餐' },
      { name: '北豆腐', amount: '100g', meal: '午餐' },
      { name: '南豆腐', amount: '150g', meal: '晚餐' }
    ]
  },
  {
    key: 'dairy', name: '奶类', gPerServing: 160, energy: 90, protein: 5.0, fat: 5.0, carb: 6,
    examples: [
      { name: '牛奶', amount: '160g', meal: '早餐' },
      { name: '无糖酸奶', amount: '130g', meal: '加餐' },
      { name: '奶粉', amount: '20g', meal: '早餐' }
    ]
  },
  {
    key: 'meat', name: '肉蛋类', gPerServing: 50, energy: 90, protein: 9.0, fat: 6.0, carb: 0,
    examples: [
      { name: '瘦猪肉', amount: '60g', meal: '午餐' },
      { name: '鸡肉', amount: '80g', meal: '午餐' },
      { name: '鲫鱼', amount: '150g', meal: '午餐' },
      { name: '鸡蛋（带壳）', amount: '60g（1个）', meal: '早餐' }
    ]
  },
  {
    key: 'nut', name: '坚果类', gPerServing: 10, energy: 90, protein: 4.0, fat: 7.0, carb: 2,
    examples: [
      { name: '核桃仁', amount: '10g', meal: '加餐' },
      { name: '杏仁', amount: '10g', meal: '加餐' },
      { name: '花生仁', amount: '10g', meal: '加餐' }
    ]
  },
  {
    key: 'oil', name: '油脂类', gPerServing: 10, energy: 90, protein: 0, fat: 10.0, carb: 0,
    examples: [
      { name: '烹调油', amount: '10g', meal: '午餐' },
      { name: '花生油', amount: '10g', meal: '晚餐' }
    ]
  }
]

export const PAGODA_PRESETS = [
  {
    id: 'pg-adult',
    name: '成人膳食宝塔（一般人群）',
    ageMin: 18,
    ageMax: 64,
    crowd: '一般人群',
    layers: [
      { name: '盐', detail: '食盐', defValue: 5, rangeMin: 0, rangeMax: 5, unit: 'g', energyPer: 0 },
      { name: '油', detail: '烹调油', defValue: 25, rangeMin: 25, rangeMax: 30, unit: 'g', energyPer: 9 },
      { name: '奶豆坚果', detail: '奶类 / 大豆 / 坚果', defValue: 300, rangeMin: 300, rangeMax: 500, unit: 'g', energyPer: 0.6 },
      { name: '畜禽鱼蛋', detail: '动物性食物', defValue: 120, rangeMin: 120, rangeMax: 200, unit: 'g', energyPer: 1.5 },
      { name: '蔬果', detail: '蔬菜 / 水果', defValue: 500, rangeMin: 500, rangeMax: 850, unit: 'g', energyPer: 0.35 },
      { name: '谷薯', detail: '谷类 / 薯类', defValue: 250, rangeMin: 200, rangeMax: 300, unit: 'g', energyPer: 3.5 },
      { name: '水', detail: '饮水', defValue: 1500, rangeMin: 1500, rangeMax: 1700, unit: 'ml', energyPer: 0 }
    ]
  },
  {
    id: 'pg-elder',
    name: '老年人膳食宝塔',
    ageMin: 65,
    ageMax: 120,
    crowd: '老年人',
    layers: [
      { name: '盐', detail: '食盐', defValue: 5, rangeMin: 0, rangeMax: 5, unit: 'g', energyPer: 0 },
      { name: '油', detail: '烹调油', defValue: 25, rangeMin: 20, rangeMax: 25, unit: 'g', energyPer: 9 },
      { name: '奶豆坚果', detail: '奶类 / 大豆 / 坚果', defValue: 350, rangeMin: 300, rangeMax: 500, unit: 'g', energyPer: 0.6 },
      { name: '畜禽鱼蛋', detail: '动物性食物', defValue: 120, rangeMin: 120, rangeMax: 150, unit: 'g', energyPer: 1.5 },
      { name: '蔬果', detail: '蔬菜 / 水果', defValue: 450, rangeMin: 400, rangeMax: 700, unit: 'g', energyPer: 0.35 },
      { name: '谷薯', detail: '谷类 / 薯类', defValue: 200, rangeMin: 150, rangeMax: 250, unit: 'g', energyPer: 3.5 },
      { name: '水', detail: '饮水', defValue: 1500, rangeMin: 1500, rangeMax: 1700, unit: 'ml', energyPer: 0 }
    ]
  },
  {
    id: 'pg-preg',
    name: '孕中晚期膳食宝塔',
    ageMin: 18,
    ageMax: 45,
    crowd: '孕产妇',
    layers: [
      { name: '盐', detail: '食盐', defValue: 5, rangeMin: 0, rangeMax: 5, unit: 'g', energyPer: 0 },
      { name: '油', detail: '烹调油', defValue: 30, rangeMin: 25, rangeMax: 30, unit: 'g', energyPer: 9 },
      { name: '奶豆坚果', detail: '奶类 / 大豆 / 坚果', defValue: 500, rangeMin: 400, rangeMax: 600, unit: 'g', energyPer: 0.6 },
      { name: '畜禽鱼蛋', detail: '动物性食物', defValue: 200, rangeMin: 150, rangeMax: 250, unit: 'g', energyPer: 1.5 },
      { name: '蔬果', detail: '蔬菜 / 水果', defValue: 700, rangeMin: 600, rangeMax: 900, unit: 'g', energyPer: 0.35 },
      { name: '谷薯', detail: '谷类 / 薯类', defValue: 300, rangeMin: 250, rangeMax: 350, unit: 'g', energyPer: 3.5 },
      { name: '水', detail: '饮水', defValue: 1700, rangeMin: 1500, rangeMax: 2000, unit: 'ml', energyPer: 0 }
    ]
  }
]

function pad2(n) {
  return n < 10 ? '0' + n : '' + n
}

function clone(obj) {
  return JSON.parse(JSON.stringify(obj))
}

export function isStructuredEduType(type) {
  return type === 'recipe' || type === 'exchange' || type === 'pagoda'
}

export function emptyRecipeDays(n, startIso) {
  const count = Math.max(1, Math.min(30, Number(n) || 1))
  let start = startIso ? new Date(startIso) : new Date()
  if (isNaN(start.getTime())) start = new Date()
  start.setHours(0, 0, 0, 0)
  const days = []
  for (let i = 0; i < count; i++) {
    const d = new Date(start.getTime() + i * 86400000)
    days.push({
      day: i + 1,
      dateKey: d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()),
      dateLabel: String(d.getFullYear()).slice(2) + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()),
      items: []
    })
  }
  return days
}

export function resizeRecipePlan(plan, dayCount, startIso) {
  const keep = (plan || []).map((d) => d.items || [])
  const next = emptyRecipeDays(dayCount, startIso || (plan && plan[0] && plan[0].dateKey))
  for (let i = 0; i < next.length && i < keep.length; i++) {
    next[i].items = keep[i]
  }
  return next
}

export function recipeItemCount(plan) {
  return (plan || []).reduce((s, d) => s + ((d.items && d.items.length) || 0), 0)
}

export function sumPlanNutrients(plan) {
  const tot = { energy: 0, protein: 0, fat: 0, carb: 0 }
  ;(plan || []).forEach((day) => {
    ;(day.items || []).forEach((it) => {
      const q = Number(it.qty) || 1
      tot.energy += (Number(it.energy) || 0) * q
      tot.protein += (Number(it.protein) || 0) * q
      tot.fat += (Number(it.fat) || 0) * q
      tot.carb += (Number(it.carb) || 0) * q
    })
  })
  return {
    energy: Math.round(tot.energy),
    protein: +tot.protein.toFixed(1),
    fat: +tot.fat.toFixed(1),
    carb: +tot.carb.toFixed(1)
  }
}

export { generateSmartRecipe } from '@/utils/smartRecipeGenerator'

export function validateExchangeRatios(proteinPct, fatPct, carbPct) {
  const p = Number(proteinPct)
  const f = Number(fatPct)
  const c = Number(carbPct)
  if (![p, f, c].every((n) => isFinite(n))) return { ok: false, message: '请填写有效的供能比' }
  if (p < 0 || f < 0 || c < 0) return { ok: false, message: '供能比不能为负数' }
  const sum = +(p + f + c).toFixed(2)
  if (Math.abs(sum - 100) > 1) {
    return { ok: false, message: '供能比合计须为 100%（当前 ' + sum + '%）' }
  }
  return { ok: true, sum }
}

/** 对齐原型 normalizeExchangeRatioState：合计偏离 100% 时优先修正碳水 */
export function normalizeExchangeRatios(proteinPct, fatPct, carbPct) {
  let p = Number(proteinPct)
  let f = Number(fatPct)
  let c = Number(carbPct)
  if (!isFinite(p) || p < 0) p = 15
  if (!isFinite(f) || f < 0) f = 25
  if (!isFinite(c) || c < 0) c = 60
  let sum = +(p + f + c).toFixed(2)
  if (Math.abs(sum - 100) > 1) {
    c = Math.max(0, +(100 - p - f).toFixed(1))
    sum = +(p + f + c).toFixed(2)
    if (Math.abs(sum - 100) > 1) {
      p = 15
      f = 25
      c = 60
    }
  }
  return { protein: p, fat: f, carb: c }
}

export function exchangeActualRatios(totals) {
  const e = Number(totals && totals.energy) || 0
  if (e <= 0) return { protein: 0, fat: 0, carb: 0 }
  return {
    protein: +((((Number(totals.protein) || 0) * 4) / e) * 100).toFixed(1),
    fat: +((((Number(totals.fat) || 0) * 9) / e) * 100).toFixed(1),
    carb: +((((Number(totals.carb) || 0) * 4) / e) * 100).toFixed(1)
  }
}

function recalcPortionRow(row) {
  const t = FOOD_EXCHANGE_TYPES.find((x) => x.key === row.key)
  const servings = Math.max(0, Number(row.servings) || 0)
  if (!t) return row
  return Object.assign({}, row, {
    servings,
    energy: +(servings * t.energy).toFixed(0),
    protein: +(servings * t.protein).toFixed(1),
    fat: +(servings * t.fat).toFixed(1),
    carb: +(servings * t.carb).toFixed(1)
  })
}

export function calcExchangePortions(kcal, proteinPct, fatPct, carbPct) {
  const energy = Number(kcal) || 1800
  let pPct = Number(proteinPct)
  let fPct = Number(fatPct)
  let cPct = Number(carbPct)
  if (!isFinite(pPct)) pPct = 15
  if (!isFinite(fPct)) fPct = 25
  if (!isFinite(cPct)) cPct = 60
  const pRatio = pPct / 100
  const fRatio = fPct / 100
  const cRatio = cPct / 100
  const totalServings = Math.max(8, Math.round(energy / 90))
  const base = { cereal: 0.28, veg: 0.1, fruit: 0.1, soy: 0.08, dairy: 0.1, meat: 0.18, nut: 0.06, oil: 0.1 }
  const dp = pRatio - 0.15
  const df = fRatio - 0.25
  const dc = cRatio - 0.6
  const raw = {
    cereal: base.cereal - dp * 0.4 + dc * 0.5 - df * 0.15,
    veg: base.veg,
    fruit: base.fruit + dc * 0.25,
    soy: base.soy + dp * 0.35,
    dairy: base.dairy + dp * 0.3,
    meat: base.meat + dp * 0.7 + df * 0.2 - dc * 0.35,
    nut: base.nut + df * 0.25,
    oil: base.oil + df * 0.55 - dc * 0.2
  }
  const keys = Object.keys(raw)
  keys.forEach((k) => { raw[k] = Math.max(0.02, raw[k]) })
  const rawSum = keys.reduce((s, k) => s + raw[k], 0)
  const weights = {}
  keys.forEach((k) => { weights[k] = raw[k] / rawSum })

  let rows = FOOD_EXCHANGE_TYPES.map((t) => {
    const servings = Math.max(0, Math.round(totalServings * (weights[t.key] || 0.1)))
    return {
      key: t.key,
      name: t.name,
      servings,
      gPerServing: t.gPerServing,
      energy: +(servings * t.energy).toFixed(0),
      protein: +(servings * t.protein).toFixed(1),
      fat: +(servings * t.fat).toFixed(1),
      carb: +(servings * t.carb).toFixed(1)
    }
  })
  const allocated = rows.reduce((s, r) => s + r.servings, 0)
  const diff = totalServings - allocated
  if (diff !== 0) {
    const cereal = rows.find((r) => r.key === 'cereal')
    if (cereal) {
      cereal.servings = Math.max(0, cereal.servings + diff)
      Object.assign(cereal, recalcPortionRow(cereal))
    }
  }
  const totals = {
    energy: rows.reduce((s, r) => s + r.energy, 0),
    protein: +rows.reduce((s, r) => s + r.protein, 0).toFixed(1),
    fat: +rows.reduce((s, r) => s + r.fat, 0).toFixed(1),
    carb: +rows.reduce((s, r) => s + r.carb, 0).toFixed(1)
  }
  return {
    targetKcal: energy,
    totalServings,
    ratios: { protein: pPct, fat: fPct, carb: cPct },
    targetGrams: {
      protein: +((energy * pRatio) / 4).toFixed(1),
      fat: +((energy * fRatio) / 9).toFixed(1),
      carb: +((energy * cRatio) / 4).toFixed(1)
    },
    rows,
    totals,
    actualRatios: exchangeActualRatios(totals)
  }
}

export function updateExchangePortionServings(portions, idx, servings) {
  if (!portions || !portions.rows || !portions.rows[idx]) return portions
  const rows = portions.rows.slice()
  rows[idx] = recalcPortionRow(Object.assign({}, rows[idx], { servings: Number(servings) || 0 }))
  const totals = {
    energy: rows.reduce((s, r) => s + r.energy, 0),
    protein: +rows.reduce((s, r) => s + r.protein, 0).toFixed(1),
    fat: +rows.reduce((s, r) => s + r.fat, 0).toFixed(1),
    carb: +rows.reduce((s, r) => s + r.carb, 0).toFixed(1)
  }
  return Object.assign({}, portions, {
    rows,
    totals,
    actualRatios: exchangeActualRatios(totals),
    totalServings: rows.reduce((s, r) => s + (Number(r.servings) || 0), 0)
  })
}

function mapExchangeMealSlot(meal) {
  const m = String(meal || '')
  if (m === '早加') return '早点'
  if (m === '午加') return '午点'
  if (m === '晚加') return '晚点'
  if (m === '加餐') return '早点'
  if (m === '正餐') return '午餐'
  if (EXCHANGE_MEAL_SLOTS.indexOf(m) >= 0) return m
  return '午餐'
}

export function hasExchangePlan(plan) {
  return !!(plan && Array.isArray(plan.rows) && plan.rows.length)
}

export function buildExchangeMealList(portionRows) {
  const typeMap = {}
  FOOD_EXCHANGE_TYPES.forEach((t) => { typeMap[t.key] = t })
  const rows = []
  const guides = []
  ;(portionRows || []).forEach((r) => {
    const daily = Math.max(0, Number(r.servings) || 0)
    if (!daily) return
    const type = typeMap[r.key]
    const examples = (type && type.examples && type.examples.length
      ? type.examples
      : [{ name: r.name, amount: '1份', meal: '午餐' }]).slice()
    guides.push({
      typeKey: r.key,
      typeName: r.name,
      gPerServing: type ? type.gPerServing : null,
      energy: type ? type.energy : 90,
      protein: type ? type.protein : 0,
      fat: type ? type.fat : 0,
      carb: type ? type.carb : 0,
      foods: examples.map((s) => ({ name: s.name, amount: s.amount }))
    })
    const slotSet = {}
    examples.forEach((s) => { slotSet[mapExchangeMealSlot(s.meal)] = true })
    let slots = EXCHANGE_MEAL_SLOTS.filter((m) => slotSet[m])
    if (!slots.length) slots = ['午餐']
    const alloc = {}
    EXCHANGE_MEAL_SLOTS.forEach((m) => { alloc[m] = 0 })
    const base = Math.floor(daily / slots.length)
    const rem = daily - base * slots.length
    slots.forEach((meal, idx) => { alloc[meal] = base + (idx < rem ? 1 : 0) })
    rows.push({ typeKey: r.key, typeName: r.name, daily, meals: alloc })
  })
  return { mealSlots: EXCHANGE_MEAL_SLOTS.slice(), rows, guides }
}

export function normalizeExchangeMeals(plan) {
  if (!plan) return null
  if (hasExchangePlan(plan)) {
    return {
      mealSlots: (plan.mealSlots && plan.mealSlots.length ? plan.mealSlots : EXCHANGE_MEAL_SLOTS).slice(),
      rows: plan.rows,
      guides: plan.guides || []
    }
  }
  return null
}

export function clonePagoda(presetId) {
  const preset = PAGODA_PRESETS.find((p) => p.id === presetId) || PAGODA_PRESETS[0]
  return {
    id: preset.id,
    name: preset.name,
    crowd: preset.crowd,
    ageMin: preset.ageMin,
    ageMax: preset.ageMax,
    layers: clone(preset.layers || [])
  }
}

export function getPagodaById(id) {
  const p = PAGODA_PRESETS.find((x) => x.id === id)
  return p ? clone(p) : null
}

export function serializeRecipeContent(days) {
  const blocks = []
  ;(days || []).forEach((day) => {
    const items = day.items || day.lines || []
    if (!items.length) return
    blocks.push('【第' + day.day + '天 ' + (day.dateKey || day.dateLabel || '') + '】')
    items.forEach((l) => {
      blocks.push('- ' + (l.meal || '餐次') + ' · ' + (l.productName || l.dish || '') + ' × ' + (l.qty || 1) + (l.unit || '份'))
    })
  })
  return blocks.join('\n') || ''
}

export function serializeExchangeContent(meals, portions) {
  const lines = ['【食物交换份方案】']
  if (portions) {
    lines.push('目标热量 ' + (portions.targetKcal || '-') + ' kcal'
      + ' · 供能比 P' + ((portions.ratios && portions.ratios.protein) || '-') + '% / F'
      + ((portions.ratios && portions.ratios.fat) || '-') + '% / C'
      + ((portions.ratios && portions.ratios.carb) || '-') + '%')
    if (portions.totals) {
      lines.push('合计能量 ' + portions.totals.energy + ' kcal'
        + ' · 蛋白 ' + portions.totals.protein + 'g'
        + ' · 脂肪 ' + portions.totals.fat + 'g'
        + ' · 碳水 ' + portions.totals.carb + 'g')
    }
  }
  const plan = normalizeExchangeMeals(meals)
  if (plan && plan.rows) {
    lines.push('—— 餐次分配 ——')
    plan.rows.forEach((r) => {
      const mealParts = (plan.mealSlots || EXCHANGE_MEAL_SLOTS)
        .map((m) => m + ((r.meals && r.meals[m]) || 0) + '份')
        .join(' / ')
      lines.push('- ' + r.typeName + '：全日 ' + (r.daily || 0) + ' 份（' + mealParts + '）')
    })
  }
  return lines.join('\n')
}

export function serializePagodaContent(pagoda) {
  if (!pagoda) return ''
  const lines = ['【' + (pagoda.name || '膳食宝塔') + '】']
  if (pagoda.crowd) lines.push('适用：' + pagoda.crowd)
  if (pagoda.levels && pagoda.levels.length) {
    pagoda.levels.forEach((lv) => {
      ;(lv.items || []).forEach((it) => {
        lines.push(
          '- ' + (lv.label || '') + ' / ' + (it.name || '')
            + '：建议 ' + (it.suggest != null ? it.suggest : '-') + (it.unit || '克')
            + '（' + (it.rangeLabel || '-') + '）'
        )
      })
    })
    return lines.join('\n')
  }
  ;(pagoda.layers || []).forEach((l) => {
    lines.push('- ' + l.name + '（' + (l.detail || '') + '）：建议 ' + l.defValue + l.unit
      + '（范围 ' + l.rangeMin + '–' + l.rangeMax + l.unit + '）'
      + (l.energyPer != null ? ' · 能量系数 ' + l.energyPer + ' kcal' : ''))
  })
  return lines.join('\n')
}

function stripHtml(html) {
  return String(html || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()
}

export function serializeExerciseContent(items, weightKg) {
  const lines = ['体重：' + (weightKg != null ? weightKg : '-') + ' kg']
  ;(items || []).forEach((it) => {
    const mins = it.durationMin != null ? it.durationMin : it.duration
    lines.push(
      '- ' + (it.name || '') + ' · MET ' + (it.met != null ? it.met : '-')
        + ' · ' + (it.freqCount || '-') + ' 次 · ' + (mins || '-') + ' min/次 · 单次 ' + (it.kcal != null ? it.kcal : '-') + ' kcal'
    )
  })
  return lines.join('\n')
}

/** 提交时写入 content：结构化 JSON（含可读 text 兜底） */
export function packEduContent(kind, payload) {
  const base = { __eduStruct: 1, kind: kind }
  if (kind === 'edu') {
    const html = (payload && payload.html) || ''
    return JSON.stringify(Object.assign({}, base, {
      html,
      text: stripHtml(html)
    }))
  }
  if (kind === 'exercise') {
    const items = (payload && payload.items) || []
    const weightKg = payload && payload.weightKg
    return JSON.stringify(Object.assign({}, base, {
      items,
      weightKg,
      text: serializeExerciseContent(items, weightKg)
    }))
  }
  if (kind === 'recipe') {
    const plan = (payload && payload.plan) || []
    return JSON.stringify(Object.assign({}, base, {
      plan,
      text: serializeRecipeContent(plan)
    }))
  }
  if (kind === 'exchange') {
    const meals = (payload && payload.meals) || null
    const portions = (payload && payload.portions) || null
    return JSON.stringify(Object.assign({}, base, {
      meals,
      portions,
      exchKcal: payload && payload.exchKcal,
      text: serializeExchangeContent(meals, portions)
    }))
  }
  if (kind === 'pagoda') {
    const levels = (payload && payload.levels) || null
    const pagodaId = payload && payload.pagodaId
    const name = payload && payload.name
    const crowd = payload && payload.crowd
    const legacy = (payload && payload.pagoda) || null
    if (levels && levels.length) {
      return JSON.stringify(Object.assign({}, base, {
        pagodaId,
        levels,
        name,
        crowd,
        text: serializePagodaContent({ name, crowd, levels })
      }))
    }
    return JSON.stringify(Object.assign({}, base, {
      pagoda: legacy,
      text: serializePagodaContent(legacy)
    }))
  }
  return (payload && payload.text) || ''
}

/** 解析宣教 content；非结构化返回 { kind:'plain', text } */
export function parseEduContent(content, eduType) {
  const raw = content == null ? '' : String(content)
  if (!raw) return { kind: 'plain', text: '' }
  const trimmed = raw.trim()
  if (trimmed.charAt(0) === '{') {
    try {
      const obj = JSON.parse(trimmed)
      if (obj && obj.__eduStruct === 1 && obj.kind) {
        return {
          kind: obj.kind,
          text: obj.text || '',
          html: obj.html || '',
          plan: obj.plan || [],
          meals: normalizeExchangeMeals(obj.meals),
          portions: obj.portions || null,
          exchKcal: obj.exchKcal,
          pagoda: obj.pagoda || null,
          pagodaId: obj.pagodaId,
          levels: obj.levels || null,
          name: obj.name,
          crowd: obj.crowd,
          items: obj.items || [],
          weightKg: obj.weightKg
        }
      }
    } catch (e) { /* fall through */ }
  }
  // 旧数据 / 运动指导等：纯文本
  return { kind: 'plain', text: raw, plan: [], meals: null, portions: null, pagoda: null }
}

export function displayEduText(content, eduType) {
  const parsed = parseEduContent(content, eduType)
  return parsed.text || (typeof content === 'string' ? content : '') || '-'
}
