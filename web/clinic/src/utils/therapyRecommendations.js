/** 对齐 1216 mock-therapy recommendations + getRecommendations */

export const THERAPY_RECOMMENDATION_SEEDS = [
  { productId: 'prod-1', reason: '患者存在营养不良，血钠偏低，推荐低钠全营养制剂。' },
  { productId: 'prod-3', reason: '综合分析患者存在肿瘤情况，推荐肿瘤适用型特殊医学用途配方食品。' },
  { productId: 'prod-4', reason: '患者存在水肿情况，推荐含胶原蛋白支持软组织修复的制剂。' },
  { productId: 'prod-p1', reason: '非蛋白热量不足时，推荐中长链脂肪乳供能。' },
  { productId: 'prod-p2', reason: '术后应激期蛋白需求升高，推荐氨基酸补充。' }
]

export function matchProductCategory(category, want) {
  if (!want) return true
  const c = category || '肠内'
  if (want === '肠内') return c === '肠内' || c === '预包装' || c === '配制'
  return c === want
}

export function listTherapyRecommendations(orderCategory, productsById, keyword) {
  const kw = String(keyword || '')
    .trim()
    .toLowerCase()
  return THERAPY_RECOMMENDATION_SEEDS.map((seed) => {
    const p = productsById[seed.productId]
    if (!p) return null
    if (orderCategory && !matchProductCategory(p.category, orderCategory)) return null
    const name = p.name || seed.productId
    if (kw && name.toLowerCase().indexOf(kw) < 0) return null
    return {
      id: seed.productId,
      productId: seed.productId,
      name,
      reason: seed.reason,
      product: p
    }
  }).filter(Boolean)
}