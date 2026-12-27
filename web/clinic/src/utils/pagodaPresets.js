/** 膳食宝塔 — 对齐原型 mock-edu buildPagodaLevels / PAGODA_PRESETS */

function clone(obj) {
  return JSON.parse(JSON.stringify(obj))
}

function pgItem(name, suggest, rangeLabel, exchange, note, unit) {
  return {
    name,
    suggest,
    rangeLabel: rangeLabel || '-',
    exchange: exchange == null || exchange === '' ? null : exchange,
    note: note || '',
    unit: unit || '克'
  }
}

function pgLevel(key, label, color, items) {
  return { key, label, color, items }
}

export function buildPagodaLevels(v) {
  v = v || {}
  return [
    pgLevel('oil-salt', '油盐', '#b8892d', [
      pgItem('盐', v.salt != null ? v.salt : 5, v.saltRange || '<5 克', null, ''),
      pgItem('油', v.oil != null ? v.oil : 25, v.oilRange || '25-30 克', 10, '')
    ]),
    pgLevel('dairy-soy', '奶豆坚果', '#2a9d8f', [
      pgItem('奶及奶制品', v.dairy != null ? v.dairy : 300, v.dairyRange || '300-500 克', 160, ''),
      pgItem('大豆及坚果类', v.soy != null ? v.soy : 25, v.soyRange || '25-35 克', 25, '')
    ]),
    pgLevel('animal', '动物性食物', '#00a478', [
      pgItem(
        '动物性食物',
        v.animal != null ? v.animal : 120,
        v.animalRange || '120-200 克',
        25,
        v.animalNote != null ? v.animalNote : '每周至少2次水产品；每天一个鸡蛋'
      )
    ]),
    pgLevel('produce', '蔬果', '#3db892', [
      pgItem('蔬菜类', v.veg != null ? v.veg : 300, v.vegRange || '300-500 克', 500, ''),
      pgItem('水果类', v.fruit != null ? v.fruit : 200, v.fruitRange || '200-350 克', 200, '')
    ]),
    pgLevel('grain', '谷薯', '#6b8f71', [
      pgItem('谷薯类', v.grain != null ? v.grain : 250, v.grainRange || '200-300 克', 25, '')
    ]),
    pgLevel('water', '水', '#5ba8a0', [
      pgItem('水', v.water != null ? v.water : 1500, v.waterRange || '1500-1700 毫升', null, '', '毫升')
    ])
  ]
}

export const PAGODA_PRESETS = [
  {
    id: 'pg-lactate',
    name: '中国哺乳期妇女平衡膳食宝塔',
    ageMin: 18,
    ageMax: 45,
    crowd: '哺乳期妇女',
    levels: buildPagodaLevels({
      oil: 30,
      oilRange: '25-30 克',
      dairy: 400,
      dairyRange: '400-500 克',
      soy: 25,
      animal: 220,
      animalRange: '200-250 克',
      animalNote: '保证优质蛋白；每周水产品≥2次',
      veg: 500,
      fruit: 300,
      fruitRange: '200-400 克',
      grain: 300,
      grainRange: '250-300 克',
      water: 1700,
      waterRange: '1500-2000 毫升'
    })
  },
  {
    id: 'pg-preg-late',
    name: '中国孕期（孕晚期）妇女平衡膳食宝塔',
    ageMin: 18,
    ageMax: 45,
    crowd: '孕晚期妇女',
    levels: buildPagodaLevels({
      oil: 30,
      dairy: 500,
      dairyRange: '400-600 克',
      soy: 30,
      animal: 200,
      animalRange: '150-250 克',
      animalNote: '每周至少2次水产品；每天一个鸡蛋',
      veg: 500,
      fruit: 300,
      grain: 300,
      grainRange: '250-350 克',
      water: 1700,
      waterRange: '1500-2000 毫升'
    })
  },
  {
    id: 'pg-preg-mid',
    name: '中国孕期（孕中期）妇女平衡膳食宝塔',
    ageMin: 18,
    ageMax: 45,
    crowd: '孕中期妇女',
    levels: buildPagodaLevels({
      oil: 30,
      dairy: 400,
      dairyRange: '300-500 克',
      animal: 175,
      animalRange: '150-200 克',
      animalNote: '每周至少2次水产品；每天一个鸡蛋',
      veg: 450,
      fruit: 250,
      grain: 275,
      grainRange: '250-300 克',
      water: 1700
    })
  },
  {
    id: 'pg-prepreg',
    name: '中国备孕妇女平衡膳食宝塔',
    ageMin: 18,
    ageMax: 45,
    crowd: '备孕妇女',
    levels: buildPagodaLevels({
      dairy: 300,
      animal: 150,
      animalNote: '均衡摄入畜禽鱼蛋',
      veg: 400,
      fruit: 250,
      grain: 250
    })
  },
  {
    id: 'pg-elder',
    name: '中国老年人平衡膳食宝塔',
    ageMin: 65,
    ageMax: 120,
    crowd: '老年人',
    levels: buildPagodaLevels({
      oil: 25,
      oilRange: '20-25 克',
      dairy: 350,
      soy: 25,
      animal: 120,
      animalRange: '120-150 克',
      animalNote: '优选易消化优质蛋白',
      veg: 300,
      fruit: 200,
      fruitRange: '150-250 克',
      grain: 200,
      grainRange: '150-250 克'
    })
  },
  {
    id: 'pg-resident',
    name: '中国居民平衡膳食宝塔',
    ageMin: 18,
    ageMax: 64,
    crowd: '一般人群',
    levels: buildPagodaLevels({})
  },
  {
    id: 'pg-child-14-17',
    name: '14~17岁学龄儿童平衡膳食宝塔',
    ageMin: 14,
    ageMax: 17,
    crowd: '学龄儿童',
    levels: buildPagodaLevels({
      dairy: 300,
      animal: 150,
      animalRange: '120-200 克',
      veg: 400,
      fruit: 250,
      grain: 300,
      grainRange: '250-350 克',
      water: 1400,
      waterRange: '1200-1600 毫升'
    })
  },
  {
    id: 'pg-child-11-13',
    name: '11~13岁学龄儿童平衡膳食宝塔',
    ageMin: 11,
    ageMax: 13,
    crowd: '学龄儿童',
    levels: buildPagodaLevels({
      dairy: 300,
      animal: 120,
      veg: 350,
      fruit: 200,
      grain: 275,
      grainRange: '250-300 克',
      water: 1300,
      waterRange: '1100-1500 毫升'
    })
  },
  {
    id: 'pg-child-6-10',
    name: '6~10岁学龄儿童平衡膳食宝塔',
    ageMin: 6,
    ageMax: 10,
    crowd: '学龄儿童',
    levels: buildPagodaLevels({
      oil: 20,
      oilRange: '15-25 克',
      dairy: 300,
      soy: 20,
      soyRange: '15-25 克',
      animal: 100,
      animalRange: '80-120 克',
      animalNote: '每天一个鸡蛋；适量水产品',
      veg: 300,
      fruit: 150,
      fruitRange: '150-200 克',
      grain: 200,
      grainRange: '150-250 克',
      water: 1200,
      waterRange: '1000-1400 毫升'
    })
  },
  {
    id: 'pg-pre-4-5',
    name: '4~5岁学龄前儿童平衡膳食宝塔',
    ageMin: 4,
    ageMax: 5,
    crowd: '学龄前儿童',
    levels: buildPagodaLevels({
      salt: 3,
      saltRange: '<3 克',
      oil: 20,
      oilRange: '15-20 克',
      dairy: 350,
      soy: 15,
      soyRange: '10-20 克',
      animal: 80,
      animalRange: '60-100 克',
      animalNote: '每天一个鸡蛋',
      veg: 250,
      vegRange: '200-300 克',
      fruit: 150,
      fruitRange: '100-200 克',
      grain: 150,
      grainRange: '125-175 克',
      water: 1000,
      waterRange: '800-1200 毫升'
    })
  },
  {
    id: 'pg-pre-2-3',
    name: '2~3岁学龄前儿童平衡膳食宝塔',
    ageMin: 2,
    ageMax: 3,
    crowd: '学龄前儿童',
    levels: buildPagodaLevels({
      salt: 2,
      saltRange: '<3 克',
      oil: 15,
      oilRange: '10-20 克',
      dairy: 400,
      soy: 15,
      animal: 60,
      animalRange: '50-75 克',
      animalNote: '每天一个鸡蛋',
      veg: 200,
      vegRange: '150-250 克',
      fruit: 150,
      fruitRange: '100-150 克',
      grain: 125,
      grainRange: '100-150 克',
      water: 900,
      waterRange: '700-1100 毫升'
    })
  },
  {
    id: 'pg-infant-13-24m',
    name: '13~24月龄婴幼儿平衡膳食宝塔',
    ageMin: 1,
    ageMax: 2,
    crowd: '婴幼儿',
    levels: buildPagodaLevels({
      salt: 1,
      saltRange: '尽量不额外加盐',
      oil: 10,
      oilRange: '5-15 克',
      dairy: 500,
      dairyRange: '400-600 克',
      soy: 10,
      soyRange: '5-15 克',
      animal: 50,
      animalRange: '25-75 克',
      animalNote: '逐步引入多样化辅食',
      veg: 100,
      vegRange: '50-150 克',
      fruit: 100,
      fruitRange: '50-150 克',
      grain: 75,
      grainRange: '50-100 克',
      water: 600,
      waterRange: '按需饮用'
    })
  },
  {
    id: 'pg-infant-7-12m',
    name: '7~12月龄婴幼儿平衡膳食宝塔',
    ageMin: 0,
    ageMax: 1,
    crowd: '婴幼儿',
    levels: buildPagodaLevels({
      salt: 0,
      saltRange: '不额外加盐',
      oil: 5,
      oilRange: '3-10 克',
      dairy: 600,
      dairyRange: '以乳类为主',
      soy: 5,
      soyRange: '按辅食引入',
      animal: 30,
      animalRange: '15-50 克',
      animalNote: '辅食由少到多、由稀到稠',
      veg: 50,
      vegRange: '25-100 克',
      fruit: 50,
      fruitRange: '25-100 克',
      grain: 40,
      grainRange: '20-75 克',
      water: 400,
      waterRange: '按需'
    })
  }
]

export function getPagodaPresetById(id) {
  const p = PAGODA_PRESETS.find((x) => x.id === id)
  return p ? clone(p) : null
}

export function clonePagodaLevels(levels) {
  return clone(levels || [])
}

export function countPagodaItems(levels) {
  let n = 0
  ;(levels || []).forEach((lv) => {
    n += (lv.items && lv.items.length) || 0
  })
  return n
}

export function formatPagodaCrowd(preset) {
  if (!preset) return '-'
  let age = ''
  if (preset.ageMin != null) {
    age = ' · ' + preset.ageMin + (preset.ageMax != null ? '–' + preset.ageMax : '+') + ' 岁'
  }
  return (preset.crowd || '') + age
}

/** 对齐 mock-edu matchPagoda(patient) */
export function matchPagodaPatient(patient) {
  const age = Number((patient && patient.ageYears) || (patient && patient.age) || 50)
  const tags = []
    .concat((patient && patient.tags) || [])
    .concat([
      (patient && patient.admitDiagnosis) || '',
      (patient && patient.diagnosis) || '',
      (patient && patient.nutritionDiagnosis) || ''
    ])
    .join('')
  let id = 'pg-resident'
  if (/哺乳|泌乳/.test(tags)) id = 'pg-lactate'
  else if (/孕晚|晚期/.test(tags)) id = 'pg-preg-late'
  else if (/孕中|妊娠|孕|产妇/.test(tags)) id = 'pg-preg-mid'
  else if (/备孕/.test(tags)) id = 'pg-prepreg'
  else if (age >= 65) id = 'pg-elder'
  else if (age >= 14 && age <= 17) id = 'pg-child-14-17'
  else if (age >= 11 && age <= 13) id = 'pg-child-11-13'
  else if (age >= 6 && age <= 10) id = 'pg-child-6-10'
  else if (age >= 4 && age <= 5) id = 'pg-pre-4-5'
  else if (age >= 2 && age <= 3) id = 'pg-pre-2-3'
  else if (age > 0 && age < 2) id = 'pg-infant-13-24m'
  return getPagodaPresetById(id)
}

export function matchPagodaPreset(ageYears) {
  return matchPagodaPatient({ ageYears })
}

export function pagodaPresetAsTemplate(p) {
  if (!p) return null
  return {
    id: p.id,
    scope: 'public',
    eduType: 'pagoda',
    edu_type: 'pagoda',
    category: '膳食宝塔',
    name: p.name,
    description: p.crowd || '',
    desc: p.crowd || '',
    crowd: p.crowd || '',
    pagodaId: p.id,
    levels: clone(p.levels || [])
  }
}

export function flattenPagodaLevels(levels) {
  const rows = []
  ;(levels || []).forEach((lv) => {
    ;(lv.items || []).forEach((it) => {
      rows.push({
        levelLabel: lv.label || '',
        name: it.name,
        suggest: it.suggest,
        unit: it.unit || '克',
        rangeLabel: it.rangeLabel,
        exchange: it.exchange,
        note: it.note
      })
    })
  })
  return rows
}