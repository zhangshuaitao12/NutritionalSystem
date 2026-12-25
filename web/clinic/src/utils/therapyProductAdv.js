/** 开嘱商品/膳食高级筛选（对齐 1216 膳食高级条件） */

export function dietProductMatchesAdv(product, adv) {
  const a = adv || {}
  const keys = Object.keys(a).filter((k) => a[k])
  if (!keys.length) return true
  const tags = String(product.riskTags || '')
  const hay = [product.name, product.usageText, tags, product.category].filter(Boolean).join(' ')
  return keys.every((key) => hay.indexOf(a[key]) >= 0 || tags.indexOf(a[key]) >= 0)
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