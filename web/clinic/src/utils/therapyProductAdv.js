/** 开嘱商品/膳食高级筛选（对齐 1216 mock-therapy DIET_FILTER_FIELDS） */

export function dietProductMatchesAdv(product, adv) {
  return dietDishMatchesFilters(product, adv)
}

/** 肠内：子分类；粉/液按 liquid 与名称粗分 */
export function productMatchesAdv(product, adv, orderCategory) {
  const a = adv || {}
  if (a.subCategory && (orderCategory === '肠内' || orderCategory === '预包装' || orderCategory === '配制')) {
    const cat = product.category || ''
    if (a.subCategory === '预包装' || a.subCategory === '配制') {
      if (cat !== a.subCategory) return false
    } else if (a.subCategory === '肠内' && cat !== '肠内') {
      return false
    }
  }
  if (a.formType === '液') {
    const liq = Number(product.liquid)
    if (!(liq > 0) && !/液|乳|饮料/.test(String(product.name || ''))) return false
  }
  if (a.formType === '粉') {
    const liq = Number(product.liquid)
    if (liq > 0 && !/粉/.test(String(product.name || ''))) return false
    if (!/粉|散|剂/.test(String(product.name || '') + String(product.unit || ''))) {
      if (liq > 0) return false
    }
  }
  return true
}

export const PROD_ADV_FILTER_DEFS_ENTERAL = [
  { key: 'subCategory', label: '商品来源', options: ['肠内', '预包装', '配制'] },
  { key: 'formType', label: '剂型', options: ['液', '粉'] }
]

export const PROD_ADV_FILTER_DEFS_PARENTERAL = [
  { key: 'formType', label: '剂型', options: ['液', '粉'] }
]

/** 与 1216 patient-edu / patient-therapy 筛选顺序、文案一致 */
export const DIET_FILTER_FIELDS = [
  { key: 'category', label: '分类', from: 'dishCategory' },
  { key: 'meal', label: '餐次', from: 'mealTags', array: true },
  { key: 'dishType', label: '菜品类型', from: 'dishType' },
  { key: 'nutritionTrait', label: '营养特性', from: 'nutritionTraits', array: true },
  { key: 'dietCrowd', label: '饮食人群', from: 'dietCrowd', array: true },
  { key: 'taste', label: '菜品口味', from: 'taste' },
  { key: 'cuisine', label: '菜式菜系', from: 'cuisine' },
  { key: 'dietType', label: '膳食类型', from: 'dietType' },
  { key: 'cookMethod', label: '做法', from: 'cookMethod' }
]

function uniqueSorted(arr) {
  const map = {}
  ;(arr || []).forEach((v) => {
    const s = String(v == null ? '' : v).trim()
    if (s && s !== '-') map[s] = true
  })
  return Object.keys(map).sort((a, b) => a.localeCompare(b, 'zh-CN'))
}

function splitTags(str) {
  return String(str || '')
    .split(/[,，]/)
    .map((s) => s.trim())
    .filter(Boolean)
}

/** 将 API 商品补齐为可筛选的膳食条目（无独立字段时按名称/频次推断） */
export function enrichDietProduct(raw) {
  if (!raw) return raw
  if (raw.__dietEnriched) return raw
  const p = { ...raw }
  if (raw.dietMeta && typeof raw.dietMeta === 'object') {
    Object.assign(p, raw.dietMeta)
  }
  const name = String(p.name || '')
  const freq = String(p.freq || '')
  const kind = p.category === '食品' ? '食品' : '膳食'
  p.kind = kind

  splitTags(p.riskTags).forEach((part) => {
    const m = /^([^:：]+)[:：](.+)$/.exec(part)
    if (!m) return
    const key = m[1].trim()
    const val = m[2].trim()
    if (key === '分类' || key === 'category') p.dishCategory = val
    if (key === '餐次' || key === 'meal') p.mealTags = splitTags(val)
    if (key === '菜品类型' || key === 'dishType') p.dishType = val
    if (key === '营养特性' || key === 'nutritionTrait') p.nutritionTraits = splitTags(val)
    if (key === '饮食人群' || key === 'dietCrowd') p.dietCrowd = splitTags(val)
    if (key === '口味' || key === 'taste') p.taste = val
    if (key === '菜系' || key === 'cuisine') p.cuisine = val
    if (key === '膳食类型' || key === 'dietType') p.dietType = val
    if (key === '做法' || key === 'cookMethod') p.cookMethod = val
  })

  let dishCategory = p.dishCategory || ''
  if (!dishCategory) {
    if (kind === '食品') {
      if (/酸奶|牛奶/.test(name)) dishCategory = '乳制品'
      else if (/香蕉|苹果/.test(name)) dishCategory = '水果'
      else if (/面包/.test(name)) dishCategory = '主食'
      else if (/蛋/.test(name)) dishCategory = '蛋类'
      else dishCategory = '食品'
    } else if (/粥/.test(name)) dishCategory = '粥类'
    else if (/套餐/.test(name)) dishCategory = '套餐'
    else dishCategory = '治疗膳食'
  }
  p.dishCategory = dishCategory

  let mealTags = [].concat(p.mealTags || []).filter(Boolean)
  if (!mealTags.length) {
    if (/早餐/.test(freq)) mealTags = ['早餐']
    else if (/加餐/.test(freq)) mealTags = ['加餐', '早点', '午点', '晚点']
    else if (/六次/.test(freq)) mealTags = ['早餐', '早点', '午餐', '午点', '晚餐', '晚点']
    else mealTags = ['早餐', '午餐', '晚餐']
  }
  p.mealTags = mealTags

  let dishType = p.dishType || ''
  if (!dishType) {
    if (/半流/.test(name)) dishType = '半流'
    else if (/清流|流质/.test(name)) dishType = '流食'
    else if (/软饭|软食/.test(name)) dishType = '软食'
    else if (kind === '食品') dishType = dishCategory
    else dishType = '普食'
  }
  p.dishType = dishType

  let nutritionTraits = [].concat(p.nutritionTraits || []).filter(Boolean)
  if (!nutritionTraits.length) {
    if (/低盐/.test(name)) nutritionTraits.push('低盐')
    if (/少渣/.test(name)) nutritionTraits.push('少渣')
    if (/糖尿病|低糖/.test(name)) nutritionTraits.push('糖尿病')
    if (/高蛋白/.test(name)) nutritionTraits.push('高蛋白')
    if (/低脂|脱脂/.test(name)) nutritionTraits.push('低脂')
    if (/全麦|高纤维/.test(name)) nutritionTraits.push('高纤维')
  }
  p.nutritionTraits = nutritionTraits

  let dietCrowd = [].concat(p.dietCrowd || []).filter(Boolean)
  if (!dietCrowd.length) {
    dietCrowd = nutritionTraits.indexOf('糖尿病') >= 0 ? ['成人', '糖尿病', '普通人群'] : ['成人', '普通人群']
  }
  p.dietCrowd = dietCrowd

  if (!p.taste) p.taste = nutritionTraits.indexOf('低盐') >= 0 ? '清淡' : '-'
  if (!p.cuisine) p.cuisine = kind === '膳食' ? '家常' : '-'
  if (!p.dietType) p.dietType = kind === '膳食' ? '治疗膳食' : '普食'
  if (!p.cookMethod) {
    if (/蛋/.test(name)) p.cookMethod = '煮'
    else if (kind === '食品' && /面包/.test(name)) p.cookMethod = '-'
    else if (kind === '食品') p.cookMethod = '生食'
    else p.cookMethod = '配餐'
  }

  p.__dietEnriched = true
  return p
}

export function enrichDietProducts(list) {
  return (list || []).map((p) => enrichDietProduct(p))
}

export function getDietFilterOptions(products) {
  const enriched = enrichDietProducts(products)
  const opts = {}
  DIET_FILTER_FIELDS.forEach((f) => {
    const vals = []
    enriched.forEach((d) => {
      const raw = d[f.from]
      if (f.array || Array.isArray(raw)) vals.push(...[].concat(raw || []))
      else if (raw && raw !== '-') vals.push(raw)
    })
    opts[f.key] = uniqueSorted(vals)
  })
  return opts
}

export function buildDietAdvFilterDefs(products) {
  const opts = getDietFilterOptions(products)
  return DIET_FILTER_FIELDS.map((f) => ({
    key: f.key,
    label: f.label,
    options: opts[f.key] || []
  }))
}

export function dietDishMatchesFilters(product, filters) {
  const f = filters || {}
  const keys = DIET_FILTER_FIELDS.map((x) => x.key)
  const active = keys.filter((k) => f[k])
  if (!active.length) return true
  const d = enrichDietProduct(product)
  if (f.category && d.dishCategory !== f.category) return false
  if (f.meal && (d.mealTags || []).indexOf(f.meal) < 0 && d.meal !== f.meal) return false
  if (f.dishType && d.dishType !== f.dishType) return false
  if (f.nutritionTrait && (d.nutritionTraits || []).indexOf(f.nutritionTrait) < 0) return false
  if (f.dietCrowd && (d.dietCrowd || []).indexOf(f.dietCrowd) < 0) return false
  if (f.taste && d.taste !== f.taste) return false
  if (f.cuisine && d.cuisine !== f.cuisine) return false
  if (f.dietType && d.dietType !== f.dietType) return false
  if (f.cookMethod && d.cookMethod !== f.cookMethod) return false
  return true
}

export function emptyDietAdvFilters() {
  const o = {}
  DIET_FILTER_FIELDS.forEach((f) => {
    o[f.key] = ''
  })
  return o
}

/** @deprecated 请用 buildDietAdvFilterDefs(catalog) */
export const DIET_ADV_FILTER_DEFS = buildDietAdvFilterDefs([])