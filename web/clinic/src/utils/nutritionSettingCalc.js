function round2(n) {
  return Math.round(Number(n) * 100) / 100
}

export function idealBodyWeight(heightCm, age) {
    var h = Number(heightCm) || 160
    var a = Number(age) || 40
    var targetBmi = a > 65 ? 27 : 25
    return round2(targetBmi * Math.pow(h / 100, 2))
  }

  export function correctedBodyWeight(actualKg, heightCm, age) {
    var actual = Number(actualKg) || 50
    var ibw = idealBodyWeight(heightCm, age)
    return round2((actual - ibw) * 0.25 + ibw)
  }

  /** Harris-Benedict 经典版 */
  export function harrisBenedictBee(sex, weight, height, age) {
    var w = Number(weight) || 50
    var h = Number(height) || 160
    var a = Number(age) || 40
    if (sex === '女') return round2(665.1 + 9.56 * w + 1.85 * h - 4.68 * a)
    return round2(66.47 + 13.75 * w + 5.0 * h - 6.76 * a)
  }

  /** Schofield：按年龄分段，再乘损伤因子 IF */
  export function schofieldBee(sex, weight, age, injuryFactor) {
    var w = Number(weight) || 50
    var a = Number(age) || 40
    var ifx = Number(injuryFactor) || 1.2
    var base = 0
    if (sex === '女') {
      if (a < 30) base = 15.0 * w + 690
      else if (a <= 60) base = 11.4 * w + 870
      else base = 11.7 * w + 585
    } else {
      if (a < 30) base = 14.8 * w + 485
      else if (a <= 60) base = 8.1 * w + 842
      else base = 9.0 * w + 656
    }
    return round2(base * ifx)
  }

  export function injuryFactorByTbsa(tbsa) {
    var t = Number(tbsa) || 0
    if (t < 10) return 1.2
    if (t <= 20) return 1.3
    if (t <= 30) return 1.5
    if (t <= 50) return 1.8
    return 2.0
  }

  export function macrosFromEnergy(energy, weightKg, ratioOpts) {
    var w = Number(weightKg) || 50
    var e = Number(energy) || 0
    var ro = ratioOpts || {}
    var proteinRatio = (Number(ro.proteinRatio) || 15) / 100
    var fatRatio = (Number(ro.fatRatio) || 25) / 100
    var carbRatio = (Number(ro.carbRatio) || 55) / 100
    var protein = round2((e * proteinRatio) / 4)
    var fat = round2((e * fatRatio) / 9)
    var carb = round2((e * carbRatio) / 4)
    return {
      energy: round2(e),
      energyKj: round2(e * 4.184),
      energyPerKg: round2(e / w),
      protein: protein,
      fat: fat,
      carb: carb,
      proteinPerKg: round2(protein / w),
      fatPerKg: round2(fat / w),
      carbPerKg: round2(carb / w),
      proteinRatio: round2(proteinRatio * 100),
      fatRatio: round2(fatRatio * 100),
      carbRatio: round2(carbRatio * 100),
      weightUsed: w,
    }
  }

  /** DRIs / 各公式共用的微量营养素默认值（可手改） */
  export function defaultMicros(sex, age) {
    var female = sex === '女'
    var a = Number(age) || 40
    return {
      na: 1500,
      k: 2000,
      ca: female ? (a >= 50 ? 1000 : 800) : 800,
      mg: female ? 320 : 330,
      p: 720,
      cl: 2300,
      fe: female ? (a < 50 ? 18 : 12) : 12,
      zn: female ? 7.5 : 12.5,
      cu: 0.8,
      mn: 4,
      i: 120,
      se: 60,
      mo: 25,
      f: 1.5,
      cr: 30,
      va: female ? 700 : 800,
      vd: 10,
      ve: 14,
      vk: 80,
      vb1: 1.2,
      vb2: 1.2,
      vb6: female ? 1.4 : 1.4,
      vb12: 2.4,
      vc: 100,
      niacin: female ? 12 : 15,
      pantothenic: 5,
      folate: 400,
      biotin: 40,
      choline: female ? 380 : 450,
      fiber: female ? 25 : 30,
      fiberSoluble: '',
      fiberInsoluble: '',
    }
  }

  /**
   * 按疾病给出营养素设定范围建议（原型简化库）
   * 维度：每 kg、每天、三大营养素热量比
   */
  export function getDiseaseNutrientRanges(diseaseText) {
    var text = String(diseaseText || '')
    var tags = []
    var ranges = {
      diseaseLabel: '普通成人',
      energyPerKg: { min: 25, max: 30, unit: 'kcal/(kg·d)' },
      proteinPerKg: { min: 0.8, max: 1.2, unit: 'g/(kg·d)' },
      fatPerKg: { min: 0.8, max: 1.2, unit: 'g/(kg·d)' },
      carbPerKg: { min: 3, max: 5, unit: 'g/(kg·d)' },
      proteinRatio: { min: 10, max: 15, unit: '%' },
      fatRatio: { min: 20, max: 30, unit: '%' },
      carbRatio: { min: 50, max: 65, unit: '%' },
      energy: null,
      protein: null,
      na: { min: 1200, max: 2000, unit: 'mg/d' },
      k: { min: 1600, max: 2500, unit: 'mg/d' },
      ca: { min: 700, max: 1200, unit: 'mg/d' },
    }

    function hit(kw) {
      return text.indexOf(kw) >= 0
    }

    if (hit('烧伤')) {
      tags.push('烧伤')
      ranges.diseaseLabel = '烧伤'
      ranges.energyPerKg = { min: 30, max: 40, unit: 'kcal/(kg·d)' }
      ranges.proteinPerKg = { min: 1.5, max: 2.0, unit: 'g/(kg·d)' }
      ranges.proteinRatio = { min: 20, max: 25, unit: '%' }
      ranges.carbRatio = { min: 40, max: 55, unit: '%' }
    } else if (hit('肾') || hit('透析')) {
      tags.push(hit('透析') ? '透析' : '慢性肾脏病')
      ranges.diseaseLabel = hit('透析') ? '透析' : '慢性肾脏病'
      ranges.energyPerKg = { min: 30, max: 35, unit: 'kcal/(kg·d)' }
      ranges.proteinPerKg = hit('透析')
        ? { min: 1.0, max: 1.2, unit: 'g/(kg·d)' }
        : { min: 0.6, max: 0.8, unit: 'g/(kg·d)' }
      ranges.proteinRatio = { min: 8, max: 12, unit: '%' }
      ranges.na = { min: 1000, max: 1500, unit: 'mg/d' }
      ranges.k = { min: 1500, max: 2000, unit: 'mg/d' }
      ranges.ca = { min: 800, max: 1200, unit: 'mg/d' }
    } else if (hit('糖尿病')) {
      tags.push('糖尿病')
      ranges.diseaseLabel = '糖尿病'
      ranges.energyPerKg = { min: 25, max: 30, unit: 'kcal/(kg·d)' }
      ranges.proteinPerKg = { min: 0.8, max: 1.2, unit: 'g/(kg·d)' }
      ranges.proteinRatio = { min: 15, max: 20, unit: '%' }
      ranges.fatRatio = { min: 20, max: 30, unit: '%' }
      ranges.carbRatio = { min: 45, max: 60, unit: '%' }
      ranges.carbPerKg = { min: 2.5, max: 4.5, unit: 'g/(kg·d)' }
    } else if (hit('术后') || hit('手术')) {
      tags.push('术后')
      ranges.diseaseLabel = '术后'
      ranges.energyPerKg = { min: 28, max: 35, unit: 'kcal/(kg·d)' }
      ranges.proteinPerKg = { min: 1.2, max: 1.5, unit: 'g/(kg·d)' }
      ranges.proteinRatio = { min: 15, max: 20, unit: '%' }
    } else if (hit('脓毒') || hit('危重') || hit('呼吸衰竭')) {
      tags.push('危重')
      ranges.diseaseLabel = '危重/脓毒症'
      ranges.energyPerKg = { min: 20, max: 25, unit: 'kcal/(kg·d)' }
      ranges.proteinPerKg = { min: 1.2, max: 2.0, unit: 'g/(kg·d)' }
      ranges.proteinRatio = { min: 20, max: 25, unit: '%' }
    } else if (hit('恶病质') || hit('肿瘤') || hit('恶性')) {
      tags.push('肿瘤/恶病质')
      ranges.diseaseLabel = '肿瘤/恶病质'
      ranges.energyPerKg = { min: 30, max: 35, unit: 'kcal/(kg·d)' }
      ranges.proteinPerKg = { min: 1.2, max: 1.5, unit: 'g/(kg·d)' }
      ranges.proteinRatio = { min: 15, max: 20, unit: '%' }
    } else if (hit('营养不良') || hit('肌少')) {
      tags.push(hit('肌少') ? '肌少症' : '营养不良')
      ranges.diseaseLabel = hit('肌少') ? '肌少症' : '营养不良'
      ranges.energyPerKg = { min: 30, max: 35, unit: 'kcal/(kg·d)' }
      ranges.proteinPerKg = { min: 1.2, max: 1.5, unit: 'g/(kg·d)' }
      ranges.proteinRatio = { min: 15, max: 20, unit: '%' }
    }

    ranges.tags = tags
    return ranges
  }

  /** 判断当前值相对建议范围：ok | low | high | none */
  export function checkNutrientRange(value, range) {
    if (!range || range.min == null || range.max == null) return 'none'
    var v = Number(value)
    if (isNaN(v)) return 'none'
    if (v < range.min) return 'low'
    if (v > range.max) return 'high'
    return 'ok'
  }

  export function formatRangeText(range) {
    if (!range || range.min == null || range.max == null) return ''
    return range.min + '–' + range.max + (range.unit ? ' ' + range.unit : '')
  }

  /**
   * DRIs 查表（原型简化库）：按性别/年龄/生理状态匹配
   * 设计为参考值展示，非计算器
   */
  export function lookupDris(sex, age, physio) {
    var a = Number(age) || 40
    var female = sex === '女'
    var pregnant = physio === '孕期'
    var lactating = physio === '哺乳'
    var energy =
      female
        ? a < 50
          ? 1800
          : 1700
        : a < 50
          ? 2250
          : 2100
    if (pregnant) energy += 300
    if (lactating) energy += 500
    var protein = female ? (a < 50 ? 55 : 50) : a < 50 ? 65 : 60
    if (pregnant) protein += 15
    if (lactating) protein += 20
    var micros = defaultMicros(sex, age)
    if (pregnant || lactating) {
      micros.fe = 20
      micros.folate = 600
      micros.ca = 1000
      micros.fiber = 28
    }
    return {
      matchedLabel:
        (female ? '女性' : '男性') +
        ' · ' +
        (a < 18 ? '青少年' : a < 50 ? '18–49岁' : a < 65 ? '50–64岁' : '≥65岁') +
        (pregnant ? ' · 孕期' : lactating ? ' · 哺乳' : ' · 普通'),
      energy: energy,
      ear: {
        energy: Math.round(energy * 0.8),
        protein: Math.round(protein * 0.8),
        calcium: female ? 800 : 750,
        iron: female ? 12 : 9,
      },
      rda: {
        energy: energy,
        protein: protein,
        calcium: micros.ca,
        iron: micros.fe,
        vitaminC: micros.vc,
        vitaminD: micros.vd,
      },
      ai: {
        sodium: micros.na,
        potassium: micros.k,
        fiber: micros.fiber,
      },
      ul: {
        sodium: 2000,
        calcium: 2000,
        vitaminA: 3000,
        vitaminD: 50,
      },
      amdr: {
        protein: '10%–15%',
        fat: '20%–30%',
        carb: '50%–65%',
      },
      micros: micros,
    }
  }

  export function attachMicros(macros, sex, age, overrideMicros) {
    macros.micros = Object.assign({}, defaultMicros(sex, age), overrideMicros || {})
    return macros
  }

  /** 手动改某一宏量维度后，联动其余字段 */
  export function syncMacroDraft(draft, changedKey, weightKg) {
    var d = Object.assign({}, draft || {})
    var w = Number(weightKg) || Number(d.weightUsed) || 50
    if (w <= 0) w = 50
    d.weightUsed = w

    function clampRatio(n) {
      var v = Number(n)
      if (isNaN(v) || v < 0) return 0
      return round2(v)
    }

    if (changedKey === 'energyPerKg') {
      d.energy = round2((Number(d.energyPerKg) || 0) * w)
      d.energyKj = round2(d.energy * 4.184)
    } else if (changedKey === 'energy') {
      d.energy = round2(Number(d.energy) || 0)
      d.energyPerKg = round2(d.energy / w)
      d.energyKj = round2(d.energy * 4.184)
    } else if (changedKey === 'energyKj') {
      d.energy = round2((Number(d.energyKj) || 0) / 4.184)
      d.energyPerKg = round2(d.energy / w)
      d.energyKj = round2(Number(d.energyKj) || 0)
    } else if (changedKey === 'proteinRatio' || changedKey === 'fatRatio' || changedKey === 'carbRatio') {
      d.proteinRatio = clampRatio(d.proteinRatio)
      d.fatRatio = clampRatio(d.fatRatio)
      d.carbRatio = clampRatio(d.carbRatio)
      if (changedKey !== 'carbRatio') {
        d.carbRatio = clampRatio(100 - d.proteinRatio - d.fatRatio)
      }
    } else if (changedKey === 'proteinPerKg') {
      d.protein = round2((Number(d.proteinPerKg) || 0) * w)
      if (d.energy > 0) d.proteinRatio = clampRatio((d.protein * 4 * 100) / d.energy)
    } else if (changedKey === 'protein') {
      d.protein = round2(Number(d.protein) || 0)
      d.proteinPerKg = round2(d.protein / w)
      if (d.energy > 0) d.proteinRatio = clampRatio((d.protein * 4 * 100) / d.energy)
    } else if (changedKey === 'fatPerKg') {
      d.fat = round2((Number(d.fatPerKg) || 0) * w)
      if (d.energy > 0) d.fatRatio = clampRatio((d.fat * 9 * 100) / d.energy)
    } else if (changedKey === 'fat') {
      d.fat = round2(Number(d.fat) || 0)
      d.fatPerKg = round2(d.fat / w)
      if (d.energy > 0) d.fatRatio = clampRatio((d.fat * 9 * 100) / d.energy)
    } else if (changedKey === 'carbPerKg') {
      d.carb = round2((Number(d.carbPerKg) || 0) * w)
      if (d.energy > 0) d.carbRatio = clampRatio((d.carb * 4 * 100) / d.energy)
    } else if (changedKey === 'carb') {
      d.carb = round2(Number(d.carb) || 0)
      d.carbPerKg = round2(d.carb / w)
      if (d.energy > 0) d.carbRatio = clampRatio((d.carb * 4 * 100) / d.energy)
    }

    // 热量或占比变化后，按占比重算克数；克数变化后已重算占比
    var ratioDriven =
      changedKey === 'energy' ||
      changedKey === 'energyPerKg' ||
      changedKey === 'energyKj' ||
      changedKey === 'proteinRatio' ||
      changedKey === 'fatRatio' ||
      changedKey === 'carbRatio'
    if (ratioDriven) {
      d.protein = round2((d.energy * d.proteinRatio) / 100 / 4)
      d.fat = round2((d.energy * d.fatRatio) / 100 / 9)
      d.carb = round2((d.energy * d.carbRatio) / 100 / 4)
      d.proteinPerKg = round2(d.protein / w)
      d.fatPerKg = round2(d.fat / w)
      d.carbPerKg = round2(d.carb / w)
      d.energyKj = round2(d.energy * 4.184)
      d.energyPerKg = round2(d.energy / w)
    }

    return d
  }

  export function draftFromCalcResult(r, sex, age) {
    var micros = (r && r.micros) || defaultMicros(sex, age)
    return Object.assign(
      {
        energy: r.energy,
        energyKj: r.energyKj,
        energyPerKg: r.energyPerKg,
        protein: r.protein,
        fat: r.fat,
        carb: r.carb,
        proteinPerKg: r.proteinPerKg,
        fatPerKg: r.fatPerKg,
        carbPerKg: r.carbPerKg,
        proteinRatio: r.proteinRatio,
        fatRatio: r.fatRatio,
        carbRatio: r.carbRatio,
        weightUsed: r.weightUsed || 50,
      },
      micros,
    )
  }

  /** 拇指法则：25–30 kcal/kg */
  export function calcThumbRule(opts) {
    var o = opts || {}
    var height = Number(o.height) || 160
    var age = Number(o.age) || 40
    var actual = Number(o.weight) || 50
    var kcalPerKg = Number(o.kcalPerKg) || 28
    if (kcalPerKg < 25) kcalPerKg = 25
    if (kcalPerKg > 30) kcalPerKg = 30
    var ibw = idealBodyWeight(height, age)
    var corrected = correctedBodyWeight(actual, height, age)
    var mode = o.weightMode || 'actual'
    var used =
      mode === 'ideal'
        ? ibw
        : mode === 'corrected'
          ? corrected
          : mode === 'dry'
            ? Number(o.dryWeight) || corrected
            : actual
    var energy = round2(used * kcalPerKg)
    var macros = macrosFromEnergy(energy, used)
    macros.bee = 0
    macros.formula = '拇指法则'
    macros.weightUsed = used
    macros.weightMode = mode
    macros.ibw = ibw
    macros.correctedWeight = corrected
    macros.kcalPerKg = kcalPerKg
    macros.note = '适用于成人一般住院患者；危重/烧伤急性期不建议使用'
    return attachMicros(macros, o.sex || '男', o.age)
  }

  /** 烧伤公式 */
  export function calcBurnEnergy(opts) {
    var o = opts || {}
    var method = o.burnMethod || 'Toronto'
    var sex = o.sex || '男'
    var weight = Number(o.weight) || 50
    var height = Number(o.height) || 160
    var age = Number(o.age) || 40
    var tbsa = Number(o.tbsa) || 20
    var pbd = Number(o.pbd) || 3
    var priorKcal = Number(o.priorKcal) || 1500
    var tempC = Number(o.tempC) || 37.5
    var bee = harrisBenedictBee(sex, weight, height, age)
    var energy = 0
    var warn = ''
    var note = ''

    if (method === 'Curreri') {
      warn = 'Curreri 易显著高估能量需求（可达约40%），仅建议无 Toronto 条件时参考'
      energy = age > 60 ? 20 * weight + 65 * tbsa : 25 * weight + 40 * tbsa
      note = age > 60 ? 'Curreri（>60岁）' : 'Curreri（16–59岁）'
    } else if (method === 'ratio') {
      var perKg = 28
      if (tbsa >= 20) perKg = 37.5
      else if (tbsa >= 10) perKg = 32.5
      else perKg = 27.5
      energy = perKg * weight
      note =
        tbsa >= 20
          ? '简化比率·高代谢（TBSA>20%）：35–40 kcal/kg'
          : tbsa >= 10
            ? '简化比率·中度高代谢（TBSA 10–19%）：30–35 kcal/kg'
            : '简化比率·非高代谢：25–30 kcal/kg'
    } else {
      // Toronto
      energy =
        -4343 +
        10.5 * tbsa +
        0.23 * priorKcal +
        0.84 * bee +
        114 * tempC -
        4.5 * pbd
      note = 'Toronto（急性期首选，纳入伤后天数与体温）'
      if (energy < 800) energy = 800
    }

    var macros = macrosFromEnergy(energy, weight)
    macros.bee = bee
    macros.formula = '烧伤公式'
    macros.burnMethod = method
    macros.tbsa = tbsa
    macros.pbd = pbd
    macros.warn = warn
    macros.note = note
    macros.recommendMethod = pbd <= 14 ? 'Toronto' : 'ratio'
    return attachMicros(macros, sex, age)
  }

  /** 体力活动 → PAL */
  export const ACTIVITY_PAL = {
    卧床: 1.2,
    静坐少动: 1.3,
    轻体力活动: 1.5,
    中体力活动: 1.7,
    重体力活动: 2.0,
  }

  /**
   * 疾病 → 默认应激系数（BEE 伤害/应激因子）
   * 选项文案对齐参考产品疾病下拉；系数取临床常用中位/点值，ref 供「参考范围」展示
   */
  export const DISEASE_STRESS = {
    '术后（没有并发症）、正常人群': { value: 1.0, ref: '1.0' },
    一般结核病患者: { value: 1.2, ref: '1.2' },
    结核病伴糖尿病患者: { value: 1.3, ref: '1.3' },
    老年结核病: { value: 1.2, ref: '1.2' },
    长骨骨折: { value: 1.35, ref: '1.35' },
    '恶性肿瘤或COPD': { value: 1.3, ref: '1.2–1.3' },
    腹膜炎或脓毒症: { value: 1.3, ref: '1.2–1.3' },
    严重的感染或多处创伤: { value: 1.5, ref: '1.3–1.55' },
  }

  export function palByActivity(label) {
    return ACTIVITY_PAL[label] || 1.5
  }

  export function diseaseStressItem(label) {
    return DISEASE_STRESS[label] || null
  }

  export function stressByDisease(label) {
    var item = diseaseStressItem(label)
    if (!item) return 1.0
    return item.value != null ? item.value : Number(item) || 1.0
  }

  export function stressRefByDisease(label) {
    var item = diseaseStressItem(label)
    if (!item) return '1.0'
    return item.ref != null ? String(item.ref) : String(item.value != null ? item.value : item)
  }

  /** BEE：Harris-Benedict × PAL × 应激（或 Schofield×IF） */
  export function calcBeeSetting(opts) {
    var o = opts || {}
    var sex = o.sex || '男'
    var weight = Number(o.weight) || 50
    var height = Number(o.height) || 160
    var age = Number(o.age) || 40
    var method = o.beeMethod || 'HB'
    var activity = Number(o.activityFactor)
    if (isNaN(activity) || activity <= 0) activity = 1.5
    if (activity < 1.0) activity = 1.0
    if (activity > 2.2) activity = 2.2
    var stress = Number(o.stressFactor)
    if (isNaN(stress) || stress <= 0) stress = 1
    var tbsa = Number(o.tbsa) || 0
    var ifx = method === 'Schofield' ? injuryFactorByTbsa(tbsa) : 1
    var bee =
      method === 'Schofield'
        ? schofieldBee(sex, weight, age, ifx)
        : harrisBenedictBee(sex, weight, height, age)
    var energy =
      method === 'Schofield' ? bee : round2(bee * activity * stress)
    var macros = macrosFromEnergy(energy, weight)
    macros.bee = bee
    macros.formula = 'BEE'
    macros.beeMethod = method
    macros.activityFactor = activity
    macros.stressFactor = stress
    macros.injuryFactor = ifx
    macros.bmi = height > 0 ? round2(weight / Math.pow(height / 100, 2)) : 0
    macros.ibw = idealBodyWeight(height, age)
    macros.note =
      method === 'Schofield'
        ? 'Schofield × IF（损伤因子按 TBSA）'
        : 'Harris-Benedict × PAL × 应激系数'
    return attachMicros(macros, sex, age)
  }

  /** DRIs：返回参考展示结构 + 用 RDA 能量估算三大营养素区间中值 */
  export function calcDrisSetting(opts) {
    var o = opts || {}
    var sex = o.sex || '男'
    var age = Number(o.age) || 40
    var physio = o.physio || '普通'
    var weight = Number(o.weight) || 50
    var table = lookupDris(sex, age, physio)
    var macros = macrosFromEnergy(table.rda.energy, weight, {
      proteinRatio: 15,
      fatRatio: 25,
      carbRatio: 55,
    })
    macros.bee = 0
    macros.formula = 'DRIs'
    macros.dris = table
    macros.note = '按患者标签自动匹配的膳食参考摄入量（查表展示，非公式计算）'
    return attachMicros(macros, sex, age, table.micros)
  }

  
export function calcNutritionSetting(formula, opts) {
  if (formula === 'DRIs') return calcDrisSetting(opts)
  if (formula === '拇指法则') return calcThumbRule(opts)
  if (formula === '烧伤公式') return calcBurnEnergy(opts)
  return calcBeeSetting(opts)
}

export const ACTIVITY_OPTIONS = Object.keys(ACTIVITY_PAL)
export const DISEASE_OPTIONS = Object.keys(DISEASE_STRESS)
