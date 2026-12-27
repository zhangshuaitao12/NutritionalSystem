export const SMART_MEAL_SLOTS = ['早餐', '早加', '午餐', '午加', '晚餐', '晚加']

export const SMART_MEAL_RATIO_DEFAULT = {
  早餐: 25,
  早加: 7,
  午餐: 29,
  午加: 5,
  晚餐: 29,
  晚加: 5
}

export const SMART_MEAL_COLORS = ['#066649', '#0b7d5c', '#00a478', '#2bb892', '#5ec4a0', '#9ad9c4']

export const SMART_NUTRIENT_OPTS = ['低嘌呤', '低钾', '低钠', '低GI']

export const SMART_NUTRIENT_LIMITS = ['不限', '限制钠', '限制钾', '限制磷', '限制嘌呤']

export const SMART_FOOD_CATS = ['海鲜', '内脏', '坚果', '乳制品', '豆类', '粗粮', '红肉', '禽肉', '蛋类', '水果']

export function defaultSmartRecipeState() {
  return {
    days: 3,
    noRepeat: true,
    kcal: 1800,
    proteinRatio: 15,
    carbRatio: 60,
    fatRatio: 25,
    meals: SMART_MEAL_SLOTS.slice(),
    mealRatios: Object.assign({}, SMART_MEAL_RATIO_DEFAULT),
    nutrients: ['低GI'],
    nutrientLimit: '不限',
    avoidFoods: [],
    avoidCats: [],
    preferFoods: [],
    preferCats: []
  }
}