/** 对齐 1216 patient-lab.js openTrendModal 折线图 SVG */

export function formatLabTimeShort(t) {
  const s = String(t || '')
  const m = /^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})/.exec(s)
  if (!m) return s || '-'
  return m[1].slice(2) + '/' + m[2] + '/' + m[3] + ' ' + m[4] + ':' + m[5]
}

function escAttr(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/"/g, '&quot;')
}

/**
 * @param {Array<{ reportTime?: string, resultValue?: string, unit?: string }>} series
 * @returns {{ html: string, mode: 'empty'|'single'|'chart' }}
 */
export function buildLabTrendChartHtml(series) {
  const list = series || []
  if (list.length < 1) {
    return { html: '<div class="lab-trend-empty">暂无历史数据</div>', mode: 'empty' }
  }
  if (list.length === 1) {
    const p = list[0]
    const val = p.resultValue != null ? p.resultValue : ''
    const unit = p.unit ? ' ' + p.unit : ''
    return {
      html:
        '<div class="lab-trend-empty">仅 1 次结果：' +
        escAttr(val) +
        escAttr(unit) +
        '</div>',
      mode: 'single'
    }
  }

  const nums = list.map((p) => parseFloat(p.resultValue))
  const valid = nums.filter((n) => !isNaN(n))
  if (valid.length < 2) {
    return {
      html: '<div class="lab-trend-empty">数值不足，无法绘制曲线</div>',
      mode: 'single'
    }
  }

  let min = Math.min.apply(null, valid)
  let max = Math.max.apply(null, valid)
  const pad = max === min ? 1 : (max - min) * 0.15
  min -= pad
  max += pad
  const w = 520
  const h = 160
  const ml = 36
  const mr = 16
  const mt = 16
  const mb = 28
  const pts = []
  list.forEach((p, i) => {
    const v = parseFloat(p.resultValue)
    if (isNaN(v)) return
    const x = ml + (i / (list.length - 1)) * (w - ml - mr)
    const y = mt + (1 - (v - min) / (max - min)) * (h - mt - mb)
    pts.push({ x, y, p })
  })
  if (pts.length < 2) {
    return {
      html: '<div class="lab-trend-empty">数值不足，无法绘制曲线</div>',
      mode: 'single'
    }
  }

  const path = pts
    .map((pt, i) => (i === 0 ? 'M' : 'L') + pt.x.toFixed(1) + ' ' + pt.y.toFixed(1))
    .join(' ')
  const dots = pts
    .map(
      (pt) =>
        '<circle cx="' +
        pt.x.toFixed(1) +
        '" cy="' +
        pt.y.toFixed(1) +
        '" r="3.5" fill="var(--hy-color-primary,#066649)"/>'
    )
    .join('')
  const labels = pts
    .map((pt) => {
      const lbl = formatLabTimeShort(pt.p.reportTime).slice(0, 8)
      return (
        '<text x="' +
        pt.x.toFixed(1) +
        '" y="' +
        (h - 8) +
        '" text-anchor="middle" font-size="10" fill="#888">' +
        escAttr(lbl) +
        '</text>'
      )
    })
    .join('')

  return {
    html:
      '<svg viewBox="0 0 ' +
      w +
      ' ' +
      h +
      '" preserveAspectRatio="none">' +
      '<path d="' +
      path +
      '" fill="none" stroke="var(--hy-color-primary,#066649)" stroke-width="2"/>' +
      dots +
      labels +
      '</svg>',
    mode: 'chart'
  }
}

export function flagHtml(flag) {
  const f = String(flag || '').toUpperCase()
  if (f === 'H') return '<span class="lab-flag is-high">↑</span>'
  if (f === 'L') return '<span class="lab-flag is-low">↓</span>'
  return ''
}