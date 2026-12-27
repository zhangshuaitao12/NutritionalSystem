/**
 * 从 1216 原型 mock 导出量表 JSON 到 server/src/main/resources/scales/
 * 用法: node scripts/export-scales-from-1216.js
 */
const fs = require('fs')
const path = require('path')
const vm = require('vm')

const ROOT = path.join(__dirname, '..')
const MOCK_SCREEN = path.join('D:', 'code', '华医汇宇智能营养诊疗系统1216', '原型设计', 'html', 'js', 'mock-screening.js')
const MOCK_ASSESS = path.join('D:', 'code', '华医汇宇智能营养诊疗系统1216', '原型设计', 'html', 'js', 'mock-assessment.js')
const OUT_DIR = path.join(ROOT, 'server', 'src', 'main', 'resources', 'scales')

function loadMock(filePath, exportName) {
  const src = fs.readFileSync(filePath, 'utf8')
  const ctx = { window: {}, console }
  vm.runInNewContext(src, ctx)
  return ctx.window[exportName]
}

const ScreeningMock = loadMock(MOCK_SCREEN, 'ScreeningMock')
const AssessmentMock = loadMock(MOCK_ASSESS, 'AssessmentMock')

const CUSTOM_SCORING = {
  'nrs2002-inpatient': 'nrs-inpatient-max-nutrition',
  glim: 'glim-phenotype-etiology',
  sga: 'sga-grade-vote',
  mna: 'sum-round-1dp'
}

function serializeSections(sections) {
  if (!sections) return []
  return sections.map((sec) => ({
    id: sec.id,
    title: sec.title,
    items: (sec.items || []).map((item) => {
      const out = {
        id: item.id,
        type: item.type || 'radio',
        required: item.required !== false,
        label: item.label
      }
      if (item.scoreMode) out.scoreMode = item.scoreMode
      if (item.groupScore != null) out.groupScore = item.groupScore
      if (item.options) {
        out.options = item.options.map((o) => ({
          value: String(o.value),
          label: o.label,
          score: Number(o.score) || 0
        }))
      }
      if (item.optionGroups) {
        out.optionGroups = item.optionGroups.map((g) => ({
          title: g.title,
          options: (g.options || []).map((o) => ({
            value: String(o.value),
            label: o.label,
            score: Number(o.score) || 0
          }))
        }))
      }
      return out
    })
  }))
}

function deriveResultRules(template, scoreFn) {
  if (template.resultRules && template.resultRules.length) {
    const rules = []
    for (const r of template.resultRules) {
      if (typeof r.match === 'function') {
        continue
      }
      rules.push({
        key: r.key,
        minScore: r.minScore,
        maxScore: r.maxScore,
        result: r.result || r.text,
        risk: r.risk || 'low',
        advice: r.advice || '',
        text: r.text || r.result
      })
    }
    if (rules.length) return rules
  }
  const buckets = []
  for (let total = 0; total <= 30; total += 1) {
    const ans = {}
    let outcome
  try {
      if (scoreFn.length >= 2) {
        outcome = scoreFn(total, ans)
      } else {
        outcome = scoreFn(total)
      }
    } catch (e) {
      continue
    }
    if (!outcome) continue
    const text = outcome.result || outcome.text || ''
    const risk = outcome.risk || 'low'
    const key = outcome.grade || outcome.score || text
    buckets.push({ total, text, risk, key: String(key) })
  }
  if (!buckets.length) return []
  const uniq = []
  buckets.forEach((b) => {
    if (!uniq.find((u) => u.text === b.text && u.risk === b.risk)) uniq.push(b)
  })
  const rules = []
  for (const u of uniq) {
    const totals = buckets.filter((b) => b.text === u.text).map((b) => b.total)
    rules.push({
      key: u.key.replace(/\s/g, '_').slice(0, 32),
      minScore: Math.min(...totals),
      maxScore: Math.max(...totals),
      result: u.text,
      risk: u.risk,
      text: u.text
    })
  }
  rules.sort((a, b) => (a.minScore || 0) - (b.minScore || 0))
  return rules
}

function buildJson(template, bizType, scoreAnswers) {
  const code = template.id
  const scored = scoreAnswers(template, {})
  let resultRules = []
  if (template.calcResult) {
    resultRules = deriveResultRules(template, template.calcResult.bind(template))
  }
  if (!resultRules.length && template.resultRules) {
    for (const r of template.resultRules) {
      if (r.minScore != null || r.maxScore != null) {
        resultRules.push({
          key: r.key,
          minScore: r.minScore,
          maxScore: r.maxScore,
          result: r.result || r.text,
          risk: r.risk || 'low',
          text: r.text || r.result
        })
      }
    }
  }
  const json = {
    code,
    bizType,
    name: template.name,
    fullName: template.fullName || template.name,
    category: template.category || '',
    version: template.version || 'v1.0',
    refSource: template.refSource || template.source || '',
    description: template.desc || template.description || '',
    needAnthropometry: !!(template.anthropometry || template.needAnthropometry),
    scoreUnit: scored.scoreUnit || '分',
    scoringStrategy: CUSTOM_SCORING[code] || (template.calcScoreDetail ? 'custom-detail' : 'sum'),
    resultRules,
    sections: serializeSections(template.sections)
  }
  if (code === 'nrs2002-inpatient') {
    json.scoringStrategy = 'nrs-inpatient-max-nutrition'
    json.resultRules = [
      {
        key: 'high',
        minScore: 3,
        maxScore: 99,
        result: '患者存在营养风险，需要营养治疗，请通知营养科。',
        risk: 'high',
        advice: '建议启动营养治疗并通知营养科',
        text: '患者存在营养风险，需要营养治疗，请通知营养科。'
      },
      {
        key: 'low',
        minScore: 0,
        maxScore: 2,
        result:
          '患者需每周进行重新筛查。如患者安排进行重大手术，需考虑预防性营养治疗以避免相关风险。',
        risk: 'low',
        advice: '建议每周复筛',
        text: '患者需每周进行重新筛查。如患者安排进行重大手术，需考虑预防性营养治疗以避免相关风险。'
      }
    ]
  }
  if (code === 'glim') {
    json.scoringStrategy = 'glim-phenotype-etiology'
    json.resultRules = [
      { key: 'none', result: '不符合 GLIM 营养不良诊断', risk: 'low', text: '不符合 GLIM 营养不良诊断' },
      { key: 'mod', result: '中度营养不良', risk: 'mid', text: '中度营养不良' },
      { key: 'sev', result: '重度营养不良', risk: 'high', text: '重度营养不良' }
    ]
  }
  if (code === 'sga') {
    json.scoringStrategy = 'sga-grade-vote'
    json.scoreUnit = '级'
    json.resultRules = [
      { key: 'A', result: '营养良好（SGA-A 级）', risk: 'low', text: '营养良好（SGA-A 级）' },
      { key: 'B', result: '中度营养不良（SGA-B 级）', risk: 'mid', text: '中度营养不良（SGA-B 级）' },
      { key: 'C', result: '重度营养不良（SGA-C 级）', risk: 'high', text: '重度营养不良（SGA-C 级）' }
    ]
  }
  return json
}

function exportSet(mock, bizType, scoreAnswers) {
  const templates = mock.getTemplates()
  for (const t of templates) {
    const json = buildJson(t, bizType, scoreAnswers)
    const outPath = path.join(OUT_DIR, json.code + '.json')
    fs.writeFileSync(outPath, JSON.stringify(json, null, 2), 'utf8')
    console.log('wrote', json.code, bizType)
  }
}

if (!fs.existsSync(OUT_DIR)) fs.mkdirSync(OUT_DIR, { recursive: true })
exportSet(ScreeningMock, 'screening', ScreeningMock.scoreAnswers)
exportSet(AssessmentMock, 'assessment', AssessmentMock.scoreAnswers)
console.log('done', OUT_DIR)