import { lineNutrients, sumNutrients } from '@/utils/nutrientTotals'

export const MEALS_ALL = ['早餐', '早点', '午餐', '午点', '晚餐', '晚点', '随医嘱']

export const ANALYSIS_ROW_DEFS = [
  { key: 'energyKcal', name: '能量', unit: 'kcal', cat: '热能及三大营养素' },
  { key: 'proteinG', name: '蛋白质', unit: 'g', cat: '热能及三大营养素' },
  { key: 'fatG', name: '脂肪', unit: 'g', cat: '热能及三大营养素' },
  { key: 'carbG', name: '碳水化合物', unit: 'g', cat: '热能及三大营养素' },
  { key: 'sodiumMg', name: '钠', unit: 'mg', cat: '常量元素' },
  { key: 'potassiumMg', name: '钾', unit: 'mg', cat: '常量元素' },
  { key: 'calciumMg', name: '钙', unit: 'mg', cat: '常量元素' },
  { key: 'ironMg', name: '铁', unit: 'mg', cat: '微量元素' },
  { key: 'zincMg', name: '锌', unit: 'mg', cat: '微量元素' },
  { key: 'vitaminCMg', name: '维生素C', unit: 'mg', cat: '维生素' },
  { key: 'fiberG', name: '膳食纤维', unit: 'g', cat: '膳食纤维' }
]

/** 设定草稿字段 → 分析表 row.key */
const SETTING_ANALYSIS_MAP = {
  energy: 'energyKcal',
  protein: 'proteinG',
  fat: 'fatG',
  carb: 'carbG',
  na: 'sodiumMg',
  k: 'potassiumMg',
  ca: 'calciumMg',
  fe: 'ironMg',
  zn: 'zincMg',
  vc: 'vitaminCMg',
  fiber: 'fiberG'
}

function num(v) {
  const n = Number(v)
  return Number.isFinite(n) ? n : 0
}

function round2(v) {
  return Math.round(num(v) * 100) / 100
}

function emptyNutrients() {
  const o = {}
  ANALYSIS_ROW_DEFS.forEach((r) => { o[r.key] = 0 })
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
  const o = emptyNutrients()
  o.energyKcal = n.energyKcal
  o.proteinG = n.proteinG
  o.fatG = n.fatG
  o.carbG = n.carbG
  return o
}

function mergeNutrients(a, b) {
  const out = emptyNutrients()
  ANALYSIS_ROW_DEFS.forEach((r) => {
    out[r.key] = round2(num(a[r.key]) + num(b[r.key]))
  })
  return out
}

function hasAnyNutrient(n) {
  return ANALYSIS_ROW_DEFS.some((r) => num(n[r.key]) > 0)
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
    const snap = order.nutrientSnapshot
    if (snap && hasAnyNutrient(toAnalysisIntake(snap))) {
      result[ch] = mergeNutrients(result[ch], toAnalysisIntake(snap))
      result.has[ch] = true
      return
    }
    ;(order.items || []).forEach((it) => {
      const n = itemNutrients(it)
      if (!hasAnyNutrient(n)) return
      result[ch] = mergeNutrients(result[ch], n)
      result.has[ch] = true
    })
  })
  result.total = mergeNutrients(
    mergeNutrients(result.enteral, result.parenteral),
    result.diet
  )
  return result
}

function draftNutrients(items) {
  return sumNutrients(items || [])
}

function toAnalysisIntake(totals) {
  const o = emptyNutrients()
  if (!totals) return o
  ANALYSIS_ROW_DEFS.forEach((r) => {
    o[r.key] = num(totals[r.key])
  })
  return o
}

export function settingDeviation(setting) {
  const d = setting && setting.deviationPct != null ? num(setting.deviationPct) : 10
  return d / 100
}

function targetsMapFromSetting(setting) {
  const o = emptyNutrients()
  if (!setting) return o
  const t = setting.targets && typeof setting.targets === 'object' ? setting.targets : {}
  o.energyKcal = num(t.energy != null ? t.energy : setting.energyKcal)
  o.proteinG = num(t.protein != null ? t.protein : setting.proteinG)
  o.fatG = num(t.fat != null ? t.fat : setting.fatG)
  o.carbG = num(t.carb != null ? t.carb : setting.carbG)
  Object.keys(SETTING_ANALYSIS_MAP).forEach((sk) => {
    const ak = SETTING_ANALYSIS_MAP[sk]
    if (['energyKcal', 'proteinG', 'fatG', 'carbG'].indexOf(ak) >= 0) return
    if (t[sk] != null && t[sk] !== '') o[ak] = num(t[sk])
  })
  return o
}

function scaleTargetIntake(base, ratio) {
  const o = emptyNutrients()
  const r = Number(ratio)
  if (!(r > 0)) return o
  ANALYSIS_ROW_DEFS.forEach((row) => {
    o[row.key] = round2(num(base[row.key]) * r)
  })
  return o
}

function enteralTargetsFromSetting(setting) {
  const p = setting && setting.params ? setting.params : null
  const raw = p && p.enteralTargets ? p.enteralTargets : null
  if (!raw || typeof raw !== 'object') return null
  const o = emptyNutrients()
  Object.keys(SETTING_ANALYSIS_MAP).forEach((sk) => {
    const ak = SETTING_ANALYSIS_MAP[sk]
    if (raw[sk] != null && raw[sk] !== '') o[ak] = num(raw[sk])
  })
  return o
}

export function fullTargets(setting) {
  return targetsMapFromSetting(setting)
}

export function typeTargets(setting, channel) {
  const full = fullTargets(setting)
  if (channel === 'other') return emptyNutrients()
  let ratioPct = 0
  if (channel === 'parenteral') ratioPct = setting && setting.parenteralRatio
  else if (channel === 'diet') ratioPct = setting && setting.dietRatio
  else ratioPct = setting && setting.enteralRatio
  let ratio = Number(ratioPct)
  if (!(ratio > 0)) {
    if (channel === 'enteral' || channel === 'diet' || channel === 'parenteral') ratio = 100
    else ratio = 0
  }
  const scaled = scaleTargetIntake(full, ratio / 100)
  if (channel === 'enteral') {
    const et = enteralTargetsFromSetting(setting)
    if (et && ANALYSIS_ROW_DEFS.some((r) => num(et[r.key]) > 0)) {
      return Object.assign({}, scaled, et)
    }
    if (!(Number(setting && setting.enteralRatio) > 0)) {
      return scaleTargetIntake(full, 0.2)
    }
  }
  return scaled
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
  const scope = opts.scope || 'all'
  const channel = opts.channel || 'enteral'
  const typeLabel = typeChannelLabel(channel)
  const deviation = settingDeviation(opts.setting)
  const full = fullTargets(opts.setting)
  const chTargets = typeTargets(opts.setting, channel)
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

export function buildDetailTableRows(ctx) {
  const groups = {}
  ANALYSIS_ROW_DEFS.forEach((row) => {
    if (!groups[row.cat]) groups[row.cat] = []
    groups[row.cat].push(row)
  })
  const rows = []
  const scope = ctx.scope
  const dev = ctx.deviation

  Object.keys(groups).forEach((cat) => {
    const list = groups[cat]
    list.forEach((row, i) => {
      if (scope === 'all') {
        const set = num(ctx.targets[row.key])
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
        const set = num(ctx.targets[row.key])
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
  const pG = num(intake.proteinG)
  const fG = num(intake.fatG)
  const cG = num(intake.carbG)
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

export function macroIntakeColumnLabel(scope, typeLabel) {
  if (scope === 'rx') return '处方合计摄入'
  if (scope === 'all') return '总摄入'
  return typeLabel + '合计摄入'
}

export function buildMacroItems(ctx) {
  const share = macroEnergyShare(ctx.intake)
  const intake = ctx.intake || {}
  return [
    {
      key: 'protein',
      name: '蛋白质',
      unit: 'g',
      grams: round2(num(intake.proteinG)),
      kcal: share.proteinKcal,
      pct: share.protein,
      color: 'var(--hy-chart-protein)'
    },
    {
      key: 'fat',
      name: '脂肪',
      unit: 'g',
      grams: round2(num(intake.fatG)),
      kcal: share.fatKcal,
      pct: share.fat,
      color: 'var(--hy-chart-fat)'
    },
    {
      key: 'carb',
      name: '碳水化合物',
      unit: 'g',
      grams: round2(num(intake.carbG)),
      kcal: share.carbKcal,
      pct: share.carb,
      color: 'var(--hy-chart-carb)'
    }
  ]
}

export function buildMacroDonutSvg(items) {
  const total = items.reduce((s, it) => s + num(it.pct), 0)
  if (total <= 0) {
    return '<div class="thr-ana-empty">暂无供能数据</div>'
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