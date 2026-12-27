const PREFIX = 'hy-biz-tpl-'

function key(biz) {
  return PREFIX + (biz || 'common')
}

export function hasPersonalTemplateName(biz, name) {
  const n = String(name || '').trim()
  if (!n) return false
  return listPersonalTemplates(biz).some((t) => String(t.name || '').trim() === n)
}

export function listPersonalTemplates(biz) {
  try {
    const raw = localStorage.getItem(key(biz))
    const list = raw ? JSON.parse(raw) : []
    return Array.isArray(list) ? list : []
  } catch (e) {
    return []
  }
}

export function savePersonalTemplate(biz, tpl) {
  const list = listPersonalTemplates(biz)
  const row = {
    id: 'p-' + Date.now(),
    scope: 'personal',
    name: (tpl && tpl.name) || '未命名模板',
    category: (tpl && tpl.category) || '个人',
    description: (tpl && tpl.description) || (tpl && tpl.desc) || '',
    desc: (tpl && tpl.desc) || (tpl && tpl.description) || '',
    content: (tpl && tpl.content) || '',
    basis: (tpl && tpl.basis) || '',
    items: (tpl && tpl.items) || [],
    createdAt: new Date().toISOString()
  }
  list.unshift(row)
  localStorage.setItem(key(biz), JSON.stringify(list.slice(0, 50)))
  return row
}
