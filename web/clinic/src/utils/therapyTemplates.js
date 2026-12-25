/**
 * 医嘱模板（对齐 1216 TherapyMock + 个人模板 localStorage）
 */

const LS_KEY = 'clinic_therapy_tpl_personal_v1'

const TPL_CATEGORIES = {
  肠内: ['糖尿病', '默认分类', '个人常用', '肿瘤', '术后'],
  膳食: ['糖尿病', '术后', '普食', '个人常用'],
  肠外: ['术后', 'ICU', '个人常用']
}

/** 公共模板：商品 id 与 clinic_006 种子一致 */
const PUBLIC_TEMPLATES = [
  {
    id: 'tpl-dm-1',
    scope: 'public',
    orderCategory: '肠内',
    category: '糖尿病',
    name: '糖尿病方案1',
    desc: '',
    items: [
      {
        productId: 'prod-2',
        qty: 1,
        usageText: '口服，每次10g，一日两次；执行：早餐、晚餐',
        days: 3,
        liquidNote: '50ml',
        label: '-',
        meals: ['早餐', '晚餐']
      },
      {
        productId: 'prod-3',
        qty: 1,
        usageText: '口服，每次50g，一日一次；执行：午餐',
        days: 3,
        liquidNote: '200ml',
        label: '-',
        meals: ['午餐']
      }
    ]
  },
  {
    id: 'tpl-default-1',
    scope: 'public',
    orderCategory: '肠内',
    category: '默认分类',
    name: '常规肠内补充',
    desc: '通用预包装补充方案',
    items: [
      {
        productId: 'prod-1',
        qty: 1,
        usageText: '口服，每次22g，一日两次；执行：早餐、晚餐',
        days: 3,
        liquidNote: '80ml',
        label: '-',
        meals: ['早餐', '晚餐']
      }
    ]
  },
  {
    id: 'tpl-pn-1',
    scope: 'public',
    orderCategory: '肠外',
    category: 'ICU',
    name: 'ICU 基础 PN',
    desc: '氨基酸+脂肪乳+葡萄糖',
    items: [
      {
        productId: 'prod-p2',
        qty: 1,
        usageText: '静脉滴注，每次250ml，一日一次',
        days: 3,
        liquidNote: '250ml',
        label: '中心静脉',
        meals: []
      },
      {
        productId: 'prod-p1',
        qty: 1,
        usageText: '静脉滴注，每次250ml，一日一次',
        days: 3,
        liquidNote: '250ml',
        label: '避光',
        meals: []
      }
    ]
  },
  {
    id: 'tpl-diet-1',
    scope: 'public',
    orderCategory: '膳食',
    category: '普食',
    name: '低盐半流一日',
    desc: '',
    days: [
      {
        day: 1,
        label: '第1天',
        items: [{ productId: 'prod-d1', meal: '午餐', qty: 1, unit: '份' }]
      }
    ],
    items: [{ productId: 'prod-d1', meal: '午餐', qty: 1, unit: '份' }]
  }
]

function clone(o) {
  return JSON.parse(JSON.stringify(o))
}

function loadPersonal() {
  try {
    const raw = localStorage.getItem(LS_KEY)
    if (!raw) return []
    const arr = JSON.parse(raw)
    return Array.isArray(arr) ? arr : []
  } catch (e) {
    return []
  }
}

function savePersonal(list) {
  localStorage.setItem(LS_KEY, JSON.stringify(list || []))
}

export function matchOrderCategoryKey(cat, want) {
  const c = cat || '肠内'
  if (!want) return true
  if (want === '肠内') return c === '肠内' || c === '预包装' || c === '配制'
  return c === want
}

export function listTherapyTemplates(scope, orderCategory) {
  const all = PUBLIC_TEMPLATES.concat(loadPersonal())
  return all.filter((t) => {
    if (scope && t.scope !== scope) return false
    if (orderCategory && !matchOrderCategoryKey(t.orderCategory || '肠内', orderCategory)) return false
    return true
  })
}

export function getTherapyTemplateById(id) {
  return listTherapyTemplates(null, null).find((t) => t.id === id) || null
}

export function getTemplateCategories(orderCategory, remoteList) {
  const preset = (TPL_CATEGORIES[orderCategory] || TPL_CATEGORIES['肠内']).slice()
  const pool = remoteList && remoteList.length ? remoteList : listTherapyTemplates(null, orderCategory)
  pool.forEach((t) => {
    if (!matchOrderCategoryKey(t.orderCategory || '肠内', orderCategory)) return
    if (t.category && preset.indexOf(t.category) < 0) preset.push(t.category)
  })
  return preset
}

export function hasTemplateName(name, scope, orderCategory) {
  const n = String(name || '').trim()
  if (!n) return false
  return listTherapyTemplates(scope, orderCategory).some((t) => String(t.name || '').trim() === n)
}

export function saveTherapyTemplate(tpl) {
  const personal = loadPersonal()
  const id = tpl.id || 'tpl-user-' + Date.now()
  const item = {
    id,
    name: tpl.name || '未命名模板',
    scope: 'personal',
    orderCategory: tpl.orderCategory || '肠内',
    category: tpl.category || '个人常用',
    desc: tpl.desc || '',
    dayCount: tpl.dayCount,
    days: clone(tpl.days || []),
    items: clone(tpl.items || [])
  }
  personal.push(item)
  savePersonal(personal)
  return item
}

export function normalizeDietTplDays(tpl) {
  if (!tpl) return []
  if (tpl.days && tpl.days.length) return tpl.days
  if (tpl.items && tpl.items.length) {
    return [{ day: 1, label: '第1天', items: tpl.items }]
  }
  return []
}