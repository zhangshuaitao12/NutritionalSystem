/** 统一展示：yyyy-MM-dd HH:mm:ss / yyyy-MM-dd */

const ISO_DT = /^(\d{4}-\d{2}-\d{2})[T ](\d{2}:\d{2})(?::(\d{2}))?(?:\.\d+)?(?:Z|[+-]\d{2}:?\d{2})?$/
const DATE_ONLY = /^\d{4}-\d{2}-\d{2}$/

export function formatDateTime(value) {
  if (value == null || value === '') return ''
  if (typeof value === 'number') {
    const d = new Date(value)
    if (Number.isNaN(d.getTime())) return ''
    return padDateTime(d)
  }
  const s = String(value).trim()
  if (!s) return ''
  if (DATE_ONLY.test(s)) return s
  const m = s.match(ISO_DT)
  if (m) return `${m[1]} ${m[2]}:${m[3] || '00'}`
  return s.replace('T', ' ').replace(/\.\d+.*$/, '').slice(0, 19)
}

export function formatDate(value) {
  const full = formatDateTime(value)
  return full ? full.slice(0, 10) : ''
}

function padDateTime(d) {
  const p = (n) => (n < 10 ? '0' + n : '' + n)
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`
}

/** 递归把响应里的 ISO 时间字符串规范成 yyyy-MM-dd HH:mm:ss */
export function normalizeDateFields(input) {
  if (input == null) return input
  if (typeof input === 'string') {
    if (ISO_DT.test(input)) return formatDateTime(input)
    return input
  }
  if (Array.isArray(input)) return input.map(normalizeDateFields)
  if (typeof input === 'object') {
    const out = {}
    Object.keys(input).forEach((k) => {
      out[k] = normalizeDateFields(input[k])
    })
    return out
  }
  return input
}
