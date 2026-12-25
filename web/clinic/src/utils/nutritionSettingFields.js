/** 营养设定表单字段（对齐 1216 patient-therapy.js MICRO_FIELDS） */
export const FORMULA_TABS = ['BEE', 'DRIs', '拇指法则', '烧伤公式']

export const MICRO_FIELDS = [
  { key: 'na', label: '钠', unit: 'mg/d', group: '常量元素' },
  { key: 'k', label: '钾', unit: 'mg/d', group: '常量元素' },
  { key: 'ca', label: '钙', unit: 'mg/d', group: '常量元素' },
  { key: 'mg', label: '镁', unit: 'mg/d', group: '常量元素' },
  { key: 'p', label: '磷', unit: 'mg/d', group: '常量元素' },
  { key: 'cl', label: '氯', unit: 'mg/d', group: '常量元素' },
  { key: 'fe', label: '铁', unit: 'mg/d', group: '微量元素' },
  { key: 'zn', label: '锌', unit: 'mg/d', group: '微量元素' },
  { key: 'cu', label: '铜', unit: 'mg/d', group: '微量元素' },
  { key: 'mn', label: '锰', unit: 'mg/d', group: '微量元素' },
  { key: 'i', label: '碘', unit: 'μg/d', group: '微量元素' },
  { key: 'se', label: '硒', unit: 'μg/d', group: '微量元素' },
  { key: 'mo', label: '钼', unit: 'μg/d', group: '微量元素' },
  { key: 'f', label: '氟', unit: 'mg/d', group: '微量元素' },
  { key: 'cr', label: '铬', unit: 'μg/d', group: '微量元素' },
  { key: 'va', label: '维生素A', unit: 'μgRAE/d', group: '维生素' },
  { key: 'vd', label: '维生素D', unit: 'μg/d', group: '维生素' },
  { key: 've', label: '维生素E', unit: 'mgα-TE/d', group: '维生素' },
  { key: 'vk', label: '维生素K', unit: 'μg/d', group: '维生素' },
  { key: 'vb1', label: '维生素B1', unit: 'mg/d', group: '维生素' },
  { key: 'vb2', label: '维生素B2', unit: 'mg/d', group: '维生素' },
  { key: 'vb6', label: '维生素B6', unit: 'mg/d', group: '维生素' },
  { key: 'vb12', label: '维生素B12', unit: 'μg/d', group: '维生素' },
  { key: 'vc', label: '维生素C', unit: 'mg/d', group: '维生素' },
  { key: 'niacin', label: '烟酸(尼克酸)', unit: 'mgNE/d', group: '维生素' },
  { key: 'pantothenic', label: '泛酸', unit: 'mg/d', group: '维生素' },
  { key: 'folate', label: '叶酸', unit: 'μgDFE/d', group: '维生素' },
  { key: 'biotin', label: '生物素', unit: 'μg/d', group: '维生素' },
  { key: 'choline', label: '胆碱', unit: 'mg/d', group: '维生素' },
  { key: 'fiber', label: '膳食纤维', unit: 'g/d', group: '膳食纤维' },
  { key: 'fiberSoluble', label: '可溶性膳食纤维', unit: 'g/d', group: '膳食纤维' },
  { key: 'fiberInsoluble', label: '不可溶性膳食纤维', unit: 'g/d', group: '膳食纤维' }
]

export const MACRO_SYNC_KEYS = [
  'energyPerKg', 'energy', 'energyKj',
  'proteinRatio', 'fatRatio', 'carbRatio',
  'proteinPerKg', 'protein', 'fatPerKg', 'fat', 'carbPerKg', 'carb'
]

export function microGroups() {
  const map = {}
  MICRO_FIELDS.forEach((f) => {
    if (!map[f.group]) map[f.group] = []
    map[f.group].push(f)
  })
  return map
}