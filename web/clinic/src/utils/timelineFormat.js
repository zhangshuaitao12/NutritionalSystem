export const TYPE_META = {
  admit: { label: '入院', short: '入院', tone: 'admit' },
  screen: { label: '筛查', short: '筛查', tone: 'screen' },
  assess: { label: '评估', short: '评估', tone: 'assess' },
  diagnosis: { label: '诊断', short: '诊断', tone: 'diagnosis' },
  treat: { label: '治疗', short: '治疗', tone: 'treat' },
  round: { label: '查房', short: '查房', tone: 'round' },
  consult: { label: '会诊', short: '会诊', tone: 'consult' },
  edu: { label: '宣教', short: '宣教', tone: 'edu' },
  lab: { label: '检验', short: '检验', tone: 'lab' }
}

export const TYPE_FILTERS = [
  { key: 'screen', label: '筛查' },
  { key: 'assess', label: '评估' },
  { key: 'diagnosis', label: '诊断' },
  { key: 'treat', label: '治疗' },
  { key: 'round', label: '查房' },
  { key: 'consult', label: '会诊' },
  { key: 'edu', label: '宣教' },
  { key: 'lab', label: '检验' }
]

const TYPE_ORDER = Object.keys(TYPE_META)

export function formatCardDate(iso) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || '')
  if (!m) return iso || '-'
  return `${m[1].slice(2)}/${m[2]}/${m[3]}`
}

export function weekdayLabel(iso) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || '')
  if (!m) return ''
  const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]))
  if (Number.isNaN(d.getTime())) return ''
  return ['周日', '周一', '周二', '周三', '周四', '周五', '周六'][d.getDay()]
}

export function timePart(timeStr) {
  const s = String(timeStr || '').replace('T', ' ')
  if (s.length >= 16) return s.slice(11, 16)
  return s
}

export function filterEvents(events, typeFilter, dateFrom, dateTo) {
  return events.filter((ev) => {
    if (dateFrom && ev.date < dateFrom) return false
    if (dateTo && ev.date > dateTo) return false
    if (typeFilter && typeFilter !== 'all' && ev.type !== typeFilter) return false
    return true
  })
}

export function groupByDate(events) {
  const days = []
  const map = {}
  events.forEach((e) => {
    if (!map[e.date]) {
      map[e.date] = { date: e.date, items: [], types: [] }
      days.push(map[e.date])
    }
    map[e.date].items.push(e)
    if (!map[e.date].types.includes(e.type)) {
      map[e.date].types.push(e.type)
    }
  })
  days.forEach((d) => {
    d.types.sort((a, b) => TYPE_ORDER.indexOf(a) - TYPE_ORDER.indexOf(b))
  })
  return days
}

export function itemsOf(day, type) {
  return (day.items || []).filter((e) => e.type === type)
}

export function fieldVal(ev, label) {
  const f = (ev.fields || []).find((x) => x.label === label)
  return f ? f.value : ''
}

export function screenAssessLine(ev) {
  const scale = fieldVal(ev, '量表') || ev.title || '-'
  const score = fieldVal(ev, '评分')
  const result = fieldVal(ev, '结论') || ev.summary || '-'
  const scoreText = score && score !== '-' ? `${score} 分` : '-'
  return `${scale}：${scoreText}，${result}`
}

export function htmlToPlainText(html) {
  let s = String(html == null ? '' : html)
  if (!s) return ''
  s = s
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/p>/gi, '\n')
    .replace(/<\/div>/gi, '\n')
    .replace(/<\/li>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
  return s.replace(/\s+\n/g, '\n').replace(/\n{3,}/g, '\n\n').replace(/[ \t]+/g, ' ').trim()
}

export function diagLine(ev) {
  const basis = htmlToPlainText(fieldVal(ev, '依据'))
  const name = fieldVal(ev, '诊断') || ev.title || '-'
  return basis && basis !== '-' ? `${name}；依据：${basis}` : name
}

export function settingLine(ev) {
  const energy = fieldVal(ev, '能量')
  const protein = fieldVal(ev, '蛋白')
  const st = fieldVal(ev, '状态') || ev.status || '-'
  return `营养设定：能量 ${energy || '-'}，蛋白 ${protein || '-'}，状态 ${st}`
}

export function isSettingEvent(ev) {
  return ev.id && String(ev.id).startsWith('setting-')
}

export function isOrderEvent(ev) {
  return ev.id && String(ev.id).startsWith('order-')
}

export function labMetaFields(ev) {
  return (ev.fields || []).filter((f) => ['标本', '类型', '摘要'].includes(f.label))
}

export function labItemFields(ev) {
  return (ev.fields || []).filter((f) => !['标本', '类型', '摘要'].includes(f.label))
}

export function parseLabFlag(value) {
  const v = String(value || '')
  if (v.includes('↑')) return 'H'
  if (v.includes('↓')) return 'L'
  return ''
}

/** 打印用单行摘要（对齐总览右侧分区展示，去掉 HTML） */
export function eventPrintText(ev) {
  if (!ev) return '-'
  const t = ev.type
  if (t === 'screen' || t === 'assess') return screenAssessLine(ev)
  if (t === 'diagnosis') return diagLine(ev)
  if (t === 'treat' && isSettingEvent(ev)) return settingLine(ev)
  if (t === 'treat' && isOrderEvent(ev)) {
    const kind = fieldVal(ev, '类型')
    const item = fieldVal(ev, '项目')
    const st = fieldVal(ev, '状态') || ev.status
    return [kind, item, st].filter((x) => x && x !== '-').join(' · ') || htmlToPlainText(ev.summary) || ev.title || '-'
  }
  if (t === 'round') return htmlToPlainText(fieldVal(ev, '内容') || ev.summary) || '-'
  if (t === 'consult') return htmlToPlainText(fieldVal(ev, '意见') || ev.summary) || '-'
  if (t === 'edu') {
    const title = ev.title || fieldVal(ev, '标题') || '-'
    const typeLabel = fieldVal(ev, '类型') || '营养宣教'
    return `${title}（${typeLabel}）`
  }
  if (t === 'lab') {
    const parts = labMetaFields(ev).map((f) => `${f.label}：${f.value}`)
    return parts.length ? parts.join('；') : htmlToPlainText(ev.summary) || ev.title || '-'
  }
  if (t === 'admit') return htmlToPlainText(fieldVal(ev, '入院诊断') || ev.summary) || '-'
  return htmlToPlainText(ev.summary) || ev.title || '-'
}