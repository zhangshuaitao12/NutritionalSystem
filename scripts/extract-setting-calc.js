const fs = require('fs')
const p = 'D:/code/华医汇宇智能营养诊疗系统1216/原型设计/html/js/mock-therapy.js'
const out = 'D:/code/nutritionalSystem/web/clinic/src/utils/nutritionSettingCalc.js'
let s = fs.readFileSync(p, 'utf8')
const start = s.indexOf('function idealBodyWeight')
const end = s.indexOf('/** 统一入口 */', start)
let block = s.slice(start, end)
block = block.replace(/function /g, 'export function ')
block = 'function round2(n) {\n  return Math.round(Number(n) * 100) / 100\n}\n\n' + block
block = block.replace('var ACTIVITY_PAL =', 'export const ACTIVITY_PAL =')
block = block.replace('var DISEASE_STRESS =', 'export const DISEASE_STRESS =')
const tail = `
export function calcNutritionSetting(formula, opts) {
  if (formula === 'DRIs') return calcDrisSetting(opts)
  if (formula === '拇指法则') return calcThumbRule(opts)
  if (formula === '烧伤公式') return calcBurnEnergy(opts)
  return calcBeeSetting(opts)
}

export const ACTIVITY_OPTIONS = Object.keys(ACTIVITY_PAL)
export const DISEASE_OPTIONS = Object.keys(DISEASE_STRESS)
`
fs.writeFileSync(out, block + tail)
console.log('written', out, fs.statSync(out).size)