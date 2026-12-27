import { emptyRecipeDays } from '@/utils/eduBuilders'

/** 对齐 mock-edu generateSmartRecipe */
export function generateSmartRecipe(opts) {
  opts = opts || {}
  const days = Math.max(1, Math.min(14, Number(opts.days) || 3))
  const noRepeat = days > 1 && !!opts.noRepeat
  const meals = (opts.meals && opts.meals.length ? opts.meals : ['早餐', '午餐', '晚餐']).slice()
  const avoidText = []
    .concat(opts.avoidFoods || [])
    .concat(opts.avoidCats || [])
    .concat(opts.avoid ? [opts.avoid] : [])
    .join('|')
  const preferText = []
    .concat(opts.preferFoods || [])
    .concat(opts.preferCats || [])
    .concat(opts.prefer ? [opts.prefer] : [])
    .join('、')
  const nutrientLabel = (opts.nutrients && opts.nutrients.length
    ? opts.nutrients
    : opts.nutrient
      ? [opts.nutrient]
      : []
  ).join('、')

  const mealAlias = { 早加: '早点', 午加: '午点', 晚加: '晚点', 早点: '早点', 午点: '午点', 晚点: '晚点' }
  const pools = {
    早餐: [
      line('早餐', '杂粮粥', '燕麦片', '40g', 146, 5.4, 2.8, 24),
      line('早餐', '水煮蛋', '鸡蛋', '50g', 72, 6.5, 5.0, 0.7),
      line('早餐', '全麦馒头', '全麦粉', '60g', 148, 5.2, 1.1, 28),
      line('早餐', '无糖酸奶', '酸奶', '150g', 90, 5.0, 3.0, 10)
    ],
    早加: [
      line('早加', '苹果', '苹果', '150g', 78, 0.3, 0.3, 20.7),
      line('早加', '猕猴桃', '猕猴桃', '100g', 61, 0.8, 0.6, 14.5)
    ],
    午餐: [
      line('午餐', '清蒸鱼', '鲈鱼', '100g', 105, 18.6, 3.4, 0),
      line('午餐', '香菇鸡胸', '鸡胸肉', '80g', 106, 18.6, 3.2, 0),
      line('午餐', '时蔬', '西兰花', '150g', 54, 4.5, 0.6, 7.2),
      line('午餐', '米饭', '大米', '80g（生）', 276, 5.8, 0.8, 62),
      line('午餐', '番茄炒蛋', '鸡蛋', '80g', 115, 8.0, 7.0, 4)
    ],
    午加: [
      line('午加', '香蕉', '香蕉', '100g', 89, 1.1, 0.3, 22.8),
      line('午加', '原味坚果', '杏仁', '15g', 87, 3.2, 7.5, 2.5)
    ],
    晚餐: [
      line('晚餐', '豆腐汤', '北豆腐', '100g', 82, 8.1, 3.7, 2.4),
      line('晚餐', '瘦肉炒青菜', '瘦猪肉', '50g', 72, 10.2, 3.1, 0.8),
      line('晚餐', '清炒油麦菜', '油麦菜', '150g', 22, 1.8, 0.3, 3.5),
      line('晚餐', '杂粮饭', '糙米', '60g（生）', 207, 4.5, 1.5, 44)
    ],
    晚加: [
      line('晚加', '牛奶', '纯牛奶', '200ml', 108, 6.0, 6.0, 6.8),
      line('晚加', '苏打饼干', '苏打饼干', '20g', 86, 1.6, 2.4, 14)
    ]
  }

  function hitAvoid(item) {
    if (!avoidText) return false
    try {
      const re = new RegExp(avoidText, 'i')
      return re.test(item.dish || '') || re.test(item.food || '') || re.test(item.meal || '')
    } catch (e) {
      return false
    }
  }

  function pickForMeal(meal, dayIndex) {
    const key = mealAlias[meal] || meal
    let list = (pools[meal] || pools[key] || []).filter((x) => !hitAvoid(x))
    if (!list.length) {
      list = [line(meal, meal + '配餐', '基础食材', '1份', 120, 6, 3, 15)]
    }
    if (!noRepeat) {
      return list.slice(0, Math.min(2, list.length)).map((x) => Object.assign({}, x, { meal }))
    }
    const start = dayIndex % list.length
    const picked = []
    for (let i = 0; i < Math.min(2, list.length); i++) {
      picked.push(Object.assign({}, list[(start + i) % list.length], { meal }))
    }
    return picked
  }

  const skeleton = emptyRecipeDays(days)
  skeleton.forEach((day, di) => {
    let items = []
    meals.forEach((m) => {
      items = items.concat(pickForMeal(m, di))
    })
    day.items = items
    day.label = '方案' + day.day
  })

  const titleBits = []
  if (nutrientLabel) titleBits.push(nutrientLabel)
  if (preferText) titleBits.push('优先' + preferText.split('、')[0])
  titleBits.push(days + ' 日智能食谱')
  if (noRepeat) titleBits.push('不重样')

  return {
    title: titleBits.join(' · ') || '智能食谱',
    days,
    conditions: opts,
    plan: skeleton
  }
}

function line(meal, dish, food, amount, energy, protein, fat, carb) {
  return {
    meal,
    dish,
    productName: dish,
    food,
    amount,
    qty: 1,
    kind: '膳食',
    unit: '份',
    energy,
    protein,
    fat,
    carb
  }
}