function flattenOptions(item) {
  const flat = []
  ;(item.options || []).forEach((o) => flat.push(o))
  ;(item.optionGroups || []).forEach((g) => {
    ;(g.options || []).forEach((o) => flat.push(o))
  })
  return flat
}

function parseMultiValue(raw) {
  if (raw == null || raw === '') return []
  if (Array.isArray(raw)) return raw.map(String)
  const t = String(raw).trim()
  if (t.startsWith('[')) {
    try {
      return JSON.parse(t).map(String)
    } catch (e) {
      /* ignore */
    }
  }
  return t.split(',').map((s) => s.trim()).filter(Boolean)
}

function findItem(definition, itemId) {
  let found = null
  ;(definition.sections || []).forEach((sec) => {
    ;(sec.items || []).forEach((item) => {
      if (item.id === itemId) found = item
    })
  })
  return found
}

function scoreItem(item, answers) {
  const type = item.type || 'radio'
  const raw = answers[item.id]
  if (type === 'checkbox') {
    const selected = parseMultiValue(raw)
    const flat = flattenOptions(item)
    if (!selected.length) {
      return { score: 0, optionLabel: '-' }
    }
    if (item.scoreMode === 'max') {
      let max = 0
      const labels = []
      selected.forEach((v) => {
        const o = flat.find((x) => String(x.value) === String(v))
        const os = o ? Number(o.score) || 0 : 0
        if (os > max) max = os
        labels.push(o ? o.label : v)
      })
      return { score: max, optionLabel: labels.join('、') }
    }
    return { score: Number(item.groupScore) || 0, optionLabel: selected.join('、') }
  }
  if (raw == null || raw === '') {
    return { score: 0, optionLabel: '-' }
  }
  const opt = flattenOptions(item).find((o) => String(o.value) === String(raw))
  return {
    score: opt ? Number(opt.score) || 0 : 0,
    optionLabel: opt ? opt.label : String(raw)
  }
}

function matchRule(rules, total) {
  return (rules || []).find((r) => {
    if (r.minScore == null && r.maxScore == null) return false
    const min = r.minScore == null ? -Infinity : Number(r.minScore)
    const max = r.maxScore == null ? Infinity : Number(r.maxScore)
    return total >= min && total <= max
  })
}

function findRuleByKey(rules, key) {
  return (rules || []).find((r) => r.key === key) || null
}

function scoreNrsInpatient(definition, answers) {
  const anthro = scoreItem(findItem(definition, 'anthroScore'), answers)
  const wl = scoreItem(findItem(definition, 'weightLossScore'), answers)
  const intake = scoreItem(findItem(definition, 'intakeReduceScore'), answers)
  const nutrition = Math.max(anthro.score, wl.score, intake.score)
  const disease = scoreItem(findItem(definition, 'diseaseScore'), answers)
  const age = scoreItem(findItem(definition, 'ageScore'), answers)
  const total = disease.score + nutrition + age.score
  const rule = matchRule(definition.resultRules, total)
  const detail = [
    { id: 'diseaseScore', label: '疾病评分', optionLabel: disease.optionLabel, score: disease.score },
    {
      id: 'nutrition',
      label: '营养状况受损（A/B/C 最高分）',
      optionLabel: `A ${anthro.score} / B ${wl.score} / C ${intake.score}`,
      score: nutrition
    },
    { id: 'ageScore', label: '年龄评分', optionLabel: age.optionLabel, score: age.score }
  ]
  return {
    score: total,
    rule,
    detail,
    risk: (rule && rule.risk) || 'low',
    result: (rule && (rule.text || rule.result)) || ''
  }
}

function scoreGlim(definition, answers) {
  const phen = Number(answers.phenotype || 0)
  const etio = Number(answers.etiology || 0)
  const total = phen + etio
  const hasP = phen > 0
  const hasE = etio > 0
  let rule
  if (hasP && hasE) {
    rule = total >= 3 ? findRuleByKey(definition.resultRules, 'sev') : findRuleByKey(definition.resultRules, 'mod')
  } else {
    rule = findRuleByKey(definition.resultRules, 'none')
  }
  return buildSumDetail(definition, answers, total, rule)
}

function scoreSga(definition, answers) {
  const keys = ['weightLoss', 'dietChange', 'giSymptom', 'activity', 'stress', 'muscle', 'fatLoss', 'edema']
  let countB = 0
  let countC = 0
  const detail = []
  keys.forEach((k) => {
    const item = findItem(definition, k)
    const part = scoreItem(item, answers)
    detail.push({ id: k, label: item ? item.label : k, optionLabel: part.optionLabel, score: part.score })
    const v = answers[k]
    if (v === 'C') countC += 1
    else if (v === 'B') countB += 1
  })
  let rule
  let score
  if (countC >= 5) {
    rule = findRuleByKey(definition.resultRules, 'C')
    score = 3
  } else if (countB >= 5) {
    rule = findRuleByKey(definition.resultRules, 'B')
    score = 2
  } else {
    rule = findRuleByKey(definition.resultRules, 'A')
    score = 1
  }
  return {
    score,
    rule,
    detail,
    risk: (rule && rule.risk) || 'low',
    result: (rule && (rule.text || rule.result)) || ''
  }
}

function buildSumDetail(definition, answers, total, rule) {
  const detail = []
  ;(definition.sections || []).forEach((section) => {
    ;(section.items || []).forEach((item) => {
      const part = scoreItem(item, answers)
      detail.push({
        id: item.id,
        label: item.label,
        optionLabel: part.optionLabel,
        score: part.score
      })
    })
  })
  return {
    score: total,
    rule,
    detail,
    risk: (rule && rule.risk) || 'low',
    result: (rule && (rule.text || rule.result)) || ''
  }
}

function scoreSum(definition, answers, round1dp) {
  const detail = []
  let total = 0
  ;(definition.sections || []).forEach((section) => {
    ;(section.items || []).forEach((item) => {
      const part = scoreItem(item, answers)
      total += part.score
      detail.push({
        id: item.id,
        label: item.label,
        optionLabel: part.optionLabel,
        score: part.score
      })
    })
  })
  if (round1dp) {
    total = Math.round(total * 10) / 10
  }
  const rule = matchRule(definition.resultRules, total)
  return {
    score: total,
    rule: rule || null,
    detail,
    risk: (rule && rule.risk) || 'low',
    result: (rule && (rule.text || rule.result)) || ''
  }
}

export function calcScaleScore(definition, answers) {
  if (!definition || !definition.sections) {
    return { score: 0, rule: null, detail: [], risk: 'low', result: '' }
  }
  const strategy = definition.scoringStrategy || 'sum'
  if (strategy === 'nrs-inpatient-max-nutrition') {
    return scoreNrsInpatient(definition, answers || {})
  }
  if (strategy === 'glim-phenotype-etiology') {
    return scoreGlim(definition, answers || {})
  }
  if (strategy === 'sga-grade-vote') {
    return scoreSga(definition, answers || {})
  }
  return scoreSum(definition, answers || {}, strategy === 'sum-round-1dp')
}

export function serializeAnswersForSubmit(answers, definition) {
  const out = {}
  ;(definition.sections || []).forEach((section) => {
    ;(section.items || []).forEach((item) => {
      const v = answers[item.id]
      if (item.type === 'checkbox') {
        const arr = parseMultiValue(v)
        out[item.id] = arr.join(',')
      } else if (v != null && v !== '') {
        out[item.id] = String(v)
      }
    })
  })
  return out
}

export { parseMultiValue, flattenOptions }