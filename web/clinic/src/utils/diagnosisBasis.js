export function basisPlainText(html) {
  return String(html == null ? '' : html)
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/(p|div|li|h[1-6])>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&amp;/gi, '&')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}

export function basisIsEmpty(html) {
  return !basisPlainText(html)
}

export function plainToBasisHtml(text) {
  const t = String(text == null ? '' : text).trim()
  if (!t) return ''
  if (/<[a-z][\s\S]*>/i.test(t)) return t
  return t
    .split(/\n/)
    .map((line) => `<p>${escapeHtml(line)}</p>`)
    .join('')
}

export function escapeHtml(str) {
  return String(str == null ? '' : str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

export function formatBasisViewHtml(basis) {
  const b = String(basis == null ? '' : basis).trim()
  if (!b) return '—'
  if (/<[a-z][\s\S]*>/i.test(b)) return b
  return escapeHtml(b).replace(/\n/g, '<br>')
}

export function appendBasisHtml(existing, texts) {
  let html = String(existing || '').trim()
  ;(texts || []).forEach((t) => {
    const block = plainToBasisHtml(t)
    if (!block) return
    const plain = basisPlainText(block)
    if (basisPlainText(html).indexOf(plain) >= 0) return
    html = html ? html + block : block
  })
  return html
}