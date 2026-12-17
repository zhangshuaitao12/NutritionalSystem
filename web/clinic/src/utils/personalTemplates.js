const PREFIX = 'hy-biz-tpl-'

function key(biz) {
  return PREFIX + (biz || 'common')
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
    description: (tpl && tpl.description) || '',
    content: (tpl && tpl.content) || '',
    createdAt: new Date().toISOString()
  }
  list.unshift(row)
  localStorage.setItem(key(biz), JSON.stringify(list.slice(0, 50)))
  return row
}
