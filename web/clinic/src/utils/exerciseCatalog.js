/** 运动项目库 — 对齐原型 mock-edu EXERCISE_TYPES */

function exLibItem(id, name, met, freqPeriod, freqCount, durationMin) {
  return {
    id,
    name,
    met,
    freqPeriod: freqPeriod || 'week',
    freqCount: freqCount != null ? freqCount : 3,
    durationMin: durationMin != null ? durationMin : 30
  }
}

const EXERCISE_TYPES = [
  {
    id: 'walk',
    name: '走路',
    items: [
      exLibItem('ex-walk-1', '散步', 2.5, 'week', 5, 40),
      exLibItem('ex-walk-2', '爬楼梯', 8.0, 'week', 3, 15),
      exLibItem('ex-walk-3', '跑步上楼', 15.0, 'week', 2, 10),
      exLibItem('ex-walk-4', '遛狗', 3.0, 'day', 1, 30),
      exLibItem('ex-walk-5', '爬山', 8.0, 'month', 2, 60),
      exLibItem('ex-walk-6', '竞走', 6.5, 'week', 3, 30),
      exLibItem('ex-walk-7', '慢走', 3.0, 'day', 1, 30),
      exLibItem('ex-walk-8', '快走', 4.5, 'week', 5, 30)
    ]
  },
  {
    id: 'run',
    name: '跑步',
    items: [
      exLibItem('ex-run-1', '慢跑', 7.0, 'week', 3, 30),
      exLibItem('ex-run-2', '快走跑结合', 6.0, 'week', 3, 30),
      exLibItem('ex-run-3', '中速跑', 9.0, 'week', 2, 25),
      exLibItem('ex-run-4', '间歇跑', 10.0, 'week', 2, 20)
    ]
  },
  {
    id: 'ball',
    name: '球类',
    items: [
      exLibItem('ex-ball-1', '羽毛球（休闲）', 5.5, 'week', 2, 40),
      exLibItem('ex-ball-2', '乒乓球', 4.0, 'week', 2, 40),
      exLibItem('ex-ball-3', '篮球（休闲）', 6.0, 'week', 2, 40),
      exLibItem('ex-ball-4', '网球（单打）', 7.0, 'week', 2, 45)
    ]
  },
  {
    id: 'sport',
    name: '体育运动',
    items: [
      exLibItem('ex-sport-1', '骑自行车（休闲）', 4.0, 'week', 3, 40),
      exLibItem('ex-sport-2', '太极拳', 3.0, 'week', 4, 30),
      exLibItem('ex-sport-3', '广播操', 3.5, 'day', 1, 15),
      exLibItem('ex-sport-4', '瑜伽（基础）', 2.5, 'week', 3, 40)
    ]
  },
  {
    id: 'swim',
    name: '游泳',
    items: [
      exLibItem('ex-swim-1', '游泳（慢速）', 5.0, 'week', 2, 30),
      exLibItem('ex-swim-2', '游泳（中等）', 6.0, 'week', 2, 30),
      exLibItem('ex-swim-3', '游泳（快速）', 8.0, 'week', 2, 25),
      exLibItem('ex-swim-4', '水中行走', 2.5, 'week', 3, 30)
    ]
  },
  {
    id: 'dance',
    name: '舞蹈',
    items: [
      exLibItem('ex-dance-1', '广场舞', 3.5, 'week', 4, 40),
      exLibItem('ex-dance-2', '舞蹈（慢速）', 3.0, 'week', 3, 40),
      exLibItem('ex-dance-3', '舞蹈（中速）', 5.0, 'week', 3, 40),
      exLibItem('ex-dance-4', '有氧操', 6.5, 'week', 3, 30)
    ]
  },
  {
    id: 'cond',
    name: '调节训练',
    items: [
      exLibItem('ex-cond-1', '拉伸放松', 2.0, 'day', 1, 15),
      exLibItem('ex-cond-2', '呼吸训练', 2.0, 'day', 2, 10),
      exLibItem('ex-cond-3', '平衡训练', 2.5, 'week', 4, 15),
      exLibItem('ex-cond-4', '柔韧训练', 2.5, 'week', 3, 20)
    ]
  },
  {
    id: 'core',
    name: '核心训练',
    items: [
      exLibItem('ex-core-1', '抗阻训练（轻）', 3.5, 'week', 3, 25),
      exLibItem('ex-core-2', '抗阻训练（中）', 5.0, 'week', 3, 30),
      exLibItem('ex-core-3', '平板支撑', 3.0, 'week', 4, 10),
      exLibItem('ex-core-4', '徒手力量', 4.0, 'week', 3, 25)
    ]
  },
  {
    id: 'daily',
    name: '日常生活',
    items: [
      exLibItem('ex-daily-1', '家务清洁', 3.0, 'day', 1, 30),
      exLibItem('ex-daily-2', '园艺', 3.5, 'week', 2, 40),
      exLibItem('ex-daily-3', '购物步行', 2.5, 'week', 3, 30),
      exLibItem('ex-daily-4', '上下班步行', 3.0, 'day', 2, 20)
    ]
  },
  {
    id: 'preg',
    name: '孕期锻炼',
    items: [
      exLibItem('ex-preg-1', '孕期慢走', 2.5, 'day', 1, 25),
      exLibItem('ex-preg-2', '孕期瑜伽', 2.5, 'week', 3, 30),
      exLibItem('ex-preg-3', '孕期拉伸', 2.0, 'day', 1, 15),
      exLibItem('ex-preg-4', '水中孕期操', 3.0, 'week', 2, 30)
    ]
  }
]

function flattenExerciseLib() {
  const list = []
  EXERCISE_TYPES.forEach((t) => {
    ;(t.items || []).forEach((it) => {
      list.push({
        id: it.id,
        name: it.name,
        met: it.met,
        unit: '分钟',
        typeId: t.id,
        typeName: t.name,
        freqPeriod: it.freqPeriod || 'week',
        freqCount: it.freqCount != null ? it.freqCount : 3,
        durationMin: it.durationMin != null ? it.durationMin : 30
      })
    })
  })
  return list
}

export const EXERCISE_LIB = flattenExerciseLib()

export const EX_FREQ_OPTS = [
  { label: '每天', value: 'day' },
  { label: '每周', value: 'week' },
  { label: '每月', value: 'month' }
]

export function getExerciseTypes() {
  return EXERCISE_TYPES.map((t) => ({ id: t.id, name: t.name }))
}

export function getExerciseById(id) {
  return EXERCISE_LIB.find((x) => x.id === id) || null
}

export function searchExerciseLib(opts) {
  const typeId = (opts && opts.typeId) || ''
  const kw = ((opts && opts.keyword) || '').trim().toLowerCase()
  return EXERCISE_LIB.filter((x) => {
    if (typeId && x.typeId !== typeId) return false
    if (kw && x.name.toLowerCase().indexOf(kw) === -1) return false
    return true
  })
}

export function freqPeriodLabel(period) {
  if (period === 'day') return '每天'
  if (period === 'month') return '每月'
  return '每周'
}

export function calcExerciseKcal(met, durationMin, weightKg) {
  const m = Number(met) || 0
  const d = Number(durationMin) || 0
  const w = Number(weightKg) || 60
  return Math.round((m * w * 3.5) / 200 * d)
}

export function normalizeExerciseItem(it, libItem) {
  const lib = libItem || (it.exerciseId ? getExerciseById(it.exerciseId) : null)
  const hasFreq = it.freqPeriod != null || it.freqCount != null
  const hasDur = it.durationMin != null || it.duration != null
  const durationMin = hasDur
    ? Number(it.durationMin != null ? it.durationMin : it.duration) || 30
    : (lib && lib.durationMin) || 30
  const freqPeriod = hasFreq ? it.freqPeriod || 'week' : (lib && lib.freqPeriod) || 'week'
  const freqCount = hasFreq
    ? Math.max(1, Number(it.freqCount) || 1)
    : Math.max(1, (lib && lib.freqCount) || 3)
  const met = it.met != null ? it.met : (lib && lib.met) || 3
  return {
    exerciseId: it.exerciseId || (lib && lib.id),
    name: it.name || (lib && lib.name) || '',
    met,
    typeId: it.typeId || (lib && lib.typeId) || '',
    typeName: it.typeName || (lib && lib.typeName) || '',
    freqPeriod,
    freqCount,
    durationMin,
    duration: durationMin,
    kcal: 0
  }
}

export function recomputeExerciseKcals(items, weightKg) {
  return (items || []).map((raw) => {
    const it = normalizeExerciseItem(raw)
    it.kcal = calcExerciseKcal(it.met, it.durationMin, weightKg)
    return it
  })
}

export function exerciseTotalKcal(items) {
  return (items || []).reduce((sum, it) => {
    const once = Number(it.kcal) || 0
    const n = Math.max(1, Number(it.freqCount) || 1)
    return sum + once * n
  }, 0)
}