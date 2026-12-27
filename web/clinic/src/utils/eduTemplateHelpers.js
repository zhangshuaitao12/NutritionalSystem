import {
  calcExerciseKcal,
  freqPeriodLabel,
  normalizeExerciseItem
} from '@/utils/exerciseCatalog'
import {
  PAGODA_PRESETS,
  pagodaPresetAsTemplate,
  flattenPagodaLevels
} from '@/utils/pagodaPresets'

export function personalTplBiz(eduType) {
  const t = eduType || 'edu'
  return 'edu-' + t
}

export function parseRecipeTemplate(t) {
  if (!t) return { crowd: '', plan: [] }
  if (Array.isArray(t.plan) && t.plan.length) {
    return { crowd: t.crowd || '', plan: t.plan }
  }
  if (Array.isArray(t.days) && t.days.length) {
    return { crowd: t.crowd || '', plan: t.days }
  }
  try {
    const j = JSON.parse(t.content || '{}')
    return {
      crowd: j.crowd || '',
      plan: Array.isArray(j.plan) ? j.plan : (Array.isArray(j.days) ? j.days : [])
    }
  } catch (e) {
    return { crowd: '', plan: [] }
  }
}

export function parsePagodaTemplate(t) {
  if (!t) return { pagodaId: '', crowd: '', levels: [] }
  if (Array.isArray(t.levels) && t.levels.length) {
    return {
      pagodaId: t.pagodaId || t.id || '',
      crowd: t.crowd || '',
      levels: t.levels
    }
  }
  try {
    const j = JSON.parse(t.content || '{}')
    return {
      pagodaId: j.pagodaId || '',
      crowd: j.crowd || '',
      levels: Array.isArray(j.levels) ? j.levels : []
    }
  } catch (e) {
    return { pagodaId: '', crowd: '', levels: [] }
  }
}

export function serializePagodaTemplate(levels, meta) {
  const m = meta || {}
  return JSON.stringify({
    pagodaId: m.pagodaId || '',
    name: m.name || '',
    crowd: m.crowd || '',
    levels: levels || []
  })
}

export function pagodaPresetsAsTemplates() {
  return PAGODA_PRESETS.map((p) => pagodaPresetAsTemplate(p)).filter(Boolean)
}

export function mergePagodaTemplateSources(apiList) {
  const list = (apiList || []).slice()
  const seen = new Set(list.map((t) => t.id))
  pagodaPresetsAsTemplates().forEach((p) => {
    if (!seen.has(p.id)) list.push(p)
  })
  return list
}

export function pagodaTemplatePreviewRows(tpl) {
  const { levels } = parsePagodaTemplate(tpl)
  return flattenPagodaLevels(levels)
}

export function parseExchangeTemplate(t) {
  if (!t) {
    return {
      crowd: '',
      kcal: null,
      proteinPct: null,
      fatPct: null,
      carbPct: null,
      portions: null,
      meals: null
    }
  }
  const flat =
    t.kcal != null || t.proteinPct != null || t.fatPct != null || t.carbPct != null
  if (flat || t.portions || t.meals) {
    return {
      crowd: t.crowd || '',
      kcal: t.kcal != null ? t.kcal : null,
      proteinPct: t.proteinPct != null ? t.proteinPct : null,
      fatPct: t.fatPct != null ? t.fatPct : null,
      carbPct: t.carbPct != null ? t.carbPct : null,
      portions: t.portions || null,
      meals: t.meals || null
    }
  }
  try {
    const j = JSON.parse(t.content || '{}')
    return {
      crowd: j.crowd || '',
      kcal: j.kcal != null ? j.kcal : null,
      proteinPct: j.proteinPct != null ? j.proteinPct : null,
      fatPct: j.fatPct != null ? j.fatPct : null,
      carbPct: j.carbPct != null ? j.carbPct : null,
      portions: j.portions || null,
      meals: j.meals || null
    }
  } catch (e) {
    return {
      crowd: '',
      kcal: null,
      proteinPct: null,
      fatPct: null,
      carbPct: null,
      portions: null,
      meals: null
    }
  }
}

export function serializeExchangeTemplate(meals, portions, params) {
  const p = params || {}
  return JSON.stringify({
    crowd: p.crowd || '',
    kcal: p.kcal,
    proteinPct: p.proteinPct,
    fatPct: p.fatPct,
    carbPct: p.carbPct,
    portions: portions || null,
    meals: meals || null
  })
}

export function parseExerciseTemplate(t) {
  if (!t) return { crowd: '', items: [] }
  if (Array.isArray(t.items) && t.items.length) {
    return { crowd: t.crowd || '', items: t.items }
  }
  try {
    const j = JSON.parse(t.content || '{}')
    return { crowd: j.crowd || '', items: Array.isArray(j.items) ? j.items : [] }
  } catch (e) {
    return { crowd: '', items: [] }
  }
}

export function serializeExerciseTemplate(items, crowd) {
  return JSON.stringify({
    crowd: crowd || '',
    items: (items || []).map((it) => ({
      exerciseId: it.exerciseId,
      name: it.name,
      met: it.met,
      typeId: it.typeId,
      typeName: it.typeName,
      freqPeriod: it.freqPeriod || 'week',
      freqCount: it.freqCount || 3,
      durationMin: it.durationMin != null ? it.durationMin : it.duration || 30
    }))
  })
}

export function exerciseTemplatePreviewRows(tpl, weightKg) {
  const { items } = parseExerciseTemplate(tpl)
  const w = Number(weightKg) || 60
  return items.map((raw) => {
    const it = normalizeExerciseItem(raw)
    const mins = it.durationMin || 30
    return {
      name: it.name,
      met: it.met,
      period: freqPeriodLabel(it.freqPeriod),
      freqCount: it.freqCount,
      durationMin: mins,
      kcal: calcExerciseKcal(it.met, mins, w)
    }
  })
}

export function patientDiseaseKeys(patient) {
  const raw = []
    .concat((patient && patient.tags) || [])
    .concat([
      (patient && patient.admitDiagnosis) || '',
      (patient && patient.diagnosis) || '',
      (patient && patient.nutritionDiagnosis) || ''
    ])
    .join('、')
  const text = String(raw)
  const keys = []
  const rules = [
    { key: '糖尿病', re: /糖尿病|高血糖|GDM/ },
    { key: '肿瘤', re: /肿瘤|癌症|恶病质|化疗|放疗/ },
    { key: '肾病', re: /肾|CKD|透析/ },
    { key: '呼吸', re: /慢阻肺|COPD|呼吸|肺/ },
    { key: '妊娠', re: /妊娠|孕|产妇/ },
    { key: '术后', re: /术后|围术|手术/ },
    { key: '营养不良', re: /营养不良|低体重|肌少/ }
  ]
  rules.forEach((r) => {
    if (r.re.test(text)) keys.push(r.key)
  })
  return keys
}

function textHit(hay, keys) {
  const s = String(hay || '')
  return keys.some((k) => s.indexOf(k) >= 0)
}

function diseaseHit(hay, keys) {
  if (!keys.length) return true
  return (
    textHit(hay, keys) ||
    (keys.indexOf('糖尿病') >= 0 && /糖尿/.test(hay)) ||
    (keys.indexOf('肿瘤') >= 0 && /肿瘤|高蛋白|贫血/.test(hay)) ||
    (keys.indexOf('肾病') >= 0 && /肾/.test(hay)) ||
    (keys.indexOf('妊娠') >= 0 && /妊娠|孕/.test(hay)) ||
    (keys.indexOf('术后') >= 0 && /术后|围术|手术/.test(hay))
  )
}

function kwHit(text, kw) {
  if (!kw) return true
  return String(text || '')
    .toLowerCase()
    .indexOf(kw) >= 0
}

/** 对齐 mock-edu getRecommendations */
export function rankEduRecommendations(templates, opts) {
  const formType = (opts && opts.eduType) || 'edu'
  const patient = opts && opts.patient
  const kw = String((opts && opts.keyword) || '')
    .trim()
    .toLowerCase()
  const keys = patientDiseaseKeys(patient)

  return (templates || [])
    .filter((t) => {
      const kind = t.eduType || t.edu_type || 'edu'
      return kind === formType
    })
    .map((t) => {
      const desc = t.description || t.desc || ''
      let crowd = ''
    if (formType === 'exercise') crowd = parseExerciseTemplate(t).crowd
    else if (formType === 'recipe') crowd = parseRecipeTemplate(t).crowd
    else if (formType === 'exchange') crowd = parseExchangeTemplate(t).crowd
    else if (formType === 'pagoda') crowd = parsePagodaTemplate(t).crowd || t.crowd || desc
      const hay = (t.name || '') + desc + crowd + (t.category || '')
      let hit = true
      if (formType === 'exercise') {
        hit = keys.length === 0 ? true : diseaseHit(hay, keys) || !crowd
      } else if (formType === 'recipe') {
        hit =
          keys.length === 0
            ? true
            : diseaseHit(hay, keys) || crowd === '一般人群' || !crowd
      } else if (formType === 'exchange') {
        hit = keys.length === 0 ? !crowd : diseaseHit(hay, keys) || !crowd
      } else if (formType === 'pagoda') {
        hit =
          keys.length === 0
            ? true
            : diseaseHit(hay, keys) ||
              (keys.indexOf('妊娠') >= 0 && /孕/.test(hay)) ||
              (keys.indexOf('营养不良') >= 0 && /老年/.test(hay)) ||
              t.id === 'pg-resident'
      } else if (formType === 'edu') {
        hit = keys.length === 0 ? true : diseaseHit(hay, keys)
      } else {
        hit = keys.length === 0 ? true : diseaseHit(hay, keys)
      }
      if (!hit || !kwHit(hay, kw)) return null
      let score = 1
      if (formType === 'pagoda') {
        if (textHit(crowd, keys)) score = 3
        else if (t.id === 'pg-resident') score = 1
        else score = 2
      } else if (formType === 'exchange' && textHit(crowd, keys)) score = 3
      else if (textHit(t.name, keys)) score = 3
      else if (textHit(t.category, keys) || textHit(crowd, keys)) score = 2
      return Object.assign({}, t, {
        _score: score,
        reason: desc || crowd || t.category || '-'
      })
    })
    .filter(Boolean)
    .sort((a, b) => (b._score || 0) - (a._score || 0))
}

/** 对齐 mock-edu 存为模板弹框 */
const EDU_TEXT_CATEGORIES = [
  '呼吸系统疾病',
  '神经系统疾病',
  '消化系统疾病',
  '肾脏疾病',
  '肿瘤患者',
  '妊娠期疾病',
  '儿科疾病',
  '外科围术期与器官移植患者',
  '血液系统疾病',
  '食物过敏与食物不耐受',
  '营养素缺乏',
  '人群膳食指南',
  '食疗药膳',
  '骨科疾病',
  '妇科疾病',
  '其他疾病'
]

export function eduSaveTplMeta(eduType) {
  const t = eduType || 'edu'
  if (t === 'exchange') {
    return {
      title: '存为交换份模板',
      categories: ['疾病能量方案', '一般方案', '个人常用'],
      defaultCategory: '个人常用',
      nameMax: 50,
      descMax: 120
    }
  }
  if (t === 'exercise') {
    return {
      title: '存为运动模板',
      categories: ['经典运动处方', '个人常用'],
      defaultCategory: '个人常用',
      nameMax: 50,
      descMax: 120
    }
  }
  if (t === 'recipe') {
    return {
      title: '存为食谱模板',
      categories: ['一周食谱', '个人常用'],
      defaultCategory: '一周食谱',
      nameMax: 50,
      descMax: 120
    }
  }
  if (t === 'pagoda') {
    return {
      title: '存为模板',
      categories: ['膳食宝塔', '个人常用'],
      defaultCategory: '个人常用',
      nameMax: 50,
      descMax: 120
    }
  }
  const cats = EDU_TEXT_CATEGORIES.slice()
  return {
    title: '存为模板',
    categories: cats,
    defaultCategory: cats.indexOf('肿瘤患者') >= 0 ? '肿瘤患者' : cats[0] || '其他疾病',
    nameMax: 50,
    descMax: 120
  }
}