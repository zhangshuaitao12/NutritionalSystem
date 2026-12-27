/** 会诊申请单状态（对齐 ConsultMock.getApplyStatus） */
export function recordForTask(records, taskId) {
  if (!taskId || !records || !records.length) return null
  return records.find((r) => r.taskId === taskId && r.status !== 'void') || null
}

export function applyStatus(task, record) {
  if (!task) return 'pending'
  if (task.status === 'done') return 'submitted'
  if (task.status === 'void') return 'void'
  if (record) {
    if (record.status === 'draft') return 'draft'
    if (record.status === 'submitted') return 'submitted'
  }
  return 'pending'
}

export function applyStatusLabel(status) {
  if (status === 'draft') return '草稿'
  if (status === 'submitted') return '已提交'
  if (status === 'void') return '已作废'
  return '待会诊'
}

export function isApplyEditable(status) {
  return status === 'pending' || status === 'draft'
}

export function formatConsultDt(v) {
  if (!v) return '-'
  const s = String(v).replace('T', ' ')
  return s.length >= 16 ? s.slice(0, 16) : s
}

export function stripRichText(html) {
  return String(html || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

export function plainLinesToHtml(text) {
  return String(text || '')
    .split(/\n+/)
    .map((line) => String(line || '').trim())
    .filter(Boolean)
    .map((line) => '<p>' + line.replace(/&/g, '&amp;').replace(/</g, '&lt;') + '</p>')
    .join('')
}

export function taskCaseSummary(task) {
  if (!task) return '-'
  if (task.caseSummary && String(task.caseSummary).trim()) return task.caseSummary
  if (task.assessSummary && String(task.assessSummary).trim() && task.assessSummary !== '-') {
    return task.assessSummary
  }
  return '-'
}

export function toEditorHtml(content) {
  const s = String(content || '')
  if (!s.trim()) return ''
  if (/<[a-z][\s\S]*>/i.test(s)) return s
  return '<p>' + s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/\n/g, '<br>') + '</p>'
}