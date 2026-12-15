/**
 * 患者详情 · 营养监测
 * 左字段树 · 上曲线 · 下表格；本次诊疗 / 全周期
 */
;(function (global) {
  var state = {
    scope: 'current', // current | full
    visitFilter: 'all', // in | all（全周期）
    rangeStart: '2026-10-01',
    rangeEnd: '2026-12-16',
    treeKw: '',
    collapsed: { vitals: true, nutrient: true },
    chartField: 'weight',
    panelIds: null, // 关注（星标）字段 → 表格
    settingsOpen: false,
    expandOpen: false,
    hoverIdx: -1,
    _settingsDraft: null,
  }

  function toast(msg, type) {
    if (global.HyWidgets && global.HyWidgets.toast) {
      global.HyWidgets.toast(msg, type || 'success')
    }
  }

  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
  }

  function icon(name, size) {
    return global.hyIcon ? global.hyIcon(name, size) : ''
  }

  function ensurePanel() {
    if (!state.panelIds) {
      state.panelIds = global.MonitorMock.getDefaultPanelIds()
    }
  }

  function isPanel(id) {
    ensurePanel()
    return state.panelIds.indexOf(id) >= 0
  }

  function togglePanel(id) {
    ensurePanel()
    var i = state.panelIds.indexOf(id)
    if (i >= 0) state.panelIds.splice(i, 1)
    else state.panelIds.push(id)
  }

  /** 表格行 = 关注字段 ∪ 当前曲线字段（切换不强制关注） */
  function getTableFieldIds() {
    ensurePanel()
    var ids = state.panelIds.slice()
    if (state.chartField && ids.indexOf(state.chartField) < 0) {
      ids.push(state.chartField)
    }
    return ids
  }

  function fmtAxisTime(t) {
    var m = String(t || '').match(/(\d{4})-(\d{2})-(\d{2})\s+(\d{2}):(\d{2})/)
    if (!m) return t || ''
    return m[2] + '/' + m[3] + ' ' + m[4] + ':' + m[5]
  }

  function fmtTableHead(t) {
    var m = String(t || '').match(/(\d{4})-(\d{2})-(\d{2})\s+(\d{2}):(\d{2})/)
    if (!m) return escapeHtml(t || '')
    return (
      '<span class="mon-th-date">' +
      m[1] +
      '-' +
      m[2] +
      '-' +
      m[3] +
      '</span><span class="mon-th-time">' +
      m[4] +
      ':' +
      m[5] +
      '</span>'
    )
  }

  function fmtValue(v) {
    if (v == null || v === '') return ''
    var n = Number(v)
    if (isNaN(n)) return String(v)
    if (Math.abs(n - Math.round(n)) < 1e-9) return String(Math.round(n))
    return String(Math.round(n * 100) / 100)
  }

  function fmtScore(v) {
    if (v == null || v === '') return ''
    var n = Number(v)
    if (isNaN(n)) return String(v)
    return n.toFixed(2)
  }

  function filterOpts(patient) {
    var pack = global.MonitorMock.getPatientPack(patient.id)
    return {
      scope: state.scope,
      admitDate: pack.admitDate || patient.admitDate || '',
      rangeStart: state.rangeStart,
      rangeEnd: state.rangeEnd,
      visitFilter: state.scope === 'full' ? state.visitFilter : 'all',
    }
  }

  function getSeries(patient, fieldId) {
    var pack = global.MonitorMock.getPatientPack(patient.id)
    var raw = (pack.series && pack.series[fieldId]) || []
    return global.MonitorMock.filterPoints(raw, filterOpts(patient))
  }

  function collectTimeColumns(patient, fieldIds) {
    var map = {}
    ;(fieldIds || getTableFieldIds()).forEach(function (fid) {
      getSeries(patient, fid).forEach(function (p) {
        map[p.time] = true
      })
    })
    return Object.keys(map).sort(function (a, b) {
      return global.MonitorMock.parseTime(b) - global.MonitorMock.parseTime(a)
    })
  }

  /** 导出当前关注（星标）字段的宽表 Excel */
  function exportFollowedExcel(patient) {
    ensurePanel()
    var fieldIds = state.panelIds.slice()
    if (!fieldIds.length) {
      toast('请先关注需要导出的指标', 'warning')
      return
    }
    var times = collectTimeColumns(patient, fieldIds)
    if (!times.length) {
      toast('当前范围内暂无关注数据可导出', 'warning')
      return
    }

    function cellXml(text) {
      return (
        '<td style="mso-number-format:\'\\@\';">' +
        String(text == null ? '' : text)
          .replace(/&/g, '&amp;')
          .replace(/</g, '&lt;')
          .replace(/>/g, '&gt;') +
        '</td>'
      )
    }

    var head =
      '<tr><th>监测指标</th>' +
      times
        .map(function (t) {
          return '<th>' + escapeHtml(t) + '</th>'
        })
        .join('') +
      '</tr>'

    var body = fieldIds
      .map(function (fid) {
        var meta = global.MonitorMock.getFieldMeta(fid)
        if (!meta) return ''
        var pts = getSeries(patient, fid)
        var byTime = {}
        pts.forEach(function (p) {
          byTime[p.time] = p.value
        })
        var isScore = meta.category === 'screen'
        var cells = times
          .map(function (t) {
            var v = byTime[t]
            var text =
              v == null || v === '' ? '' : isScore ? fmtScore(v) : fmtValue(v)
            return cellXml(text)
          })
          .join('')
        return '<tr>' + cellXml(meta.name) + cells + '</tr>'
      })
      .filter(Boolean)
      .join('')

    var html =
      '<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40">' +
      '<head><meta charset="UTF-8" /><!--[if gte mso 9]><xml><x:ExcelWorkbook><x:ExcelWorksheets><x:ExcelWorksheet>' +
      '<x:Name>营养监测</x:Name><x:WorksheetOptions><x:DisplayGridlines/></x:WorksheetOptions></x:ExcelWorksheet>' +
      '</x:ExcelWorksheets></x:ExcelWorkbook></xml><![endif]--></head><body><table border="1">' +
      '<thead>' +
      head +
      '</thead><tbody>' +
      body +
      '</tbody></table></body></html>'

    var blob = new Blob(['\ufeff' + html], { type: 'application/vnd.ms-excel;charset=utf-8;' })
    var url = URL.createObjectURL(blob)
    var a = document.createElement('a')
    var nameSafe = String(patient.name || patient.id || 'patient').replace(/[\\/:*?"<>|]/g, '_')
    a.href = url
    a.download = '营养监测-关注数据-' + nameSafe + '.xls'
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    setTimeout(function () {
      URL.revokeObjectURL(url)
    }, 1000)
    toast('已导出关注数据 Excel', 'success')
  }

  function matchKw(name, kw) {
    if (!kw) return true
    return String(name).toLowerCase().indexOf(String(kw).toLowerCase()) >= 0
  }

  function renderTree(patient) {
    var tree = global.MonitorMock.getTree()
    var kw = (state.treeKw || '').trim()
    var html = ''

    tree.forEach(function (group) {
      var kids = (group.children || []).filter(function (f) {
        return matchKw(f.name, kw) || matchKw(group.name, kw)
      })
      if (kw && !kids.length) return

      var collapsed = !!state.collapsed[group.id]
      if (kw) collapsed = false

      html +=
        '<div class="mon-tree-group' +
        (collapsed ? ' is-collapsed' : '') +
        '">' +
        '<button type="button" class="mon-tree-group__hd" data-mon-fold="' +
        escapeHtml(group.id) +
        '">' +
        '<span class="mon-tree-group__caret">' +
        icon('chevronDown', 14) +
        '</span>' +
        '<span class="mon-tree-group__name">' +
        escapeHtml(group.name) +
        '</span>' +
        '</button>' +
        '<div class="mon-tree-group__bd">'

      kids.forEach(function (f) {
        var active = state.chartField === f.id
        var onPanel = isPanel(f.id)
        html +=
          '<div class="mon-tree-item' +
          (active ? ' is-active' : '') +
          (onPanel ? ' is-starred' : '') +
          '" data-mon-field="' +
          escapeHtml(f.id) +
          '">' +
          '<button type="button" class="mon-tree-item__star' +
          (onPanel ? ' is-on' : '') +
          '" data-mon-star="' +
          escapeHtml(f.id) +
          '" title="' +
          (onPanel ? '取消关注' : '关注') +
          '" aria-label="' +
          (onPanel ? '取消关注' : '关注') +
          '">' +
          icon('star', 14) +
          '</button>' +
          '<span class="mon-tree-item__label">' +
          escapeHtml(f.name) +
          '</span>' +
          '</div>'
      })

      html += '</div></div>'
    })

    if (!html) {
      html = '<div class="mon-tree-empty">无匹配字段</div>'
    }
    return html
  }

  function buildChartModel(patient) {
    var meta = global.MonitorMock.getFieldMeta(state.chartField) || {
      name: state.chartField,
      unit: '',
      category: '',
    }
    var points = getSeries(patient, state.chartField)
    var pack = global.MonitorMock.getPatientPack(patient.id)
    var intervention = pack.firstIntervention || ''
    var isScore = meta.category === 'screen'

    return {
      meta: meta,
      points: points,
      intervention: intervention,
      isScore: isScore,
      title: (meta.name || '') + '对比图',
    }
  }

  /** 生成整齐的 Y 轴刻度 */
  function niceTicks(minV, maxV, count) {
    count = count || 5
    if (!(maxV > minV)) {
      return [minV, maxV]
    }
    var span = maxV - minV
    var step = span / count
    var mag = Math.pow(10, Math.floor(Math.log(step) / Math.LN10))
    var norm = step / mag
    var niceStep
    if (norm <= 1.5) niceStep = 1 * mag
    else if (norm <= 3) niceStep = 2 * mag
    else if (norm <= 7) niceStep = 5 * mag
    else niceStep = 10 * mag

    var niceMin = Math.floor(minV / niceStep) * niceStep
    var niceMax = Math.ceil(maxV / niceStep) * niceStep
    if (niceMin < 0 && minV >= 0) niceMin = 0
    var ticks = []
    for (var v = niceMin; v <= niceMax + niceStep * 0.5; v += niceStep) {
      var rounded = Math.round(v * 1e6) / 1e6
      ticks.push(rounded)
    }
    if (ticks.length < 2) ticks = [niceMin, niceMax]
    return ticks
  }

  function renderChartSvg(model, opts) {
    opts = opts || {}
    var W = opts.width || 800
    var H = opts.height || 360
    var pad = { l: 44, r: 24, t: 28, b: 36 }
    var points = model.points || []
    var plotW = W - pad.l - pad.r
    var plotH = H - pad.t - pad.b
    var uid = 'mon' + Math.abs(W * 1000 + H + points.length)
    var svgOpen =
      '<svg class="mon-chart-svg" viewBox="0 0 ' +
      W +
      ' ' +
      H +
      '" width="' +
      W +
      '" height="' +
      H +
      '" preserveAspectRatio="xMidYMid meet" role="img" '

    if (!points.length) {
      return (
        svgOpen +
        'aria-label="暂无数据">' +
        '<text x="' +
        W / 2 +
        '" y="' +
        H / 2 +
        '" text-anchor="middle" class="mon-chart-empty">暂无监测数据</text>' +
        '</svg>'
      )
    }

    var vals = points.map(function (p) {
      return Number(p.value)
    })
    var rawMin = Math.min.apply(null, vals)
    var rawMax = Math.max.apply(null, vals)
    if (rawMin === rawMax) {
      rawMin = Math.max(0, rawMin - 1)
      rawMax = rawMax + 1
    }
    var padY = (rawMax - rawMin) * 0.15
    var domainMin = Math.max(0, rawMin - padY)
    var domainMax = rawMax + padY
    var yTicks = niceTicks(domainMin, domainMax, 4)
    var minV = yTicks[0]
    var maxV = yTicks[yTicks.length - 1]
    if (maxV <= minV) maxV = minV + 1

    function xAt(i) {
      if (points.length === 1) return pad.l + plotW / 2
      return pad.l + (i / (points.length - 1)) * plotW
    }
    function yAt(v) {
      return pad.t + (1 - (v - minV) / (maxV - minV)) * plotH
    }

    var grid = ''
    yTicks.forEach(function (yv) {
      var y = yAt(yv)
      grid +=
        '<line x1="' +
        pad.l +
        '" y1="' +
        y +
        '" x2="' +
        (W - pad.r) +
        '" y2="' +
        y +
        '" class="mon-chart-grid"/>' +
        '<text x="' +
        (pad.l - 10) +
        '" y="' +
        (y + 4) +
        '" text-anchor="end" class="mon-chart-axis">' +
        escapeHtml(fmtValue(yv)) +
        '</text>'
    })

    grid +=
      '<line x1="' +
      pad.l +
      '" y1="' +
      (pad.t + plotH) +
      '" x2="' +
      (W - pad.r) +
      '" y2="' +
      (pad.t + plotH) +
      '" class="mon-chart-baseline"/>'

    var poly = []
    var dots = ''
    var labels = ''
    var labelStep = points.length <= 8 ? 1 : Math.ceil(points.length / 6)
    points.forEach(function (p, i) {
      var x = xAt(i)
      var y = yAt(Number(p.value))
      poly.push(x + ',' + y)
      var showLabel =
        i === 0 || i === points.length - 1 || i % labelStep === 0
      if (showLabel) {
        labels +=
          '<text x="' +
          x +
          '" y="' +
          (H - 16) +
          '" text-anchor="middle" class="mon-chart-axis mon-chart-axis--x">' +
          escapeHtml(fmtAxisTime(p.time)) +
          '</text>'
      }
      var tipVal = model.isScore ? fmtScore(p.value) : fmtValue(p.value)
      dots +=
        '<g class="mon-chart-point" data-mon-tip-x="' +
        escapeHtml(p.time) +
        '" data-mon-tip-y="' +
        escapeHtml(tipVal) +
        '">' +
        '<line class="mon-chart-cross mon-chart-cross--v" x1="' +
        x +
        '" y1="' +
        pad.t +
        '" x2="' +
        x +
        '" y2="' +
        (pad.t + plotH) +
        '"/>' +
        '<line class="mon-chart-cross mon-chart-cross--h" x1="' +
        pad.l +
        '" y1="' +
        y +
        '" x2="' +
        (W - pad.r) +
        '" y2="' +
        y +
        '"/>' +
        '<circle class="mon-chart-hit" cx="' +
        x +
        '" cy="' +
        y +
        '" r="14"/>' +
        '<circle class="mon-chart-dot-halo" cx="' +
        x +
        '" cy="' +
        y +
        '" r="8"/>' +
        '<circle class="mon-chart-dot" cx="' +
        x +
        '" cy="' +
        y +
        '" r="4"/>' +
        '<text x="' +
        x +
        '" y="' +
        (y - 12) +
        '" text-anchor="middle" class="mon-chart-val">' +
        escapeHtml(tipVal) +
        '</text></g>'
    })

    var areaPts =
      poly.join(' ') +
      ' ' +
      xAt(points.length - 1) +
      ',' +
      (pad.t + plotH) +
      ' ' +
      xAt(0) +
      ',' +
      (pad.t + plotH)
    var area =
      '<defs><linearGradient id="' +
      uid +
      '-fill" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0%" stop-color="#00a478" stop-opacity="0.22"/>' +
      '<stop offset="100%" stop-color="#00a478" stop-opacity="0.02"/>' +
      '</linearGradient></defs>' +
      '<polygon class="mon-chart-area" fill="url(#' +
      uid +
      '-fill)" points="' +
      areaPts +
      '"/>'

    var line =
      '<polyline class="mon-chart-line" fill="none" points="' + poly.join(' ') + '"/>'

    var mark = ''
    if (model.intervention) {
      var its = global.MonitorMock.parseTime(model.intervention)
      var firstTs = global.MonitorMock.parseTime(points[0].time)
      var lastTs = global.MonitorMock.parseTime(points[points.length - 1].time)
      var mx
      if (lastTs <= firstTs) {
        mx = W - pad.r
      } else if (its <= firstTs) {
        mx = pad.l
      } else if (its >= lastTs) {
        mx = W - pad.r
      } else {
        mx = pad.l + ((its - firstTs) / (lastTs - firstTs)) * plotW
      }
      var labelLeft = mx > W - pad.r - 140
      mark =
        '<line x1="' +
        mx +
        '" y1="' +
        pad.t +
        '" x2="' +
        mx +
        '" y2="' +
        (pad.t + plotH) +
        '" class="mon-chart-mark"/>' +
        '<text x="' +
        (labelLeft ? mx - 8 : mx + 8) +
        '" y="' +
        (pad.t + 14) +
        '" text-anchor="' +
        (labelLeft ? 'end' : 'start') +
        '" class="mon-chart-mark-label">首次营养干预 ' +
        escapeHtml(fmtAxisTime(model.intervention)) +
        '</text>'
    }

    return (
      svgOpen +
      'aria-label="' +
      escapeHtml(model.title) +
      '">' +
      area +
      grid +
      mark +
      line +
      dots +
      labels +
      '</svg>'
    )
  }

  function renderTable(patient) {
    var times = collectTimeColumns(patient)
    if (!times.length) {
      return '<div class="mon-table-empty">当前范围内暂无表格数据</div>'
    }

    var head =
      '<th class="mon-th-metric">监测指标</th>' +
      times
        .map(function (t) {
          return '<th class="mon-th-time-col">' + fmtTableHead(t) + '</th>'
        })
        .join('')

    var rows = getTableFieldIds()
      .map(function (fid) {
        var meta = global.MonitorMock.getFieldMeta(fid)
        if (!meta) return ''
        var pts = getSeries(patient, fid)
        var byTime = {}
        pts.forEach(function (p) {
          byTime[p.time] = p.value
        })
        var isChart = fid === state.chartField
        var isScore = meta.category === 'screen'
        var cells = times
          .map(function (t) {
            var v = byTime[t]
            var text =
              v == null || v === '' ? '' : isScore ? fmtScore(v) : fmtValue(v)
            return '<td>' + escapeHtml(text) + '</td>'
          })
          .join('')
        return (
          '<tr class="' +
          (isChart ? 'is-chart-row' : '') +
          '" data-mon-row="' +
          escapeHtml(fid) +
          '">' +
          '<td class="mon-td-metric">' +
          escapeHtml(meta.name) +
          '</td>' +
          cells +
          '</tr>'
        )
      })
      .filter(Boolean)
      .join('')

    return (
      '<div class="mon-table-wrap">' +
      '<table class="mon-table">' +
      '<thead><tr>' +
      head +
      '</tr></thead>' +
      '<tbody>' +
      rows +
      '</tbody></table></div>'
    )
  }

  function renderToolbar() {
    var scopeFull = state.scope === 'full'
    var fullExtra = ''
    if (scopeFull) {
      fullExtra =
        '<div class="mon-toolbar__range">' +
        '<span class="mon-toolbar__label">时间范围</span>' +
        '<input type="date" class="hy-input mon-date" data-mon-range="start" value="' +
        escapeHtml(state.rangeStart) +
        '" />' +
        '<span class="mon-toolbar__sep">至</span>' +
        '<input type="date" class="hy-input mon-date" data-mon-range="end" value="' +
        escapeHtml(state.rangeEnd) +
        '" />' +
        '<div class="mon-visit-seg" role="group" aria-label="就诊类型">' +
        '<button type="button" class="mon-visit-seg__btn' +
        (state.visitFilter === 'in' ? ' is-active' : '') +
        '" data-mon-visit="in">仅住院</button>' +
        '<button type="button" class="mon-visit-seg__btn' +
        (state.visitFilter === 'all' ? ' is-active' : '') +
        '" data-mon-visit="all">含门诊</button>' +
        '</div></div>'
    }

    return (
      '<div class="mon-toolbar">' +
      '<div class="mon-toolbar__left">' +
      '<div class="mon-scope-seg" role="group" aria-label="对比范围">' +
      '<button type="button" class="mon-scope-seg__btn' +
      (state.scope === 'current' ? ' is-active' : '') +
      '" data-mon-scope="current">本次诊疗</button>' +
      '<button type="button" class="mon-scope-seg__btn' +
      (state.scope === 'full' ? ' is-active' : '') +
      '" data-mon-scope="full">全周期</button>' +
      '</div>' +
      fullExtra +
      '</div>' +
      '<div class="mon-toolbar__ops">' +
      '<button type="button" class="hy-btn hy-btn--primary" data-mon-export="excel">导出excel</button>' +
      '<button type="button" class="hy-btn hy-btn--primary" data-mon-settings>' +
      icon('settings', 14) +
      ' 设置</button>' +
      '</div></div>'
    )
  }

  function settingsChecked(id) {
    var list = state._settingsDraft || state.panelIds || []
    return list.indexOf(id) >= 0
  }

  function renderSettingsModal() {
    if (!state.settingsOpen) return ''
    ensurePanel()
    if (!state._settingsDraft) state._settingsDraft = state.panelIds.slice()
    var fields = global.MonitorMock.flattenFields()
    var groups = {}
    fields.forEach(function (f) {
      var g = f.category || 'other'
      if (!groups[g]) groups[g] = []
      groups[g].push(f)
    })
    var labels = {
      basic: '基础信息',
      vitals: '体征指标',
      screen: '营养筛评',
      lab: '检验指标',
      nutrient: '营养素',
    }
    var body = Object.keys(labels)
      .map(function (key) {
        var list = groups[key] || []
        if (!list.length) return ''
        var items = list
          .map(function (f) {
            var checked = settingsChecked(f.id) ? ' checked' : ''
            return (
              '<label class="mon-set-item hy-checkbox">' +
              '<input type="checkbox" data-mon-set-field="' +
              escapeHtml(f.id) +
              '"' +
              checked +
              ' /><span class="hy-checkbox__box"></span><span>' +
              escapeHtml(f.name) +
              '</span></label>'
            )
          })
          .join('')
        return (
          '<div class="mon-set-group">' +
          '<div class="mon-set-group__title">' +
          escapeHtml(labels[key]) +
          '</div>' +
          '<div class="mon-set-group__list">' +
          items +
          '</div></div>'
        )
      })
      .join('')

    return (
      '<div class="hy-modal is-open" id="mon-settings-modal">' +
      '<div class="hy-modal__dialog mon-settings-dialog" role="dialog" aria-modal="true">' +
      '<div class="hy-modal__header"><h3 class="hy-modal__title">监测面板字段</h3>' +
      '<button type="button" class="hy-modal__close" data-mon-settings-close aria-label="关闭">' +
      icon('close', 16) +
      '</button></div>' +
      '<div class="hy-modal__body mon-set-body">' +
      body +
      '</div>' +
      '<div class="hy-modal__footer">' +
      '<button type="button" class="hy-btn hy-btn--ghost" data-mon-settings-close>取消</button>' +
      '<button type="button" class="hy-btn hy-btn--primary" data-mon-settings-ok>确定</button>' +
      '</div></div></div>'
    )
  }

  function renderExpandModal(patient) {
    if (!state.expandOpen) return ''
    var model = buildChartModel(patient)
    return (
      '<div class="hy-modal is-open mon-expand-modal" id="mon-expand-modal">' +
      '<div class="hy-modal__dialog mon-expand-dialog" role="dialog" aria-modal="true">' +
      '<div class="hy-modal__header"><h3 class="hy-modal__title">' +
      escapeHtml(model.title) +
      '</h3>' +
      '<button type="button" class="hy-modal__close" data-mon-expand-close aria-label="关闭">' +
      icon('close', 16) +
      '</button></div>' +
      '<div class="hy-modal__body mon-expand-body">' +
      renderChartSvg(model, { width: 960, height: 420 }) +
      '<div class="mon-chart-tip" hidden>' +
      '<div class="mon-chart-tip__x"></div>' +
      '<div class="mon-chart-tip__y"></div>' +
      '</div></div></div></div>'
    )
  }

  function render(patient) {
    ensurePanel()
    var model = buildChartModel(patient)

    return (
      '<div class="mon-page">' +
      renderToolbar() +
      '<div class="mon-main">' +
      '<aside class="mon-side">' +
      '<div class="mon-side__search">' +
      '<span class="mon-side__search-icon">' +
      icon('search', 14) +
      '</span>' +
      '<input type="text" class="hy-input mon-side__input" placeholder="请输入名称" data-mon-kw value="' +
      escapeHtml(state.treeKw) +
      '" />' +
      '</div>' +
      '<div class="mon-side__tree">' +
      renderTree(patient) +
      '</div></aside>' +
      '<div class="mon-content">' +
      '<div class="mon-chart-panel">' +
      '<div class="mon-chart-panel__hd">' +
      '<h3 class="mon-chart-panel__title">' +
      escapeHtml(model.title) +
      '</h3>' +
      '<div class="mon-chart-panel__ops">' +
      '<button type="button" class="mon-icon-btn" data-mon-print title="打印">' +
      icon('print', 16) +
      '</button>' +
      '<button type="button" class="mon-icon-btn" data-mon-expand title="放大图形">' +
      icon('expand', 16) +
      '</button>' +
      '</div></div>' +
      '<div class="mon-chart-panel__bd" id="mon-chart-host">' +
      renderChartSvg(model) +
      '<div class="mon-chart-tip" hidden>' +
      '<div class="mon-chart-tip__x"></div>' +
      '<div class="mon-chart-tip__y"></div>' +
      '</div></div></div>' +
      '<div class="mon-table-panel">' +
      renderTable(patient) +
      '</div></div></div>' +
      renderSettingsModal() +
      renderExpandModal(patient) +
      '</div>'
    )
  }

  function syncChartSvg(host, patient) {
    if (!host) return
    var svg = host.querySelector('.mon-chart-svg')
    if (!svg) return
    var rect = host.getBoundingClientRect()
    var w = Math.max(280, Math.round(rect.width))
    var h = Math.max(160, Math.round(rect.height))
    if (w < 40 || h < 40) return
    var key = w + 'x' + h + ':' + state.chartField + ':' + state.scope + ':' + state.visitFilter
    if (host._monChartKey === key) return
    host._monChartKey = key
    var model = buildChartModel(patient)
    svg.outerHTML = renderChartSvg(model, { width: w, height: h })
  }

  function bindChartHover(host) {
    if (!host || host._monTipBound) return
    host._monTipBound = true
    var tip = host.querySelector('.mon-chart-tip')
    if (!tip) return
    var tipX = tip.querySelector('.mon-chart-tip__x')
    var tipY = tip.querySelector('.mon-chart-tip__y')

    function hideTip() {
      tip.hidden = true
      var active = host.querySelector('.mon-chart-point.is-hover')
      if (active) active.classList.remove('is-hover')
    }

    function showTip(point, clientX, clientY) {
      var prev = host.querySelector('.mon-chart-point.is-hover')
      if (prev && prev !== point) prev.classList.remove('is-hover')
      point.classList.add('is-hover')
      var xText = point.getAttribute('data-mon-tip-x') || ''
      var yText = point.getAttribute('data-mon-tip-y') || ''
      tipX.textContent = xText
      tipY.textContent = yText
      tip.hidden = false

      var hostRect = host.getBoundingClientRect()
      var tipW = tip.offsetWidth
      var tipH = tip.offsetHeight
      var left = clientX - hostRect.left + 14
      var top = clientY - hostRect.top - tipH - 10
      if (left + tipW > hostRect.width - 8) left = clientX - hostRect.left - tipW - 14
      if (top < 8) top = clientY - hostRect.top + 16
      if (left < 8) left = 8
      tip.style.left = Math.round(left) + 'px'
      tip.style.top = Math.round(top) + 'px'
    }

    host.addEventListener('pointerover', function (e) {
      var point = e.target.closest('.mon-chart-point')
      if (!point || !host.contains(point)) return
      showTip(point, e.clientX, e.clientY)
    })

    host.addEventListener('pointermove', function (e) {
      var point = e.target.closest('.mon-chart-point')
      if (!point || !host.contains(point)) return
      showTip(point, e.clientX, e.clientY)
    })

    host.addEventListener('pointerout', function (e) {
      var to = e.relatedTarget
      if (to && host.contains(to) && (to.closest('.mon-chart-point') || to.closest('.mon-chart-tip'))) {
        return
      }
      hideTip()
    })
  }

  function bindChartHosts(root, patient) {
    root.querySelectorAll('.mon-chart-panel__bd, .mon-expand-body').forEach(function (host) {
      bindChartHover(host)
      host._monChartKey = ''
      syncChartSvg(host, patient)
      if (typeof ResizeObserver !== 'undefined' && !host._monResizeObs) {
        host._monResizeObs = new ResizeObserver(function () {
          host._monChartKey = ''
          syncChartSvg(host, patient)
        })
        host._monResizeObs.observe(host)
      }
    })
  }

  function bind(root, patient, rerender) {
    if (!root) return

    bindChartHosts(root, patient)

    root.addEventListener('click', function (e) {
      var fold = e.target.closest('[data-mon-fold]')
      if (fold) {
        var gid = fold.getAttribute('data-mon-fold')
        state.collapsed[gid] = !state.collapsed[gid]
        rerender()
        return
      }

      // 星标：仅关注 / 取消关注，不切换曲线
      var star = e.target.closest('[data-mon-star]')
      if (star) {
        e.preventDefault()
        e.stopPropagation()
        togglePanel(star.getAttribute('data-mon-star'))
        rerender()
        return
      }

      // 左侧字段行：切换当前曲线（不自动关注）
      var fieldItem = e.target.closest('[data-mon-field]')
      if (fieldItem && fieldItem.closest('.mon-side__tree')) {
        var nextField = fieldItem.getAttribute('data-mon-field')
        if (nextField && nextField !== state.chartField) {
          state.chartField = nextField
          rerender()
        }
        return
      }

      // 表格行：切换曲线
      var row = e.target.closest('[data-mon-row]')
      if (row && !e.target.closest('button')) {
        var rowField = row.getAttribute('data-mon-row')
        if (rowField && rowField !== state.chartField) {
          state.chartField = rowField
          rerender()
        }
        return
      }

      var scopeBtn = e.target.closest('[data-mon-scope]')
      if (scopeBtn) {
        state.scope = scopeBtn.getAttribute('data-mon-scope')
        rerender()
        return
      }

      var visitBtn = e.target.closest('[data-mon-visit]')
      if (visitBtn) {
        state.visitFilter = visitBtn.getAttribute('data-mon-visit')
        rerender()
        return
      }

      if (e.target.closest('[data-mon-export]')) {
        exportFollowedExcel(patient)
        return
      }

      if (e.target.closest('[data-mon-settings]')) {
        ensurePanel()
        state.settingsOpen = true
        state._settingsDraft = state.panelIds.slice()
        rerender()
        return
      }

      if (e.target.closest('[data-mon-settings-ok]')) {
        if (state._settingsDraft) {
          state.panelIds = state._settingsDraft.slice()
        }
        state.settingsOpen = false
        state._settingsDraft = null
        if (state.panelIds.indexOf(state.chartField) < 0 && state.panelIds.length) {
          state.chartField = state.panelIds[0]
        }
        rerender()
        return
      }

      var settingsModal = e.target.closest('#mon-settings-modal')
      if (settingsModal) {
        if (e.target === settingsModal || e.target.closest('[data-mon-settings-close]')) {
          state.settingsOpen = false
          state._settingsDraft = null
          rerender()
        }
        return
      }

      if (e.target.closest('[data-mon-expand]')) {
        state.expandOpen = true
        rerender()
        return
      }

      var expandModal = e.target.closest('#mon-expand-modal')
      if (expandModal) {
        if (e.target === expandModal || e.target.closest('[data-mon-expand-close]')) {
          state.expandOpen = false
          rerender()
        }
        return
      }

      if (e.target.closest('[data-mon-print]')) {
        toast('打印图形（原型演示）', 'info')
        return
      }
    })

    root.addEventListener('input', function (e) {
      var kw = e.target.closest('[data-mon-kw]')
      if (kw) {
        state.treeKw = kw.value
        var treeHost = root.querySelector('.mon-side__tree')
        if (treeHost) treeHost.innerHTML = renderTree(patient)
        return
      }

      var range = e.target.closest('[data-mon-range]')
      if (range) {
        var which = range.getAttribute('data-mon-range')
        if (which === 'start') state.rangeStart = range.value
        else state.rangeEnd = range.value
        rerender()
        return
      }
    })

    root.addEventListener('change', function (e) {
      var cb = e.target.closest('[data-mon-set-field]')
      if (!cb) return
      if (!state._settingsDraft) state._settingsDraft = (state.panelIds || []).slice()
      var fid = cb.getAttribute('data-mon-set-field')
      var on = cb.checked
      var i = state._settingsDraft.indexOf(fid)
      if (on && i < 0) state._settingsDraft.push(fid)
      if (!on && i >= 0) state._settingsDraft.splice(i, 1)
    })
  }

  function resetView() {
    state.scope = 'current'
    state.visitFilter = 'all'
    state.treeKw = ''
    state.chartField = 'weight'
    state.panelIds = null
    state.settingsOpen = false
    state.expandOpen = false
    state._settingsDraft = null
    state.collapsed = { vitals: true, nutrient: true }
  }

  global.PatientMonitorUI = {
    render: render,
    bind: bind,
    resetView: resetView,
  }
})(window)
