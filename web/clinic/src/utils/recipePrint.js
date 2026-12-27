import { sumPlanNutrients } from '@/utils/eduBuilders'

function recipeLineEnergy(line) {
  return Math.round((Number(line.energy) || Number(line.energyKcal) || 0) * (Number(line.qty) || 1))
}

function recipeLineMacro(line, key) {
  const map = { protein: 'protein', fat: 'fat', carb: 'carb' }
  const k = map[key] || key
  const per = Number(line[k] != null ? line[k] : line[k + 'G']) || 0
  const q = Number(line.qty) || 1
  return key === 'energy' ? Math.round(per * q) : +(per * q).toFixed(1)
}

function foodDesc(line) {
  if (!line) return '-'
  return line.food || line.amount || line.ingredientsText || '-'
}

/** 页眉标题：类型与名称相同时不重复「食谱推荐 · 食谱推荐」 */
export function formatRecipePrintTitle(name, prefix = '食谱推荐') {
  const t = String(name == null ? '' : name).trim()
  if (!t || t === prefix) return prefix
  return prefix + ' · ' + t
}

/** 1216 食谱清单打印表头 */
export const RECIPE_PRINT_COLUMNS = [
  { key: 'meal', label: '餐次' },
  { key: 'dish', label: '菜名' },
  { key: 'food', label: '食材说明' },
  { key: 'energy', label: '热量(kcal)' },
  { key: 'protein', label: '蛋白质(g)' },
  { key: 'fat', label: '脂肪(g)' },
  { key: 'carb', label: '碳水(g)' }
]

export function recipePlanPrintSections(plan, opts) {
  const titlePrefix = (opts && opts.titlePrefix) || ''
  const nutri = sumPlanNutrients(plan || [])
  const sections = []
  ;(plan || []).forEach((day) => {
    const label = day.dateLabel || day.dateKey || ''
    sections.push({
      title: titlePrefix + '第' + (day.day != null ? day.day : '-') + '天' + (label ? ' ' + label : ''),
      table: {
        columns: RECIPE_PRINT_COLUMNS,
        rows: (day.items || []).map((it) => ({
          meal: it.meal || '-',
          dish: it.productName || it.dish || '-',
          food: foodDesc(it),
          energy: recipeLineEnergy(it),
          protein: recipeLineMacro(it, 'protein'),
          fat: recipeLineMacro(it, 'fat'),
          carb: recipeLineMacro(it, 'carb')
        }))
      }
    })
  })
  return { nutri, sections }
}