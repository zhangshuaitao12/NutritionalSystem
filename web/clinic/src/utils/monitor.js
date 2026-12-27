export function parseMonitorTime(str) {
  if (!str) return 0
  return new Date(String(str).replace(/-/g, '/')).getTime() || 0
}

export function dedupeMonitorPoints(points) {
  const map = new Map()
  ;(points || []).forEach((p) => {
    if (p && p.time) map.set(p.time, p)
  })
  return Array.from(map.values()).sort((a, b) => parseMonitorTime(a.time) - parseMonitorTime(b.time))
}

export function filterMonitorPoints(points, opts) {
  const list = (points || []).slice()
  const admitTs = parseMonitorTime((opts.admitDate || '') + ' 00:00:00')
  const out = list.filter((p) => {
    const ts = parseMonitorTime(p.time)
    if (opts.scope === 'current') {
      if (admitTs && ts < admitTs) return false
    } else {
      if (opts.rangeStart) {
        const rs = parseMonitorTime(opts.rangeStart + ' 00:00:00')
        if (ts < rs) return false
      }
      if (opts.rangeEnd) {
        const re = parseMonitorTime(opts.rangeEnd + ' 23:59:59')
        if (ts > re) return false
      }
    }
    if (opts.visitFilter === 'in' && p.visitType === 'out') return false
    return true
  })
  out.sort((a, b) => parseMonitorTime(a.time) - parseMonitorTime(b.time))
  return out
}

export function flattenMonitorFields(tree) {
  const list = []
  ;(tree || []).forEach((g) => {
    ;(g.children || []).forEach((f) => list.push({ ...f }))
  })
  return list
}

export function getMonitorFieldMeta(tree, fieldId) {
  for (let i = 0; i < (tree || []).length; i++) {
    const kids = tree[i].children || []
    for (let j = 0; j < kids.length; j++) {
      if (kids[j].id === fieldId) return { ...kids[j] }
    }
  }
  return null
}

export function fmtMonitorValue(v) {
  if (v == null || v === '') return ''
  const n = Number(v)
  if (Number.isNaN(n)) return String(v)
  if (Math.abs(n - Math.round(n)) < 1e-9) return String(Math.round(n))
  return String(Math.round(n * 100) / 100)
}

export function fmtMonitorScore(v) {
  if (v == null || v === '') return ''
  const n = Number(v)
  if (Number.isNaN(n)) return String(v)
  return n.toFixed(2)
}

export function fmtAxisTime(t) {
  const m = String(t || '').match(/(\d{4})-(\d{2})-(\d{2})\s+(\d{2}):(\d{2})/)
  if (!m) return t || ''
  return m[2] + '/' + m[3] + ' ' + m[4] + ':' + m[5]
}

export function fmtTableHeadHtml(t) {
  const m = String(t || '').match(/(\d{4})-(\d{2})-(\d{2})\s+(\d{2}):(\d{2})/)
  if (!m) return t || ''
  return (
    '<span class="mon-th-date">' + m[1] + '-' + m[2] + '-' + m[3] +
    '</span><span class="mon-th-time">' + m[4] + ':' + m[5] + '</span>'
  )
}

function niceTicks(minV, maxV, count = 5) {
  if (!(maxV > minV)) return [minV, maxV]
  const span = maxV - minV
  let step = span / count
  const mag = Math.pow(10, Math.floor(Math.log(step) / Math.LN10))
  const norm = step / mag
  let niceStep
  if (norm <= 1.5) niceStep = mag
  else if (norm <= 3) niceStep = 2 * mag
  else if (norm <= 7) niceStep = 5 * mag
  else niceStep = 10 * mag
  let niceMin = Math.floor(minV / niceStep) * niceStep
  let niceMax = Math.ceil(maxV / niceStep) * niceStep
  if (niceMin < 0 && minV >= 0) niceMin = 0
  const ticks = []
  for (let v = niceMin; v <= niceMax + niceStep * 0.5; v += niceStep) {
    ticks.push(Math.round(v * 1e6) / 1e6)
  }
  return ticks.length < 2 ? [niceMin, niceMax] : ticks
}

function escapeHtml(str) {
  return String(str == null ? '' : str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
}

export function renderMonitorChartSvg(model, opts = {}) {
  const W = opts.width || 800
  const H = opts.height || 360
  const pad = { l: 44, r: 24, t: 28, b: 36 }
  const points = dedupeMonitorPoints(model.points || [])
  const plotW = W - pad.l - pad.r
  const plotH = H - pad.t - pad.b
  if (!points.length) {
    return (
      '<svg class="mon-chart-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="暂无数据">' +
      '<text x="' + (W / 2) + '" y="' + (H / 2) + '" text-anchor="middle" class="mon-chart-empty">暂无监测数据</text></svg>'
    )
  }
  const vals = points.map((p) => Number(p.value))
  let rawMin = Math.min.apply(null, vals)
  let rawMax = Math.max.apply(null, vals)
  if (rawMin === rawMax) {
    rawMin = Math.max(0, rawMin - 1)
    rawMax = rawMax + 1
  }
  const padY = (rawMax - rawMin) * 0.15
  const domainMin = Math.max(0, rawMin - padY)
  const domainMax = rawMax + padY
  const yTicks = niceTicks(domainMin, domainMax, 4)
  const minV = yTicks[0]
  const maxV = yTicks[yTicks.length - 1] || minV + 1

  function xAt(i) {
    if (points.length === 1) return pad.l + plotW / 2
    return pad.l + (i / (points.length - 1)) * plotW
  }
  function yAt(v) {
    return pad.t + (1 - (v - minV) / (maxV - minV)) * plotH
  }

  let grid = ''
  yTicks.forEach((yv) => {
    const y = yAt(yv)
    grid +=
      '<line x1="' + pad.l + '" y1="' + y + '" x2="' + (W - pad.r) + '" y2="' + y + '" class="mon-chart-grid"/>' +
      '<text x="' + (pad.l - 10) + '" y="' + (y + 4) + '" text-anchor="end" class="mon-chart-axis">' +
      escapeHtml(fmtMonitorValue(yv)) + '</text>'
  })
  grid += '<line x1="' + pad.l + '" y1="' + (pad.t + plotH) + '" x2="' + (W - pad.r) + '" y2="' + (pad.t + plotH) + '" class="mon-chart-baseline"/>'

  const poly = []
  let dots = ''
  let labels = ''
  const labelStep = points.length <= 8 ? 1 : Math.ceil(points.length / 6)
  const isScore = model.isScore
  points.forEach((p, i) => {
    const x = xAt(i)
    const y = yAt(Number(p.value))
    poly.push(x + ',' + y)
    const showLabel = i === 0 || i === points.length - 1 || i % labelStep === 0
    if (showLabel) {
      labels +=
        '<text x="' + x + '" y="' + (H - 16) + '" text-anchor="middle" class="mon-chart-axis mon-chart-axis--x">' +
        escapeHtml(fmtAxisTime(p.time)) + '</text>'
    }
    const tipVal = isScore ? fmtMonitorScore(p.value) : fmtMonitorValue(p.value)
    const showVal = i === 0 || i === points.length - 1 || points.length <= 6
    dots +=
      '<g class="mon-chart-point" data-mon-tip-x="' + escapeHtml(p.time) + '" data-mon-tip-y="' + escapeHtml(tipVal) + '">' +
      '<line class="mon-chart-cross mon-chart-cross--v" x1="' + x + '" y1="' + pad.t + '" x2="' + x + '" y2="' + (pad.t + plotH) + '"/>' +
      '<line class="mon-chart-cross mon-chart-cross--h" x1="' + pad.l + '" y1="' + y + '" x2="' + (W - pad.r) + '" y2="' + y + '"/>' +
      '<circle class="mon-chart-hit" cx="' + x + '" cy="' + y + '" r="14"/>' +
      '<circle class="mon-chart-dot-halo" cx="' + x + '" cy="' + y + '" r="8"/>' +
      '<circle class="mon-chart-dot" cx="' + x + '" cy="' + y + '" r="4"/>' +
      (showVal
        ? '<text x="' + x + '" y="' + (y - 12) + '" text-anchor="middle" class="mon-chart-val">' + escapeHtml(tipVal) + '</text>'
        : '') +
      '</g>'
  })
  const uid = 'mon' + Math.abs(W * 1000 + H + points.length)
  const areaPts =
    poly.join(' ') + ' ' + xAt(points.length - 1) + ',' + (pad.t + plotH) + ' ' + xAt(0) + ',' + (pad.t + plotH)
  const area = poly.length
    ? (
      '<defs><linearGradient id="' + uid + '-fill" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0%" stop-color="#00a478" stop-opacity="0.22"/>' +
      '<stop offset="100%" stop-color="#00a478" stop-opacity="0.02"/>' +
      '</linearGradient></defs>' +
      '<polygon class="mon-chart-area" fill="url(#' + uid + '-fill)" points="' + areaPts + '"/>'
    )
    : ''

  const line = '<polyline class="mon-chart-line" fill="none" points="' + poly.join(' ') + '"/>'

  let mark = ''
  if (model.intervention && points.length) {
    const its = parseMonitorTime(model.intervention)
    const firstTs = parseMonitorTime(points[0].time)
    const lastTs = parseMonitorTime(points[points.length - 1].time)
    let mx
    if (lastTs <= firstTs) mx = W - pad.r
    else if (its <= firstTs) mx = pad.l
    else if (its >= lastTs) mx = W - pad.r
    else mx = pad.l + ((its - firstTs) / (lastTs - firstTs)) * plotW
    const labelLeft = mx > W - pad.r - 140
    mark =
      '<line x1="' + mx + '" y1="' + pad.t + '" x2="' + mx + '" y2="' + (pad.t + plotH) + '" class="mon-chart-mark"/>' +
      '<text x="' + (labelLeft ? mx - 8 : mx + 8) + '" y="' + (pad.t + 14) + '" text-anchor="' +
      (labelLeft ? 'end' : 'start') + '" class="mon-chart-mark-label">首次营养干预 ' +
      escapeHtml(fmtAxisTime(model.intervention)) + '</text>'
  }

  return (
    '<svg class="mon-chart-svg" viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '" preserveAspectRatio="xMidYMid meet" role="img" aria-label="' +
    escapeHtml(model.title || '') + '">' + area + grid + mark + line + dots + labels + '</svg>'
  )
}

export function exportMonitorExcel(fieldIds, times, series, tree, patientName) {
  const rows = fieldIds.map((fid) => {
    const meta = getMonitorFieldMeta(tree, fid)
    if (!meta) return ''
    const pts = series[fid] || []
    const byTime = {}
    pts.forEach((p) => { byTime[p.time] = p.value })
    const isScore = meta.category === 'screen'
    const cells = times.map((t) => {
      const v = byTime[t]
      const text = v == null || v === '' ? '' : (isScore ? fmtMonitorScore(v) : fmtMonitorValue(v))
      return '<td>' + escapeHtml(text) + '</td>'
    }).join('')
    return '<tr><td>' + escapeHtml(meta.name) + '</td>' + cells + '</tr>'
  }).filter(Boolean).join('')

  const head = '<tr><th>监测指标</th>' + times.map((t) => '<th>' + escapeHtml(t) + '</th>').join('') + '</tr>'
  const html =
    '<html><head><meta charset="UTF-8"/></head><body><table border="1"><thead>' + head +
    '</thead><tbody>' + rows + '</tbody></table></body></html>'
  const blob = new Blob(['\ufeff' + html], { type: 'application/vnd.ms-excel;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  const safe = String(patientName || 'patient').replace(/[\\/:*?"<>|]/g, '_')
  a.href = url
  a.download = '营养监测-关注数据-' + safe + '.xls'
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}