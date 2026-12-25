export function settingStatusLabel(status) {
  const s = String(status || '')
  if (s === 'active') return '生效中'
  if (s === 'void') return '已作废'
  if (s === 'stopped' || s === 'history') return '已停止'
  return s || '-'
}

export function settingStatusClass(status) {
  if (status === 'active') return 'scr-status is-done'
  if (status === 'void') return 'scr-status'
  return 'scr-status is-pending'
}

export function settingStatusType(status) {
  const s = String(status || '')
  if (s === 'active') return 'success'
  if (s === 'void') return 'info'
  if (s === 'stopped' || s === 'history') return 'warning'
  return ''
}

export function ageFromBirth(birth) {
  if (!birth) return null
  const d = new Date(birth + 'T00:00:00')
  if (Number.isNaN(d.getTime())) return null
  const now = new Date()
  let age = now.getFullYear() - d.getFullYear()
  const m = now.getMonth() - d.getMonth()
  if (m < 0 || (m === 0 && now.getDate() < d.getDate())) age--
  return age < 0 ? null : age
}

export function approxBirthDate(ageYears) {
  const y = new Date().getFullYear() - (Number(ageYears) || 40)
  return y + '-01-01'
}

export function buildParamsSnapshot(state) {
  const s = state || {}
  return {
    formulaTab: s.formulaTab,
    beeMethod: s.beeMethod,
    burnMethod: s.burnMethod,
    drisPhysio: s.drisPhysio,
    birthDate: s.birthDate,
    sex: s.sexEdit,
    height: s.heightEdit,
    weight: s.weightEdit,
    weightMode: s.weightMode,
    activityLabel: s.activityLabel,
    activityFactor: s.activityFactor,
    diseaseOption: s.diseaseOption,
    stressFactor: s.stressFactor,
    popType: s.popType,
    thumbKcal: s.thumbKcal,
    tbsa: s.tbsa,
    pbd: s.pbd,
    priorKcal: s.priorKcal,
    tempC: s.tempC,
    pnKcal: s.pnKcal,
    deviation: s.deviation,
    dietRatio: s.dietRatio,
    enteralRatio: s.enteralRatio,
    parenteralRatio: s.parenteralRatio,
    calcMeta: s.calcMeta || null
  }
}

export function targetsFromDraft(draft) {
  if (!draft) return {}
  return Object.assign({}, draft)
}

/** 对齐 1216 提交设定时写入的 enteralTargets（肠内占比拆分） */
export function buildEnteralTargets(draft, enteralRatioPct) {
  const ratio = (Number(enteralRatioPct) || 0) / 100
  function scale(v, fallback) {
    const n = Number(v)
    const base = Number.isFinite(n) ? n : Number(fallback) || 0
    return Math.round(base * ratio * 100) / 100
  }
  const d = draft || {}
  return {
    energy: scale(d.energy, 0),
    protein: scale(d.protein, 0),
    fat: scale(d.fat, 0),
    carb: scale(d.carb, 0),
    na: scale(d.na, 1500),
    k: scale(d.k, 2000),
    ca: scale(d.ca, 800),
    mg: scale(d.mg, 330),
    p: scale(d.p, 720),
    cl: scale(d.cl, 2300),
    fe: scale(d.fe, 12),
    zn: scale(d.zn, 8.5),
    cu: scale(d.cu, 0.8),
    mn: scale(d.mn, 4),
    i: scale(d.i, 120)
  }
}

export function draftFromStoredRow(row, defaultMicrosFn, sex, age) {
  if (row && row.targets && Object.keys(row.targets).length) {
    return Object.assign({}, row.targets)
  }
  const micros = defaultMicrosFn(sex, age)
  return Object.assign(
    {
      energy: row.energyKcal,
      protein: row.proteinG,
      fat: row.fatG,
      carb: row.carbG,
      energyPerKg: '',
      proteinPerKg: '',
      fatPerKg: '',
      carbPerKg: '',
      proteinRatio: 15,
      fatRatio: 25,
      carbRatio: 55,
      weightUsed: ''
    },
    micros
  )
}