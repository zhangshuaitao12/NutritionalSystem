/** 公共食谱模板（对齐 mock-edu RECIPE_TEMPLATES 摘要，用于 DB 种子与前端兜底） */

function recipeItem(meal, dish, food, amount, energy, protein, carb, fat) {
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

function weekFromDay1(items) {
  const days = []
  for (let d = 1; d <= 7; d++) {
    days.push({
      day: d,
      label: '方案' + d,
      items: items.map((it) => Object.assign({}, it))
    })
  }
  return days
}

const DM_DAY1 = [
  recipeItem('早餐', '低脂牛奶', '纯牛奶', '250ml', 162.5, 8.25, 9, 12.25),
  recipeItem('早餐', '烧饼', '小麦粉', '50g', 181, 7.85, 1.25, 35.45),
  recipeItem('午餐', '芹菜炒肉', '瘦猪肉', '25g', 55.25, 5.675, 1.85, 0.525),
  recipeItem('午餐', '米饭', '稻米', '75g', 258.75, 5.55, 0.6, 57.9),
  recipeItem('晚餐', '清蒸鲈鱼', '鲈鱼', '80g', 84, 14.88, 2.72, 0),
  recipeItem('晚餐', '杂粮饭', '糙米', '60g', 207, 4.35, 1.5, 43.5)
]

const HEP_DAY1 = [
  recipeItem('早餐', '牛奶燕麦', '牛奶', '250ml', 135, 7.5, 10, 7.5),
  recipeItem('早餐', '全麦面包', '全麦粉', '70g', 210, 7.2, 1.5, 42),
  recipeItem('午餐', '香菇鸡胸', '鸡胸肉', '120g', 160, 28, 4.8, 0),
  recipeItem('午餐', '杂粮饭', '糙米', '90g', 310, 6.5, 2.2, 65),
  recipeItem('晚餐', '清蒸鲈鱼', '鲈鱼', '120g', 126, 22.3, 4.1, 0),
  recipeItem('晚加', '酸奶', '酸奶', '150g', 90, 5.4, 3, 9)
]

const LOSS_DAY1 = DM_DAY1

const MED_DAY1 = [
  recipeItem('早餐', '全麦面包', '全麦粉', '70g', 210, 7.2, 1.5, 42),
  recipeItem('午餐', '烤鱼', '鲈鱼', '120g', 126, 22.3, 4.1, 0),
  recipeItem('午餐', '沙拉', '生菜', '150g', 24, 1.8, 0.3, 3.6),
  recipeItem('晚餐', '番茄豆腐', '北豆腐', '100g', 82, 8.1, 3.7, 2.4),
  recipeItem('晚餐', '时蔬', '西兰花', '150g', 54, 4.5, 0.6, 7.2)
]

export const RECIPE_PUBLIC_TEMPLATES = [
  {
    id: 'rt-dm-1500',
    scope: 'public',
    eduType: 'recipe',
    category: '一周食谱',
    name: '糖尿病周食谱1500kcal',
    description: '糖尿病患者一周软食示例，目标约 1500 kcal/日',
    desc: '糖尿病患者一周软食示例，目标约 1500 kcal/日',
    crowd: '糖尿病',
    dayCount: 7,
    plan: weekFromDay1(DM_DAY1)
  },
  {
    id: 'rt-hep-2200',
    scope: 'public',
    eduType: 'recipe',
    category: '一周食谱',
    name: '高能量高蛋白周食谱2200kcal',
    description: '肿瘤/术后高能量高蛋白一周示例',
    desc: '肿瘤/术后高能量高蛋白一周示例',
    crowd: '肿瘤',
    dayCount: 7,
    plan: weekFromDay1(HEP_DAY1)
  },
  {
    id: 'rt-loss-1500',
    scope: 'public',
    eduType: 'recipe',
    category: '一周食谱',
    name: '减重周食谱1500kcal',
    description: '减重期控能一周示例',
    desc: '减重期控能一周示例',
    crowd: '一般人群',
    dayCount: 7,
    plan: weekFromDay1(LOSS_DAY1)
  },
  {
    id: 'rt-med-2000',
    scope: 'public',
    eduType: 'recipe',
    category: '一周食谱',
    name: '地中海饮食周食谱2000kcal',
    description: '地中海饮食模式一周示例',
    desc: '地中海饮食模式一周示例',
    crowd: '一般人群',
    dayCount: 7,
    plan: weekFromDay1(MED_DAY1)
  }
]

export function recipeTemplateContent(tpl) {
  return JSON.stringify({
    plan: tpl.plan || [],
    crowd: tpl.crowd || '',
    dayCount: tpl.dayCount || (tpl.plan && tpl.plan.length) || 0
  })
}