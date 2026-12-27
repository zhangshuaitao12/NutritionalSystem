import { basisPlainText } from '@/utils/diagnosisBasis'
import { hasPersonalTemplateName, listPersonalTemplates, savePersonalTemplate } from '@/utils/personalTemplates'

const BIZ = 'diagnosis'

function normalize(t) {
  if (!t) return null
  const items = t.items || []
  return {
    id: t.id,
    name: t.name || '未命名模板',
    scope: 'personal',
    scopeLabel: '个人',
    category: t.category || '其他',
    desc: t.desc || t.description || '',
    items: items.map((it) => ({
      code: it.code || it.icdCode,
      name: it.name || it.icdName || ''
    })),
    basis: t.basis || t.content || ''
  }
}

export function listDiagnosisPersonalTemplates() {
  return listPersonalTemplates(BIZ).map(normalize).filter(Boolean)
}

export function hasDiagnosisTemplateName(name) {
  return hasPersonalTemplateName(BIZ, name)
}

export function saveDiagnosisPersonalTemplate(payload) {
  const basis = String((payload && payload.basis) || '').trim()
  return savePersonalTemplate(BIZ, {
    name: payload.name,
    category: payload.category,
    desc: payload.desc,
    description: payload.desc,
    items: payload.items || [],
    basis,
    content: basisPlainText(basis)
  })
}