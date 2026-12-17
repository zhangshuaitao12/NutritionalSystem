function num(v) {
  const n = Number(v)
  return Number.isFinite(n) ? n : 0
}

/** 单行营养素：按商品单位营养素 × 数量（剂量仅作展示，演示按 qty 汇总） */
export function lineNutrients(item) {
  const qty = Math.max(1, num(item && item.qty))
  return {
    energyKcal: num(item && item.energyKcal) * qty,
    proteinG: num(item && item.proteinG) * qty,
    fatG: num(item && item.fatG) * qty,
    carbG: num(item && item.carbG) * qty
  }
}

export function sumNutrients(items) {
  const total = { energyKcal: 0, proteinG: 0, fatG: 0, carbG: 0 }
  ;(items || []).forEach((it) => {
    const n = lineNutrients(it)
    total.energyKcal += n.energyKcal
    total.proteinG += n.proteinG
    total.fatG += n.fatG
    total.carbG += n.carbG
  })
  return {
    energyKcal: Math.round(total.energyKcal * 10) / 10,
    proteinG: Math.round(total.proteinG * 10) / 10,
    fatG: Math.round(total.fatG * 10) / 10,
    carbG: Math.round(total.carbG * 10) / 10
  }
}

export function compareToSetting(totals, setting) {
  const s = setting || {}
  const keys = [
    { key: 'energyKcal', label: '能量(kcal)', target: num(s.energyKcal) },
    { key: 'proteinG', label: '蛋白(g)', target: num(s.proteinG) },
    { key: 'fatG', label: '脂肪(g)', target: num(s.fatG) },
    { key: 'carbG', label: '碳水(g)', target: num(s.carbG) }
  ]
  return keys.map((k) => {
    const current = num(totals && totals[k.key])
    const gap = Math.round((k.target - current) * 10) / 10
    const rate = k.target > 0 ? Math.round((current / k.target) * 1000) / 10 : 0
    return {
      label: k.label,
      target: k.target,
      current,
      gap,
      rate: rate + '%'
    }
  })
}

/**
 * 按营养设定缺口贪心挑选商品（演示）
 */
export function pickProductsForSetting(products, setting, maxCount) {
  const limit = maxCount || 4
  const need = {
    energyKcal: num(setting && setting.energyKcal),
    proteinG: num(setting && setting.proteinG),
    fatG: num(setting && setting.fatG),
    carbG: num(setting && setting.carbG)
  }
  const pool = (products || []).slice().filter((p) => p && p.id)
  const picked = []
  const have = { energyKcal: 0, proteinG: 0, fatG: 0, carbG: 0 }

  while (picked.length < limit && pool.length) {
    let bestIdx = -1
    let bestScore = -1
    for (let i = 0; i < pool.length; i++) {
      const p = pool[i]
      const e = num(p.energyKcal)
      const pr = num(p.proteinG)
      const f = num(p.fatG)
      const c = num(p.carbG)
      const score =
        Math.max(0, need.energyKcal - have.energyKcal) * (e > 0 ? 1 : 0.05) +
        Math.max(0, need.proteinG - have.proteinG) * (pr > 0 ? 3 : 0.05) +
        Math.max(0, need.fatG - have.fatG) * (f > 0 ? 1.5 : 0.05) +
        Math.max(0, need.carbG - have.carbG) * (c > 0 ? 1.2 : 0.05)
      if (score > bestScore) {
        bestScore = score
        bestIdx = i
      }
    }
    if (bestIdx < 0 || bestScore <= 0) break
    const chosen = pool.splice(bestIdx, 1)[0]
    picked.push(chosen)
    have.energyKcal += num(chosen.energyKcal)
    have.proteinG += num(chosen.proteinG)
    have.fatG += num(chosen.fatG)
    have.carbG += num(chosen.carbG)
    if (
      have.energyKcal >= need.energyKcal * 0.9 &&
      have.proteinG >= need.proteinG * 0.9
    ) break
  }

  if (!picked.length && pool.length) {
    return (products || []).slice(0, Math.min(3, (products || []).length))
  }
  return picked
}
