export function calcScaleScore(definition, answers) {
  if (!definition || !definition.sections) {
    return { score: 0, rule: null, detail: [], risk: 'low', result: '' }
  }
  let total = 0
  const detail = []
  definition.sections.forEach((section) => {
    ;(section.items || []).forEach((item) => {
      const value = answers[item.id]
      if (value == null || value === '') {
        detail.push({ id: item.id, label: item.label, optionLabel: '-', score: 0 })
        return
      }
      const opt = (item.options || []).find((o) => String(o.value) === String(value))
      const score = opt ? Number(opt.score) || 0 : 0
      total += score
      detail.push({
        id: item.id,
        label: item.label,
        optionLabel: opt ? opt.label : String(value),
        score
      })
    })
  })
  const rule = (definition.resultRules || []).find((r) => {
    const min = r.minScore == null ? -Infinity : Number(r.minScore)
    const max = r.maxScore == null ? Infinity : Number(r.maxScore)
    return total >= min && total <= max
  })
  return {
    score: total,
    rule: rule || null,
    detail,
    risk: (rule && rule.risk) || 'low',
    result: (rule && (rule.text || rule.result)) || ''
  }
}

export function riskTagType(risk) {
  if (risk === 'high') return 'danger'
  if (risk === 'mid') return 'warning'
  return 'success'
}

export function riskLabel(risk) {
  if (risk === 'high') return '高'
  if (risk === 'mid') return '中'
  return '低'
}
