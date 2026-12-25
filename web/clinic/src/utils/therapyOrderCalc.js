/**
 * 肠内开嘱自动计算（对齐 1216 TherapyMock.calcCompoundMeta）
 */

export function freqTimes(freq) {
  const s = String(freq || '')
  if (s.indexOf('三') >= 0) return 3
  if (s.indexOf('两') >= 0 || s.indexOf('二') >= 0) return 2
  if (s.indexOf('持续') >= 0) return 1
  return 1
}

/**
 * @param {{ dose?, energyKcal?, liquid?, density?, packContent? }} product
 * @param {{ dose?, freq?, qty?, liquid? }} line
 */
export function calcCompoundMeta(product, line) {
  const p = product || {}
  const l = line || {}
  let pack = Number(p.packContent)
  if (!(pack > 0)) pack = Number(p.dose) || 1
  let dose = Number(l.dose)
  if (!(dose > 0)) dose = Number(p.dose) || pack
  let liquid = Number(l.liquid)
  if (!(liquid > 0)) liquid = Number(p.liquid) || 0
  const times = freqTimes(l.freq || p.freq)
  let qty = Number(l.qty)
  if (!(qty > 0)) qty = 1
  const availableDays =
    times > 0 && dose > 0 ? Math.floor((qty * pack) / (dose * times)) : 0
  const energyPerPack = Number(p.energyKcal) || 0
  const energyPerDose = pack > 0 ? (energyPerPack * dose) / pack : 0
  let density = 0
  if (liquid > 0) {
    density = Math.round((energyPerDose / liquid) * 100) / 100
  } else if (p.density != null && p.density !== '') {
    density = Number(p.density) || 0
  }
  return {
    availableDays: availableDays > 0 ? availableDays : 0,
    density,
    energyPerDose: Math.round(energyPerDose * 100) / 100
  }
}

/** 肠外汇总 NPC:N（非蛋白热量 / 氮 g） */
export function calcParenteralNpcN(totals) {
  const pG = Number(totals && totals.proteinG) || 0
  const energy = Number(totals && totals.energyKcal) || 0
  const proteinKcal = pG * 4
  const npc = Math.max(0, energy - proteinKcal)
  const nVal = pG / 6.25
  if (!(nVal > 0)) return 0
  return Math.round((npc / nVal) * 10) / 10
}