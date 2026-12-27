import { lineNutrients, sumNutrients } from '@/utils/nutrientTotals'
import { MICRO_FIELDS } from '@/utils/nutritionSettingFields'

export const MEALS_ALL = ['早餐', '早点', '午餐', '午点', '晚餐', '晚点', '随医嘱']

function unitDisplay(u) {
  return String(u || '').replace(/\/d$/, '')
}

/** 与 1216 mock-therapy NUTRIENT_KEYS / patient-therapy ANALYSIS_ROWS 一致 */
export const NUTRIENT_KEYS = [
  'energy', 'protein', 'fat', 'carb',
  'na', 'k', 'ca', 'mg', 'p', 'cl',
  'fe', 'zn', 'cu', 'mn', 'i', 'se', 'mo', 'f', 'cr',
  'va', 'vd', 've', 'vk', 'vb1', 'vb2', 'vb6', 'vb12', 'vc',
  'niacin', 'pantothenic', 'folate', 'biotin', 'choline',
  'fiber', 'fiberSoluble', 'fiberInsoluble'
]

export const ANALYSIS_ROW_DEFS = [
  { key: 'energy', name: '热量', unit: 'kcal', cat: '热能及三大营养素' },
  { key: 'protein', name: '蛋白质', unit: 'g', cat: '热能及三大营养素' },
  { key: 'fat', name: '脂肪', unit: 'g', cat: '热能及三大营养素' },
  { key: 'carb', name: '碳水化合物', unit: 'g', cat: '热能及三大营养素' }
].concat(
  MICRO_FIELDS.map((f) => ({
    key: f.key,
    name: f.label,
    unit: unitDisplay(f.unit),
    cat: f.group
  }))
)

function num(v) {
  const n = Number(v)
  return Number.isFinite(n) ? n : 0
}

function round2(v) {
  return Math.round(num(v) * 100) / 100
}

function emptyNutrients() {
  const o = {}
  NUTRIENT_KEYS.forEach((k) => { o[k] = 0 })
  return o
}

/** 兼容 energyKcal / 设定 targets / 订单 nutrientSnapshot */
export function normalizeNutrientMap(raw) {
  const o = emptyNutrients()
  if (!raw || typeof raw !== 'object') return o
  if (raw.energy != null || raw.energyKcal != null) {
    o.energy = num(raw.energy != null ? raw.energy : raw.energyKcal)
  }
  if (raw.protein != null || raw.proteinG != null) {
    o.protein = num(raw.protein != null ? raw.protein : raw.proteinG)
  }
  if (raw.fat != null || raw.fatG != null) {
    o.fat = num(raw.fat != null ? raw.fat : raw.fatG)
  }
  if (raw.carb != null || raw.carbG != null) {
    o.carb = num(raw.carb != null ? raw.carb : raw.carbG)
  }
  NUTRIENT_KEYS.forEach((k) => {
    if (['energy', 'protein', 'fat', 'carb'].indexOf(k) >= 0) return
    if (raw[k] != null && raw[k] !== '') o[k] = num(raw[k])
  })
  return o
}

export function channelFromCategory(cat) {
  const c = String(cat || '').trim()
  if (c === '肠外') return 'parenteral'
  if (c === '膳食') return 'diet'
  if (c === '服务项目') return 'other'
  return 'enteral'
}

export function typeChannelLabel(channel) {
  if (channel === 'parenteral') return '肠外'
  if (channel === 'diet') return '膳食'
  if (channel === 'enteral') return '肠内'
  return '肠内'
}

function itemNutrients(item) {
  const n = lineNutrients(item)
  return normalizeNutrientMap({
    energyKcal: n.energyKcal,
    proteinG: n.proteinG,
    fatG: n.fatG,
    carbG: n.carbG,
    ...item
  })
}

function mergeNutrients(a, b) {
  const out = emptyNutrients()
  NUTRIENT_KEYS.forEach((k) => {
    out[k] = round2(num(a[k]) + num(b[k]))
  })
  return out
}

function hasAnyNutrient(n) {
  return NUTRIENT_KEYS.some((k) => num(n[k]) > 0)
}

function nutrientsFromOrder(order) {
  if (!order) return emptyNutrients()
  const snap = order.nutrientSnapshot
  const fromSnap = normalizeNutrientMap(snap)
  if (snap && hasAnyNutrient(fromSnap)) {
    return fromSnap
  }
  let acc = emptyNutrients()
  ;(order.items || []).forEach((it) => {
    const n = itemNutrients(it)
    if (!hasAnyNutrient(n)) return
    acc = mergeNutrients(acc, n)
  })
  return acc
}

export function aggregateActiveOrders(orders, options) {
  const opts = options || {}
  const excludeId = opts.excludeOrderId
  const result = {
    enteral: emptyNutrients(),
    parenteral: emptyNutrients(),
    diet: emptyNutrients(),
    total: emptyNutrients(),
    has: { enteral: false, parenteral: false, diet: false }
  }
  ;(orders || []).forEach((order) => {
    if (order.status === 'void' || order.status === 'stopped' || order.status === 'draft') return
    if (excludeId && order.id === excludeId) return
    const ch = channelFromCategory(order.category)
    if (ch === 'other') return
    const n = nutrientsFromOrder(order)
    if (!hasAnyNutrient(n)) return
    result[ch] = mergeNutrients(result[ch], n)
    result.has[ch] = true
  })
  result.total = mergeNutrients(
    mergeNutrients(result.enteral, result.parenteral),
    result.diet
  )
  return result
}

function draftNutrients(items) {
  return normalizeNutrientMap(sumNutrients(items || []))
}

function toAnalysisIntake(totals) {
  return normalizeNutrientMap(totals)
}

export function settingDeviation(setting) {
  const params = (setting && setting.params) || {}
  let d = params.deviation != null ? num(params.deviation) : NaN
  if (!Number.isFinite(d)) {
    d = setting && setting.deviationPct != null ? num(setting.deviationPct) : 10
  }
  return d / 100
}

/** 与 1216 mock：占比优先读 params，再读设定表字段 */
function channelRatioPct(setting, channel) {
  const params = (setting && setting.params) || {}
  let ratioPct
  if (channel === 'parenteral') {
    ratioPct = params.parenteralRatio != null ? params.parenteralRatio : setting && setting.parenteralRatio
  } else if (channel === 'diet') {
    ratioPct = params.dietRatio != null ? params.dietRatio : setting && setting.dietRatio
  } else {
    ratioPct = params.enteralRatio != null ? params.enteralRatio : setting && setting.enteralRatio
  }
  let ratio = Number(ratioPct)
  if (!(ratio > 0)) {
    if (channel === 'enteral' || channel === 'diet' || channel === 'parenteral') ratio = 100
    else ratio = 0
  }
  return ratio
}

function targetsMapFromSetting(setting) {
  const o = emptyNutrients()
  if (!setting) return o
  const t = setting.targets && typeof setting.targets === 'object' ? setting.targets : {}
  o.energy = num(t.energy != null ? t.energy : setting.energyKcal)
  o.protein = num(t.protein != null ? t.protein : setting.proteinG)
  o.fat = num(t.fat != null ? t.fat : setting.fatG)
  o.carb = num(t.carb != null ? t.carb : setting.carbG)
  NUTRIENT_KEYS.forEach((k) => {
    if (['energy', 'protein', 'fat', 'carb'].indexOf(k) >= 0) return
    if (t[k] != null && t[k] !== '') o[k] = num(t[k])
  })
  return o
}

function scaleTargetIntake(base, ratio) {
  const o = emptyNutrients()
  const r = Number(ratio)
  if (!(r > 0)) return o
  NUTRIENT_KEYS.forEach((k) => {
    o[k] = round2(num(base[k]) * r)
  })
  return o
}

function enteralTargetsFromSetting(setting) {
  if (!setting) return null
  const p = setting.params || {}
  const raw = setting.enteralTargets || p.enteralTargets
  if (!raw || typeof raw !== 'object') return null
  return normalizeNutrientMap(raw)
}

export function fullTargets(setting) {
  return targetsMapFromSetting(setting)
}

export function dietTargets(setting) {
  const t = typeTargets(setting, 'diet')
  if (num(t.energy) > 0) return t
  return fullTargets(setting)
}

export function typeTargets(setting, channel) {
  const full = fullTargets(setting)
  if (channel === 'other') return emptyNutrients()
  const ratio = channelRatioPct(setting, channel)
  return scaleTargetIntake(full, ratio / 100)
}

function distributeMealEnergy(item, mealMap) {
  const e = num(lineNutrients(item).energyKcal)
  if (e <= 0) return
  const meals = (item.meals && item.meals.length) ? item.meals : ['随医嘱']
  const share = e / meals.length
  meals.forEach((m) => {
    const key = MEALS_ALL.indexOf(m) >= 0 ? m : '随医嘱'
    mealMap[key] = round2(num(mealMap[key]) + share)
  })
}

export function aggregateMealMap(orders, options) {
  const opts = options || {}
  const filter = opts.channelFilter || 'all'
  const excludeId = opts.excludeOrderId
  const map = {}
  MEALS_ALL.forEach((m) => { map[m] = 0 })
  ;(orders || []).forEach((order) => {
    if (order.status === 'void' || order.status === 'stopped' || order.status === 'draft') return
    if (excludeId && order.id === excludeId) return
    const ch = channelFromCategory(order.category)
    if (ch === 'other') return
    if (filter !== 'all' && filter !== ch) return
    if (ch === 'diet' && order.mealEnergy && typeof order.mealEnergy === 'object') {
      MEALS_ALL.forEach((m) => {
        const v = num(order.mealEnergy[m])
        if (v > 0) map[m] = round2(num(map[m]) + v)
      })
      return
    }
    ;(order.items || []).forEach((it) => distributeMealEnergy(it, map))
  })
  if (opts.mergeDraft) {
    const dch = opts.draftChannel
    if (filter === 'all' || filter === dch) {
      if (opts.draftMealEnergy && typeof opts.draftMealEnergy === 'object') {
        MEALS_ALL.forEach((m) => {
          const v = num(opts.draftMealEnergy[m])
          if (v > 0) map[m] = round2(num(map[m]) + v)
        })
      } else if (opts.draftItems && opts.draftItems.length) {
        opts.draftItems.forEach((it) => distributeMealEnergy(it, map))
      }
    }
  }
  return map
}

export function draftMealMap(items) {
  const map = {}
  MEALS_ALL.forEach((m) => { map[m] = 0 })
  ;(items || []).forEach((it) => distributeMealEnergy(it, map))
  return map
}

export function intakeMark(got, set, deviation) {
  if (set <= 0) return { cls: '', arrow: '' }
  const high = set * (1 + deviation)
  const low = set * (1 - deviation)
  if (got > high) return { cls: 'is-high', arrow: '↑' }
  if (got < low) return { cls: 'is-low', arrow: '↓' }
  return { cls: 'is-ok', arrow: '' }
}

export function gapClass(remain) {
  if (remain > 0) return 'is-low'
  if (remain < 0) return 'is-high'
  return ''
}

export function fmtNum(v) {
  const n = num(v)
  if (Math.abs(n - Math.round(n)) < 0.001) return String(Math.round(n))
  return String(round2(n))
}

function mealMapFromObject(src) {
  const map = {}
  MEALS_ALL.forEach((m) => { map[m] = 0 })
  if (!src || typeof src !== 'object') return map
  MEALS_ALL.forEach((m) => {
    map[m] = round2(num(src[m]))
  })
  return map
}

/** @param opts {{ orders, setting, scope, channel, fromCreate, draftItems, draftChannel, editingOrderId, draftNutrientSnapshot?, draftMealEnergy? }} */
export function buildAnalysisContext(opts) {
  const scopeRaw = opts.scope || 'all'
  const scope = scopeRaw === 'overall' ? 'all' : scopeRaw
  const channel = opts.channel || 'enteral'
  const typeLabel = typeChannelLabel(channel)
  const deviation = settingDeviation(opts.setting)
  const full = fullTargets(opts.setting)
  const chTargets =
    channel === 'diet' ? dietTargets(opts.setting) : typeTargets(opts.setting, channel)
  const draft = opts.draftNutrientSnapshot
    ? toAnalysisIntake(opts.draftNutrientSnapshot)
    : toAnalysisIntake(draftNutrients(opts.draftItems))
  const mergeDraft = opts.fromCreate && (
    (opts.draftItems || []).length > 0 || hasAnyNutrient(draft)
  )
  const agg = aggregateActiveOrders(opts.orders, { excludeOrderId: opts.editingOrderId })

  let typeIntake = agg[channel] || emptyNutrients()
  if (mergeDraft && opts.draftChannel === channel) {
    typeIntake = mergeNutrients(typeIntake, draft)
  }

  const overall = {
    enteral: { ...agg.enteral },
    parenteral: { ...agg.parenteral },
    diet: { ...agg.diet },
    total: { ...agg.total },
    has: { ...agg.has }
  }
  if (mergeDraft) {
    const dch = opts.draftChannel
    if (dch === 'enteral') {
      overall.enteral = mergeNutrients(overall.enteral, draft)
      overall.has.enteral = true
    } else if (dch === 'parenteral') {
      overall.parenteral = mergeNutrients(overall.parenteral, draft)
      overall.has.parenteral = true
    } else if (dch === 'diet') {
      overall.diet = mergeNutrients(overall.diet, draft)
      overall.has.diet = true
    }
    overall.total = mergeNutrients(
      mergeNutrients(overall.enteral, overall.parenteral),
      overall.diet
    )
  }

  let intake
  let targets
  if (scope === 'rx') {
    intake = draft
    targets = chTargets
  } else if (scope === 'all') {
    intake = overall.total
    targets = full
  } else {
    intake = typeIntake
    targets = chTargets
  }

  let mealMap
  if (scope === 'rx') {
    mealMap = opts.draftMealEnergy
      ? mealMapFromObject(opts.draftMealEnergy)
      : draftMealMap(opts.draftItems)
  } else {
    const filter = scope === 'all' ? 'all' : channel
    mealMap = aggregateMealMap(opts.orders, {
      channelFilter: filter,
      excludeOrderId: opts.editingOrderId,
      draftItems: opts.draftItems,
      draftMealEnergy: opts.draftMealEnergy,
      draftChannel: opts.draftChannel,
      mergeDraft: mergeDraft && (scope === 'type' || scope === 'all')
    })
  }

  return {
    scope,
    channel,
    typeLabel,
    deviation,
    fullTargets: full,
    chTargets,
    targets,
    intake,
    overall,
    mealMap
  }
}

export function buildDetailTableRows(ctx, scopeOverride) {
  const groups = {}
  ANALYSIS_ROW_DEFS.forEach((row) => {
    if (!groups[row.cat]) groups[row.cat] = []
    groups[row.cat].push(row)
  })
  const rows = []
  const rawScope = scopeOverride != null ? scopeOverride : ctx.scope
  const scope = rawScope === 'overall' ? 'all' : rawScope
  const dev = ctx.deviation
  const fullT = ctx.fullTargets || {}
  const chT = ctx.chTargets || {}

  Object.keys(groups).forEach((cat) => {
    const list = groups[cat]
    list.forEach((row, i) => {
      if (scope === 'all') {
        const set = num(fullT[row.key] != null ? fullT[row.key] : ctx.targets[row.key])
        const en = num(ctx.overall.enteral[row.key])
        const pn = num(ctx.overall.parenteral[row.key])
        const di = num(ctx.overall.diet[row.key])
        const got = num(ctx.overall.total[row.key])
        const low = round2(set * (1 - dev))
        const high = round2(set * (1 + dev))
        const remain = round2(set - got)
        const mark = intakeMark(got, set, dev)
        rows.push({
          cat,
          catRowspan: i === 0 ? list.length : 0,
          name: row.name + '(' + row.unit + ')',
          mode: 'overall',
          en: ctx.overall.has.enteral ? fmtNum(en) : '-',
          pn: ctx.overall.has.parenteral ? fmtNum(pn) : '-',
          di: ctx.overall.has.diet ? fmtNum(di) : '-',
          got: fmtNum(got),
          gotMark: mark,
          set: fmtNum(set),
          range: set > 0 ? low + ' ~ ' + high : '-',
          remain: fmtNum(remain),
          remainCls: gapClass(remain)
        })
      } else {
        const got = num(ctx.intake[row.key])
        const set = num(chT[row.key] != null ? chT[row.key] : ctx.targets[row.key])
        const low = round2(set * (1 - dev))
        const high = round2(set * (1 + dev))
        const remain = round2(set - got)
        const mark = intakeMark(got, set, dev)
        rows.push({
          cat,
          catRowspan: i === 0 ? list.length : 0,
          name: row.name + '(' + row.unit + ')',
          mode: 'type',
          got: fmtNum(got),
          gotMark: mark,
          set: fmtNum(set),
          range: set > 0 ? low + ' ~ ' + high : '-',
          remain: fmtNum(remain),
          remainCls: gapClass(remain)
        })
      }
    })
  })
  return rows
}

export function macroEnergyShare(intake) {
  const pG = num(intake.protein)
  const fG = num(intake.fat)
  const cG = num(intake.carb)
  const proteinKcal = pG * 4
  const fatKcal = fG * 9
  const carbKcal = cG * 4
  const sum = proteinKcal + fatKcal + carbKcal
  if (sum <= 0) {
    return { protein: 0, fat: 0, carb: 0, proteinKcal: 0, fatKcal: 0, carbKcal: 0, total: 0 }
  }
  return {
    protein: round2((proteinKcal * 100) / sum),
    fat: round2((fatKcal * 100) / sum),
    carb: round2((carbKcal * 100) / sum),
    proteinKcal: round2(proteinKcal),
    fatKcal: round2(fatKcal),
    carbKcal: round2(carbKcal),
    total: round2(sum)
  }
}

export function normalizeAnalysisScope(scopeKey) {
  if (scopeKey === 'overall') return 'all'
  return scopeKey || 'all'
}

function cloneNutrients(n) {
  const o = emptyNutrients()
  if (!n || typeof n !== 'object') return o
  NUTRIENT_KEYS.forEach((k) => { o[k] = num(n[k]) })
  return o
}

/** 占比 / 餐次：按当前维度取摄入（与 1216 anaMacroIntakeCol + intake 分支一致） */
export function intakeByAnalysisScope(ctx, scopeKey) {
  const scope = normalizeAnalysisScope(scopeKey != null ? scopeKey : (ctx && ctx.scope))
  if (!ctx) return emptyNutrients()
  if (scope === 'rx') {
    return cloneNutrients(ctx.intake)
  }
  if (scope === 'all') {
    return cloneNutrients((ctx.overall && ctx.overall.total) || ctx.intake)
  }
  const ch = ctx.channel || 'enteral'
  if (ctx.overall && ctx.overall[ch]) {
    return cloneNutrients(ctx.overall[ch])
  }
  return cloneNutrients(ctx.intake)
}

/**
 * 餐次能量：按维度筛选通道（整体=all；类型=当前通道）
 * @param opts 与 buildAnalysisContext 中餐次聚合一致
 */
export function mealMapByAnalysisScope(ctx, scopeKey, orders, opts) {
  const scope = normalizeAnalysisScope(scopeKey != null ? scopeKey : (ctx && ctx.scope))
  const o = opts || {}
  if (scope === 'rx') {
    if (o.draftMealEnergy && typeof o.draftMealEnergy === 'object') {
      return mealMapFromObject(o.draftMealEnergy)
    }
    return draftMealMap(o.draftItems || [])
  }
  const channel = (ctx && ctx.channel) || 'enteral'
  const filter = scope === 'all' ? 'all' : channel
  return aggregateMealMap(orders || [], {
    channelFilter: filter,
    excludeOrderId: o.excludeOrderId,
    draftItems: o.draftItems,
    draftMealEnergy: o.draftMealEnergy,
    draftChannel: o.draftChannel,
    mergeDraft: o.mergeDraft
  })
}

export function macroIntakeColumnLabel(scope, typeLabel) {
  const s = normalizeAnalysisScope(scope)
  if (s === 'rx') return '处方合计摄入'
  if (s === 'all') return '总摄入'
  return typeLabel + '合计摄入'
}

/** SVG path fill 用实色（属性内 var() 部分浏览器不解析） */
const MACRO_CHART_COLORS = {
  protein: '#00a478',
  fat: '#e6a23c',
  carb: '#3d8f9e'
}

/** 占比 / 餐次：按医嘱池与维度直接汇总（不依赖 buildAnalysisContext） */
export function macroMealIntakeFromOrders(orders, scopeKey, channel, opts) {
  const o = opts || {}
  const scope = normalizeAnalysisScope(scopeKey)
  const ch = channel || 'enteral'
  let agg = aggregateActiveOrders(orders || [], { excludeOrderId: o.excludeOrderId })
  const draft = o.draftIntake ? cloneNutrients(normalizeNutrientMap(o.draftIntake)) : null
  if (o.mergeDraft && draft && hasAnyNutrient(draft)) {
    const dch = o.draftChannel || ch
    if (dch === 'enteral') {
      agg.enteral = mergeNutrients(agg.enteral, draft)
      agg.has.enteral = true
    } else if (dch === 'parenteral') {
      agg.parenteral = mergeNutrients(agg.parenteral, draft)
      agg.has.parenteral = true
    } else if (dch === 'diet') {
      agg.diet = mergeNutrients(agg.diet, draft)
      agg.has.diet = true
    }
    agg.total = mergeNutrients(
      mergeNutrients(agg.enteral, agg.parenteral),
      agg.diet
    )
  }
  if (scope === 'rx') {
    return draft && hasAnyNutrient(draft) ? draft : emptyNutrients()
  }
  if (scope === 'all') {
    return cloneNutrients(agg.total)
  }
  return cloneNutrients(agg[ch] || emptyNutrients())
}

export function buildMacroItemsFromIntake(intake) {
  const share = macroEnergyShare(intake || emptyNutrients())
  const src = intake || emptyNutrients()
  return [
    {
      key: 'protein',
      name: '蛋白质',
      unit: 'g',
      grams: round2(num(src.protein)),
      kcal: share.proteinKcal,
      pct: share.protein,
      color: MACRO_CHART_COLORS.protein
    },
    {
      key: 'fat',
      name: '脂肪',
      unit: 'g',
      grams: round2(num(src.fat)),
      kcal: share.fatKcal,
      pct: share.fat,
      color: MACRO_CHART_COLORS.fat
    },
    {
      key: 'carb',
      name: '碳水化合物',
      unit: 'g',
      grams: round2(num(src.carb)),
      kcal: share.carbKcal,
      pct: share.carb,
      color: MACRO_CHART_COLORS.carb
    }
  ]
}

export function buildMacroItems(ctx, scopeKey) {
  const intake = intakeByAnalysisScope(ctx, scopeKey)
  return buildMacroItemsFromIntake(intake)
}

export function buildMacroDonutSvg(items) {
  const total = items.reduce((s, it) => s + num(it.pct), 0)
  if (total <= 0) {
    return (
      '<div class="thr-ana-macro__chart thr-ana-macro__chart--empty">' +
      '<svg viewBox="0 0 400 300" class="thr-ana-macro-svg" aria-hidden="true">' +
      '<circle cx="200" cy="150" r="72" fill="none" stroke="var(--hy-color-border-light)" stroke-width="24"/>' +
      '</svg><span class="thr-ana-macro__empty-tip">暂无供能数据</span></div>'
    )
  }
  const cx = 200
  const cy = 150
  const rOut = 72
  const rIn = 48
  const labelR = 118

  function polar(deg, r) {
    const rad = ((deg - 90) * Math.PI) / 180
    return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) }
  }
  function arcPath(start, end) {
    const p1 = polar(start, rOut)
    const p2 = polar(end, rOut)
    const p3 = polar(end, rIn)
    const p4 = polar(start, rIn)
    const large = end - start > 180 ? 1 : 0
    return (
      'M' + p1.x.toFixed(2) + ' ' + p1.y.toFixed(2) +
      ' A' + rOut + ' ' + rOut + ' 0 ' + large + ' 1 ' + p2.x.toFixed(2) + ' ' + p2.y.toFixed(2) +
      ' L' + p3.x.toFixed(2) + ' ' + p3.y.toFixed(2) +
      ' A' + rIn + ' ' + rIn + ' 0 ' + large + ' 0 ' + p4.x.toFixed(2) + ' ' + p4.y.toFixed(2) + ' Z'
    )
  }

  let start = 0
  let paths = ''
  let guides = ''
  items.forEach((it) => {
    const pct = num(it.pct)
    if (pct <= 0) return
    const sweep = (pct / total) * 360
    const end = start + sweep
    const mid = start + sweep / 2
    paths += '<path d="' + arcPath(start, end) + '" fill="' + it.color + '" />'
    const edge = polar(mid, rOut + 4)
    const midPt = polar(mid, (rOut + labelR) / 2)
    const lab = polar(mid, labelR)
    const side = lab.x >= cx ? 1 : -1
    const elbowX = lab.x + side * 14
    const textAnchor = side > 0 ? 'start' : 'end'
    const textX = elbowX + side * 6
    guides +=
      '<polyline fill="none" stroke="' + it.color + '" stroke-width="1.2" points="' +
      edge.x.toFixed(1) + ',' + edge.y.toFixed(1) + ' ' +
      midPt.x.toFixed(1) + ',' + midPt.y.toFixed(1) + ' ' +
      elbowX.toFixed(1) + ',' + lab.y.toFixed(1) + '" />' +
      '<circle cx="' + elbowX.toFixed(1) + '" cy="' + lab.y.toFixed(1) + '" r="2.5" fill="' + it.color + '" />' +
      '<text class="thr-ana-macro-label" text-anchor="' + textAnchor + '" x="' + textX.toFixed(1) + '" y="' + (lab.y - 6).toFixed(1) + '">' + it.name + '</text>' +
      '<text class="thr-ana-macro-label thr-ana-macro-label--pct" text-anchor="' + textAnchor + '" x="' + textX.toFixed(1) + '" y="' + (lab.y + 10).toFixed(1) + '">' + pct + '%</text>' +
      '<text class="thr-ana-macro-label thr-ana-macro-label--kcal" text-anchor="' + textAnchor + '" x="' + textX.toFixed(1) + '" y="' + (lab.y + 24).toFixed(1) + '">' + fmtNum(it.kcal) + ' kcal</text>'
    start = end
  })

  return (
    '<div class="thr-ana-macro__chart">' +
    '<svg viewBox="0 0 400 300" class="thr-ana-macro-svg" role="img" aria-label="三大营养素供能比">' +
    paths + guides +
    '</svg></div>'
  )
}

export function buildMealRows(mealMap) {
  const total = MEALS_ALL.reduce((s, m) => s + num(mealMap[m]), 0)
  return {
    total: round2(total),
    rows: MEALS_ALL.map((m) => {
      const v = num(mealMap[m])
      const pct = total > 0 ? round2((v * 100) / total) : 0
      return { meal: m, kcal: round2(v), pct, barWidth: Math.min(100, pct) }
    })
  }
}