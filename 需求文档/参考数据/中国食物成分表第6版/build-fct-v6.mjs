/**
 * 将 Sanotsu/china-food-composition-data 的 food_composition_full.csv
 * 转为华医汇宇系统对齐的 JSON（nutrients 键对齐 mock-therapy NUTRIENT_KEYS）。
 *
 * 用法：
 *   node build-fct-v6.mjs [csv路径]
 * 默认读取同目录或环境变量 CFCT_CSV；也可传入绝对路径。
 */
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

const FIELD_MAP = {
  water: 'water',
  energy: 'energyKCal',
  energyKj: 'energyKJ',
  protein: 'protein',
  fat: 'fat',
  carb: 'CHO',
  fiber: 'dietaryFiber',
  cholesterol: 'cholesterol',
  ash: 'ash',
  va: 'vitaminA',
  carotene: 'carotene',
  retinol: 'retinol',
  vb1: 'thiamin',
  vb2: 'riboflavin',
  niacin: 'niacin',
  vc: 'vitaminC',
  ve: 'vitaminETotal',
  veAlpha: 'vitaminE1',
  veBetaGamma: 'vitaminE2',
  veDelta: 'vitaminE3',
  ca: 'Ca',
  p: 'P',
  k: 'K',
  na: 'Na',
  mg: 'Mg',
  fe: 'Fe',
  zn: 'Zn',
  se: 'Se',
  cu: 'Cu',
  mn: 'Mn',
}

/** 临床膳食常用：代表值优先 + 常见原材 */
const CLINICAL_CODES = new Set([
  '012001x', // 稻米代表值
  '012101', // 粳米标一
  '011201x', // 小麦粉代表值
  '011301x', // 挂面代表值
  '011305x', // 面条生代表值
  '015101', // 小米
  '013103', // 玉米黄干
  '031101x', // 黄豆代表值（若有）
  '031201', // 豆腐
  '081101x', // 猪肉代表值
  '082101x', // 牛肉代表值
  '082108x', // 牛肉瘦代表值
  '091101x', // 鸡代表值
  '121101x', // 草鱼等常见鱼（按名筛）
  '111101x', // 鸡蛋代表值
  '101101x', // 牛乳代表值
  '102001', // 酸奶
  '191001', // 大豆油
])

const CLINICAL_NAME_RE =
  /(代表值|粳米（标一）|小麦粉（富强粉|挂面（代表|小米$|玉米（黄|黄豆|豆腐（北|猪肉（瘦|牛肉（里脊|鸡（代表|草鱼|带鱼|鲤鱼|鸡蛋（代表|牛乳（代表|纯牛奶|酸奶（代表|大白菜|小白菜|菠菜|番茄|黄瓜|茄子|土豆|马铃薯|胡萝卜|白萝卜|苹果|香蕉|橙子|香菇|木耳|大豆油|花生油|菜籽油)/

function parseVal(s) {
  if (s == null) return { value: null, flag: 'missing' }
  let t = String(s).trim()
  if (!t || t === '—' || t === '-' || t === '–' || t === '－') return { value: null, flag: 'na' }
  if (/^tr$/i.test(t)) return { value: 0, flag: 'trace' }
  let foreign = false
  if (t.endsWith('*')) {
    foreign = true
    t = t.slice(0, -1).trim()
  }
  t = t.replace(/,/g, '')
  const n = Number(t)
  if (Number.isFinite(n)) return { value: n, flag: foreign ? 'foreign' : 'ok' }
  return { value: null, flag: 'unparsed' }
}

function splitCat(cat) {
  const s = String(cat || '').trim()
  const i = s.indexOf('-')
  if (i < 0) return { category: s, subCategory: '', categoryKey: s }
  return {
    category: s.slice(0, i).trim(),
    subCategory: s.slice(i + 1).trim(),
    categoryKey: s,
  }
}

function parseCsv(text) {
  const lines = text.replace(/^\uFEFF/, '').split(/\r?\n/).filter((l) => l.length)
  const headers = splitCsvLine(lines[0])
  const rows = []
  for (let i = 1; i < lines.length; i++) {
    const cols = splitCsvLine(lines[i])
    if (cols.length < headers.length) continue
    const row = {}
    headers.forEach((h, idx) => {
      row[h] = cols[idx]
    })
    rows.push(row)
  }
  return rows
}

function splitCsvLine(line) {
  const out = []
  let cur = ''
  let inQ = false
  for (let i = 0; i < line.length; i++) {
    const c = line[i]
    if (inQ) {
      if (c === '"') {
        if (line[i + 1] === '"') {
          cur += '"'
          i++
        } else inQ = false
      } else cur += c
    } else if (c === '"') inQ = true
    else if (c === ',') {
      out.push(cur)
      cur = ''
    } else cur += c
  }
  out.push(cur)
  return out
}

function toFood(r) {
  const cs = splitCat(r.category)
  const nutrients = {}
  const flags = {}
  for (const [nk, src] of Object.entries(FIELD_MAP)) {
    const p = parseVal(r[src])
    nutrients[nk] = p.value
    if (p.flag !== 'ok') flags[nk] = p.flag
  }
  const edible = parseVal(r.edible)
  const code = String(r.foodCode || '')
  const name = String(r.foodName || '')
  const food = {
    code,
    name,
    nameEn: r.englishName ? String(r.englishName) : null,
    category: cs.category,
    subCategory: cs.subCategory,
    categoryKey: cs.categoryKey,
    edible: edible.value,
    isRepresentative: code.endsWith('x') || /代表值/.test(name),
    remark: !r.remark || r.remark === '—' ? '' : String(r.remark),
    basis: 'per_100g_edible_portion',
    nutrients,
  }
  if (Object.keys(flags).length) food.flags = flags
  return food
}

function main() {
  const csvArg = process.argv[2]
  const candidates = [
    csvArg,
    process.env.CFCT_CSV,
    path.join(__dirname, 'food_composition_full.csv'),
    path.join(process.env.TEMP || '/tmp', 'food_composition_full.csv'),
  ].filter(Boolean)

  const csvPath = candidates.find((p) => fs.existsSync(p))
  if (!csvPath) {
    console.error('未找到 CSV。请传入路径，或先下载：')
    console.error(
      'https://raw.githubusercontent.com/Sanotsu/china-food-composition-data/main/json_data_v3_20260825_qwen38max_kimi_k3_fixed_en/food_composition_full.csv',
    )
    process.exit(1)
  }

  const rows = parseCsv(fs.readFileSync(csvPath, 'utf8'))
  const foods = rows.map(toFood)
  const catMap = new Map()
  for (const f of foods) {
    catMap.set(f.categoryKey, (catMap.get(f.categoryKey) || 0) + 1)
  }
  const categories = [...catMap.entries()]
    .sort((a, b) => a[0].localeCompare(b[0], 'zh-CN'))
    .map(([key, count]) => {
      const i = key.indexOf('-')
      return {
        key,
        category: i < 0 ? key : key.slice(0, i),
        subCategory: i < 0 ? '' : key.slice(i + 1),
        count,
      }
    })

  const meta = {
    title: '中国食物成分表标准版（第6版）· 能量和食物一般营养成分',
    sourceBook: '杨月欣 主编.《中国食物成分表》标准版 第6版. 北京大学医学出版社',
    sourceWeb:
      'https://foodsect.com/d/1932-zhong-guo-shi-wu-cheng-fen-biao-biao-zhun-ban-di-6-ban-neng-liang-he-shi-wu-yi-ban-ying-yang-cheng-fen',
    sourceStructured:
      'https://github.com/Sanotsu/china-food-composition-data (json_data_v3_*_fixed_en)',
    copyright:
      '原书版权归原作者及出版社所有。本文件由公开 OCR/结构化数据整理，仅供华医汇宇原型与需求准备；正式商用须取得授权数据源，并以正式出版物为准。',
    ocrDisclaimer:
      '电子内容基于 OCR/视觉识别，可能存在错误；Tr=痕迹量按 0；—/空=缺失(null)；带*为引用国外数据。',
    nutrientBasis: '每100g可食部',
    foodCount: foods.length,
    categoryCount: categories.length,
    generatedAt: new Date().toISOString().slice(0, 10),
    systemNutrientKeyMap: {
      energy: 'energyKCal → energy (kcal)',
      energyKj: 'energyKJ',
      protein: 'protein',
      fat: 'fat',
      carb: 'CHO',
      fiber: 'dietaryFiber',
      na: 'Na',
      k: 'K',
      ca: 'Ca',
      mg: 'Mg',
      p: 'P',
      fe: 'Fe',
      zn: 'Zn',
      cu: 'Cu',
      mn: 'Mn',
      se: 'Se',
      va: 'vitaminA (μg RAE)',
      vb1: 'thiamin',
      vb2: 'riboflavin',
      niacin: 'niacin',
      vc: 'vitaminC',
      ve: 'vitaminETotal',
    },
    missingInBookVsSystem: [
      'cl',
      'i',
      'mo',
      'f',
      'cr',
      'vd',
      'vk',
      'vb6',
      'vb12',
      'pantothenic',
      'folate',
      'biotin',
      'choline',
      'fiberSoluble',
      'fiberInsoluble',
    ],
  }

  const full = { meta, categories, foods }
  const fullPath = path.join(__dirname, 'china-fct-v6.full.json')
  fs.writeFileSync(fullPath, JSON.stringify(full, null, 2), 'utf8')

  // 样本：代表值 + 临床名匹配，每大类最多若干条
  const byCat = new Map()
  for (const f of foods) {
    const prefer =
      f.isRepresentative || CLINICAL_CODES.has(f.code) || CLINICAL_NAME_RE.test(f.name)
    if (!prefer) continue
    const list = byCat.get(f.category) || []
    list.push(f)
    byCat.set(f.category, list)
  }
  const sampleFoods = []
  for (const [, list] of [...byCat.entries()].sort((a, b) => a[0].localeCompare(b[0], 'zh-CN'))) {
    const reps = list.filter((x) => x.isRepresentative)
    const rest = list.filter((x) => !x.isRepresentative)
    const picked = [...reps, ...rest].slice(0, 8)
    sampleFoods.push(...picked)
  }
  // 若过少，再补各大类前 2 条
  if (sampleFoods.length < 80) {
    const have = new Set(sampleFoods.map((f) => f.code))
    const extras = []
    const per = new Map()
    for (const f of foods) {
      if (have.has(f.code)) continue
      const n = per.get(f.category) || 0
      if (n >= 2) continue
      per.set(f.category, n + 1)
      extras.push(f)
    }
    sampleFoods.push(...extras)
  }

  const sampleMeta = {
    ...meta,
    title: meta.title + '（临床膳食原型样本）',
    foodCount: sampleFoods.length,
    note: '子集：优先代表值与院内膳食常用食材，供原型演示；全量见 china-fct-v6.full.json',
  }
  const sampleCats = categories.filter((c) => sampleFoods.some((f) => f.categoryKey === c.key))
  const sample = { meta: sampleMeta, categories: sampleCats, foods: sampleFoods }
  const samplePath = path.join(__dirname, 'china-fct-v6.sample.json')
  fs.writeFileSync(samplePath, JSON.stringify(sample, null, 2), 'utf8')

  // 原型可直接引用的精简拷贝
  const protoDir = path.resolve(__dirname, '../../../原型设计/html/js/data')
  fs.mkdirSync(protoDir, { recursive: true })
  fs.writeFileSync(path.join(protoDir, 'china-fct-v6.sample.json'), JSON.stringify(sample, null, 2), 'utf8')

  const indexMd = buildIndexMd(meta, categories, sampleFoods.length)
  fs.writeFileSync(path.join(__dirname, 'README.md'), indexMd, 'utf8')

  console.log(`full:   ${fullPath} (${foods.length} foods)`)
  console.log(`sample: ${samplePath} (${sampleFoods.length} foods)`)
  console.log(`proto:  ${path.join(protoDir, 'china-fct-v6.sample.json')}`)
}

function buildIndexMd(meta, categories, sampleCount) {
  const byMajor = new Map()
  for (const c of categories) {
    const list = byMajor.get(c.category) || []
    list.push(c)
    byMajor.set(c.category, list)
  }
  let table = '| 大类 | 亚类数 | 条目数 |\n|------|--------|--------|\n'
  let total = 0
  for (const [maj, list] of [...byMajor.entries()].sort((a, b) => a[0].localeCompare(b[0], 'zh-CN'))) {
    const n = list.reduce((s, x) => s + x.count, 0)
    total += n
    table += `| ${maj} | ${list.length} | ${n} |\n`
  }
  table += `| **合计** | **${categories.length}** | **${total}** |\n`

  return `# 中国食物成分表标准版（第 6 版）· 能量和一般营养成分

> 供华医汇宇 **膳食医嘱 / 营养素分析** 原型与需求准备。  
> **版权**：${meta.copyright}  
> **数据质量**：${meta.ocrDisclaimer}

## 文件

| 文件 | 说明 |
|------|------|
| \`china-fct-v6.full.json\` | 全量 ${meta.foodCount} 条，61 亚类 |
| \`china-fct-v6.sample.json\` | 临床常用样本（约 ${sampleCount} 条） |
| \`build-fct-v6.mjs\` | 从 Sanotsu CSV 重新生成 |
| \`原型设计/html/js/data/china-fct-v6.sample.json\` | 原型侧同结构样本 |

## 数据口径

- 计量基础：${meta.nutrientBasis}
- 结构化来源：[Sanotsu/china-food-composition-data](${meta.sourceStructured.split(' ')[0]})
- 网页对照：[FoodSect 讨论帖](${meta.sourceWeb})
- 原书：${meta.sourceBook}

## 与系统营养素键对齐

本 JSON 的 \`foods[].nutrients\` 已映射到 \`mock-therapy.js\` 的 \`NUTRIENT_KEYS\` 常用键：

| 系统键 | 原表字段 | 单位 |
|--------|----------|------|
| energy | energyKCal | kcal |
| energyKj | energyKJ | kJ |
| protein / fat / carb | protein / fat / CHO | g |
| fiber | dietaryFiber | g |
| cholesterol | cholesterol | mg |
| va | vitaminA | μg RAE |
| vb1 / vb2 / niacin / vc / ve | thiamin / riboflavin / niacin / vitaminC / vitaminETotal | mg |
| ca / p / k / na / mg / fe / zn / se / cu / mn | Ca…Mn | mg 或 μg(Se) |

原书本表**未覆盖**、系统侧仍有的键（摄入按 0 / 另数据源补）：  
\`${meta.missingInBookVsSystem.join('` / `')}\`

### 特殊值

| 原值 | JSON |
|------|------|
| 数值 | number |
| \`Tr\` | \`0\`，\`flags[key]="trace"\` |
| \`—\` / 空 | \`null\`，\`flags[key]="na"\` |
| 带 \`*\` | 去星后的 number，\`flags[key]="foreign"\` |

## 条目结构

\`\`\`json
{
  "code": "012001x",
  "name": "稻米（代表值）",
  "nameEn": "Rice, grained",
  "category": "谷类及其制品",
  "subCategory": "稻米",
  "categoryKey": "谷类及其制品-稻米",
  "edible": 100,
  "isRepresentative": true,
  "remark": "",
  "basis": "per_100g_edible_portion",
  "nutrients": { "energy": 346, "protein": 7.9, "fat": 0.9, "carb": 77.2 },
  "flags": { "fiber": "na" }
}
\`\`\`

代码末尾 \`x\` 或名称含「代表值」→ \`isRepresentative: true\`，膳食配餐优先用代表值。

## 分类汇总

${table}

## 膳食治疗接入建议

1. **菜品/食材主数据**挂 \`foodCode\`，用量按可食部克数；营养素 = \`nutrients × (用量g / 100) × (edible/100)\`（若用量已按可食部计，则不再乘 edible）。
2. **代表值优先**：同名多条时默认 \`isRepresentative\`；无代表值再用产地备注条。
3. **与营养设定对照**：仅使用系统已有键；原书缺键不在本表硬补。
4. **正式环境**：替换为授权电子版/院内食材库；本 OCR 包仅作 0-1 原型。

## 重新生成

\`\`\`bash
# 下载 CSV 后
curl -L -o food_composition_full.csv "https://raw.githubusercontent.com/Sanotsu/china-food-composition-data/main/json_data_v3_20260825_qwen38max_kimi_k3_fixed_en/food_composition_full.csv"
node build-fct-v6.mjs ./food_composition_full.csv
\`\`\`

生成日期：${meta.generatedAt}
`
}

main()
