/**
 * 患者详情 · 检验检查
 * 左：报告列表｜右：报告明细（指标 / 关注 / 曲线）
 */
;(function (global) {
  var state = {
    reportId: '',
    patientId: '',
  }

  function toast(msg, type) {
    if (global.HyWidgets && global.HyWidgets.toast) {
      global.HyWidgets.toast(msg, type || 'success')
    }
  }

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
  }

  function icon(name, size) {
    return typeof global.hyIcon === 'function' ? global.hyIcon(name, size || 14) : ''
  }

  function formatLabTime(t) {
    var s = String(t || '')
    var m = /^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})/.exec(s)
    if (!m) return s || '-'
    return m[1].slice(2) + '/' + m[2] + '/' + m[3] + ' ' + m[4] + ':' + m[5]
  }

  function flagHtml(flag) {
    if (flag === 'H') return '<span class="lab-flag is-high">↑</span>'
    if (flag === 'L') return '<span class="lab-flag is-low">↓</span>'
    return ''
  }

  function statusHtml(status) {
    var cls = 'diag-list-status is-plain'
    if (status === '已作废') cls += ' is-void'
    else cls += ' is-done'
    return '<span class="' + cls + '">' + esc(status || '-') + '</span>'
  }

  function displayTime(t) {
    var s = String(t || '')
    return s || '-'
  }

  function ensureSelection(patientId) {
    var list = global.LabMock.getReports(patientId)
    if (!list.length) {
      state.reportId = ''
      return list
    }
    var hit = list.some(function (r) {
      return r.id === state.reportId
    })
    if (!hit) state.reportId = list[0].id
    return list
  }

  function metaItem(label, value, wide) {
    return (
      '<div class="lab-meta__item' +
      (wide ? ' lab-meta__item--wide' : '') +
      '"><span class="lab-meta__lab">' +
      esc(label) +
      '：</span><span class="lab-meta__val">' +
      esc(value == null || value === '' ? '-' : value) +
      '</span></div>'
    )
  }

  function renderLeftList(reports) {
    var rows =
      reports.length === 0
        ? '<div class="diag-list-empty">暂无检验报告<br/>可点击「同步数据」拉取 LIS 报告</div>'
        : reports
            .map(function (r) {
              var voided = r.status === '已作废'
              return (
                '<button type="button" class="diag-list-item' +
                (r.id === state.reportId ? ' is-active' : '') +
                (voided ? ' is-voided' : '') +
                '" data-lab-select="' +
                esc(r.id) +
                '">' +
                '<div class="diag-list-item__top">' +
                '<div class="diag-list-item__name">' +
                esc(displayTime(r.reportTime)) +
                '</div>' +
                statusHtml(r.status) +
                '</div>' +
                '<div class="diag-list-item__meta">' +
                '<span class="diag-list-item__operator" title="' +
                esc(r.projectName || r.title || '') +
                '">' +
                esc(r.projectName || r.title || '-') +
                '</span></div>' +
                '<div class="diag-list-item__meta">' +
                '<span class="diag-list-item__operator">' +
                esc(r.type || '-') +
                '</span></div></button>'
              )
            })
            .join('')

    return (
      '<aside class="diag-split__list">' +
      '<div class="diag-split__list-hd">' +
      '<div class="diag-split__list-title">报告列表</div>' +
      '<button type="button" class="hy-btn hy-btn--ghost" data-lab-sync>同步数据</button>' +
      '</div>' +
      '<div class="diag-list-body">' +
      rows +
      '</div></aside>'
    )
  }

  function renderEmptyRight() {
    return (
      '<div class="diag-split__empty">' +
      '<p>暂无选中检验报告</p>' +
      '<p style="font-size:12px;color:var(--hy-color-text-placeholder)">从左侧选择报告，或点击「同步数据 / 新增检验」</p>' +
      '<button type="button" class="hy-btn hy-btn--primary" data-lab-add>新增检验</button>' +
      '</div>'
    )
  }

  function renderDetail(patient, report) {
    if (!report) return renderEmptyRight()
    var voided = report.status === '已作废'
    var title = report.title || report.projectName || '检验报告'
    var itemRows = (report.items || [])
      .map(function (it) {
        var abn = it.flag === 'H' || it.flag === 'L'
        return (
          '<tr>' +
          '<td class="lab-col-star"><button type="button" class="star-btn' +
          (it.starred ? ' is-on' : '') +
          '" data-lab-star="' +
          esc(it.id) +
          '" title="' +
          (it.starred ? '取消关注' : '关注') +
          '" aria-label="' +
          (it.starred ? '取消关注' : '关注') +
          '">' +
          icon('star', 16) +
          '</button></td>' +
          '<td>' +
          esc(it.name) +
          '</td>' +
          '<td class="is-num' +
          (abn ? ' is-abn' : '') +
          '">' +
          esc(it.value) +
          '</td>' +
          '<td>' +
          flagHtml(it.flag) +
          '</td>' +
          '<td>' +
          esc(it.unit || '-') +
          '</td>' +
          '<td>' +
          esc(it.ref || '-') +
          '</td>' +
          '<td><div class="action-cell">' +
          '<button type="button" class="hy-btn hy-btn--link hy-btn--sm" data-lab-trend="' +
          esc(it.name) +
          '">曲线图</button>' +
          '</div></td></tr>'
        )
      })
      .join('')

    var ops =
      '<div class="ops diag-panel-hd__ops">' +
      '<button type="button" class="hy-btn hy-btn--secondary hy-btn--sm" data-lab-print>打印</button>' +
      (voided
        ? ''
        : '<button type="button" class="hy-btn hy-btn--ghost hy-btn--sm" data-lab-void="' +
          esc(report.id) +
          '">作废</button>') +
      '</div>'

    return (
      '<div class="diag-panel-page">' +
      '<div class="diag-panel-hd">' +
      '<div><div class="screen-title">' +
      esc(title) +
      (voided ? '（已作废）' : '') +
      '</div>' +
      '<div class="screen-hint">' +
      esc(displayTime(report.reportTime)) +
      ' · ' +
      esc(report.type || '-') +
      ' · ' +
      esc(report.status || '-') +
      '</div></div>' +
      ops +
      '</div>' +
      '<div class="diag-panel-body">' +
      '<div class="lab-meta">' +
      metaItem('住院号', patient.hospNo) +
      metaItem('姓名', patient.name) +
      metaItem('性别', patient.sex) +
      metaItem('年龄', patient.age != null ? patient.age : '-') +
      metaItem('申请科室', report.applyDept || patient.dept) +
      metaItem('申请医生', report.applyDoctor) +
      metaItem('申请时间', formatLabTime(report.applyTime || report.reportTime)) +
      metaItem('报告状态', report.status) +
      metaItem('临床判断', report.clinicalNote, true) +
      metaItem('检验项目', report.projectName || report.title) +
      metaItem('标本', report.sample) +
      '</div>' +
      '<div class="hy-table-wrap lab-result-wrap">' +
      '<table class="hy-table lab-result-table"><thead><tr>' +
      '<th class="lab-col-star">关注</th>' +
      '<th style="width:160px">指标名称</th>' +
      '<th style="width:88px" class="is-num">结果</th>' +
      '<th style="width:56px">提示</th>' +
      '<th style="width:100px">单位</th>' +
      '<th style="width:120px">参考范围</th>' +
      '<th style="width:88px">操作</th>' +
      '</tr></thead><tbody>' +
      (itemRows ||
        '<tr><td colspan="7" class="screen-empty">暂无指标</td></tr>') +
      '</tbody></table></div>' +
      (report.reportUrl
        ? '<div class="lab-detail__ft">报告地址：<a href="' +
          esc(report.reportUrl) +
          '" target="_blank" rel="noopener">' +
          esc(report.reportUrl) +
          '</a></div>'
        : '') +
      '</div></div>'
    )
  }

  function render(patient) {
    state.patientId = patient.id
    var reports = ensureSelection(patient.id)
    var report = state.reportId ? global.LabMock.getReport(patient.id, state.reportId) : null

    return (
      '<div class="diag-split lab-page">' +
      renderLeftList(reports) +
      '<section class="diag-split__main">' +
      renderDetail(patient, report) +
      '</section></div>'
    )
  }

  function closeModal(box) {
    if (box && box.parentNode) box.parentNode.removeChild(box)
  }

  function openTrendModal(patient, itemName) {
    var series = global.LabMock.seriesByItemName(patient.id, itemName)
    var existing = document.getElementById('lab-trend-modal')
    if (existing) closeModal(existing)

    var chartHtml = ''
    if (series.length < 1) {
      chartHtml = '<div class="lab-trend-empty">暂无历史数据</div>'
    } else if (series.length === 1) {
      chartHtml =
        '<div class="lab-trend-empty">仅 1 次结果：' +
        esc(series[0].value) +
        (series[0].unit ? ' ' + esc(series[0].unit) : '') +
        '</div>'
    } else {
      var nums = series.map(function (p) {
        return parseFloat(p.value)
      })
      var valid = nums.filter(function (n) {
        return !isNaN(n)
      })
      var min = Math.min.apply(null, valid)
      var max = Math.max.apply(null, valid)
      var pad = max === min ? 1 : (max - min) * 0.15
      min -= pad
      max += pad
      var w = 520
      var h = 160
      var ml = 36
      var mr = 16
      var mt = 16
      var mb = 28
      var pts = []
      series.forEach(function (p, i) {
        var v = parseFloat(p.value)
        if (isNaN(v)) return
        var x = ml + (i / (series.length - 1)) * (w - ml - mr)
        var y = mt + (1 - (v - min) / (max - min)) * (h - mt - mb)
        pts.push({ x: x, y: y, p: p })
      })
      var path = pts
        .map(function (pt, i) {
          return (i === 0 ? 'M' : 'L') + pt.x.toFixed(1) + ' ' + pt.y.toFixed(1)
        })
        .join(' ')
      var dots = pts
        .map(function (pt) {
          return (
            '<circle cx="' +
            pt.x.toFixed(1) +
            '" cy="' +
            pt.y.toFixed(1) +
            '" r="3.5" fill="var(--hy-color-primary,#066649)"/>'
          )
        })
        .join('')
      var labels = pts
        .map(function (pt) {
          return (
            '<text x="' +
            pt.x.toFixed(1) +
            '" y="' +
            (h - 8) +
            '" text-anchor="middle" font-size="10" fill="#888">' +
            esc(formatLabTime(pt.p.time).slice(0, 8)) +
            '</text>'
          )
        })
        .join('')
      chartHtml =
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
        '</svg>'
    }

    var rows = series
      .map(function (p) {
        return (
          '<tr><td>' +
          esc(formatLabTime(p.time)) +
          '</td><td>' +
          esc(p.reportTitle) +
          '</td><td class="' +
          (p.flag === 'H' || p.flag === 'L' ? 'is-abn' : '') +
          '">' +
          esc(p.value) +
          flagHtml(p.flag) +
          '</td><td>' +
          esc(p.unit || '-') +
          '</td><td>' +
          esc(p.ref || '-') +
          '</td></tr>'
        )
      })
      .join('')

    var box = document.createElement('div')
    box.id = 'lab-trend-modal'
    box.className = 'hy-modal'
    box.innerHTML =
      '<div class="hy-modal__mask" data-lab-trend-close></div>' +
      '<div class="hy-modal__dialog" role="dialog" aria-modal="true">' +
      '<div class="hy-modal__header"><h3 class="hy-modal__title">' +
      esc(itemName) +
      ' · 曲线图</h3>' +
      '<button type="button" class="hy-modal__close" data-lab-trend-close aria-label="关闭">×</button></div>' +
      '<div class="hy-modal__body">' +
      '<div class="lab-trend-chart">' +
      chartHtml +
      '</div>' +
      '<table class="hy-table"><thead><tr>' +
      '<th>时间</th><th>报告</th><th>结果</th><th>单位</th><th>参考范围</th>' +
      '</tr></thead><tbody>' +
      (rows || '<tr><td colspan="5" style="text-align:center">暂无数据</td></tr>') +
      '</tbody></table></div>' +
      '<div class="hy-modal__footer">' +
      '<button type="button" class="hy-btn hy-btn--primary" data-lab-trend-close>关闭</button>' +
      '</div></div>'
    document.body.appendChild(box)
    box.addEventListener('click', function (e) {
      if (e.target.closest('[data-lab-trend-close]')) closeModal(box)
    })
  }

  function openAddModal(patient, rerender) {
    var existing = document.getElementById('lab-add-modal')
    if (existing) closeModal(existing)
    var box = document.createElement('div')
    box.id = 'lab-add-modal'
    box.className = 'hy-modal'
    box.innerHTML =
      '<div class="hy-modal__mask" data-lab-add-close></div>' +
      '<div class="hy-modal__dialog" role="dialog" aria-modal="true">' +
      '<div class="hy-modal__header"><h3 class="hy-modal__title">新增检验</h3>' +
      '<button type="button" class="hy-modal__close" data-lab-add-close aria-label="关闭">×</button></div>' +
      '<div class="hy-modal__body">' +
      '<div class="lab-form-grid">' +
      '<label class="hy-field"><span class="hy-field__label">项目名称</span>' +
      '<input class="hy-input" id="lab-add-project" value="手工检验" /></label>' +
      '<label class="hy-field"><span class="hy-field__label">标本</span>' +
      '<input class="hy-input" id="lab-add-sample" value="血清" /></label>' +
      '<label class="hy-field hy-field--full"><span class="hy-field__label">报告标题</span>' +
      '<input class="hy-input" id="lab-add-title" value="手工检验" /></label>' +
      '<div class="hy-field hy-field--full"><span class="hy-field__label">指标</span>' +
      '<div class="lab-form-items" id="lab-add-items">' +
      '<div class="lab-form-item-row">' +
      '<input class="hy-input" data-f="name" placeholder="名称" value="白蛋白" />' +
      '<input class="hy-input" data-f="value" placeholder="结果" value="30" />' +
      '<input class="hy-input" data-f="unit" placeholder="单位" value="g/L" />' +
      '<input class="hy-input" data-f="ref" placeholder="参考范围" value="40-55" />' +
      '<select class="hy-input" data-f="flag"><option value="">—</option><option value="L" selected>↓</option><option value="H">↑</option></select>' +
      '</div></div>' +
      '<button type="button" class="hy-btn hy-btn--ghost hy-btn--sm" data-lab-add-row style="margin-top:8px">添加指标行</button>' +
      '</div></div></div>' +
      '<div class="hy-modal__footer">' +
      '<button type="button" class="hy-btn hy-btn--ghost" data-lab-add-close>取消</button>' +
      '<button type="button" class="hy-btn hy-btn--primary" data-lab-add-save>确认</button>' +
      '</div></div>'
    document.body.appendChild(box)

    box.addEventListener('click', function (e) {
      if (e.target.closest('[data-lab-add-close]')) {
        closeModal(box)
        return
      }
      if (e.target.closest('[data-lab-add-row]')) {
        var wrap = document.getElementById('lab-add-items')
        var row = document.createElement('div')
        row.className = 'lab-form-item-row'
        row.innerHTML =
          '<input class="hy-input" data-f="name" placeholder="名称" />' +
          '<input class="hy-input" data-f="value" placeholder="结果" />' +
          '<input class="hy-input" data-f="unit" placeholder="单位" />' +
          '<input class="hy-input" data-f="ref" placeholder="参考范围" />' +
          '<select class="hy-input" data-f="flag"><option value="">—</option><option value="L">↓</option><option value="H">↑</option></select>'
        wrap.appendChild(row)
        return
      }
      if (e.target.closest('[data-lab-add-save]')) {
        var projectName = (document.getElementById('lab-add-project').value || '').trim()
        var title = (document.getElementById('lab-add-title').value || '').trim()
        var sample = (document.getElementById('lab-add-sample').value || '').trim()
        if (!projectName) {
          toast('请填写项目名称', 'warning')
          return
        }
        var items = []
        Array.prototype.forEach.call(document.querySelectorAll('#lab-add-items .lab-form-item-row'), function (row) {
          var name = (row.querySelector('[data-f="name"]').value || '').trim()
          var value = (row.querySelector('[data-f="value"]').value || '').trim()
          if (!name || !value) return
          items.push({
            name: name,
            value: value,
            unit: (row.querySelector('[data-f="unit"]').value || '').trim(),
            ref: (row.querySelector('[data-f="ref"]').value || '').trim(),
            flag: row.querySelector('[data-f="flag"]').value || '',
          })
        })
        if (!items.length) {
          toast('请至少填写一条完整指标', 'warning')
          return
        }
        var created = global.LabMock.addManualReport(patient.id, {
          projectName: projectName,
          title: title || projectName,
          sample: sample,
          applyDept: '营养科',
          items: items,
        })
        state.reportId = created.id
        closeModal(box)
        toast('已新增检验报告')
        if (typeof rerender === 'function') rerender()
      }
    })
  }

  function bind(root, patient, rerender) {
    if (!root || !patient) return

    root.addEventListener('click', function (e) {
      var select = e.target.closest('[data-lab-select]')
      if (select) {
        state.reportId = select.getAttribute('data-lab-select')
        if (typeof rerender === 'function') rerender()
        return
      }

      if (e.target.closest('[data-lab-sync]')) {
        global.LabMock.syncFromLis(patient.id)
        toast('已同步 LIS 检验数据')
        if (typeof rerender === 'function') rerender()
        return
      }

      if (e.target.closest('[data-lab-add]')) {
        openAddModal(patient, rerender)
        return
      }

      if (e.target.closest('[data-lab-print]')) {
        toast('打印报告（原型演示）', 'info')
        return
      }

      var voidBtn = e.target.closest('[data-lab-void]')
      if (voidBtn) {
        var vid = voidBtn.getAttribute('data-lab-void') || state.reportId
        if (!confirm('确定作废该检验报告吗？')) return
        if (global.LabMock.voidReport(patient.id, vid)) {
          toast('已作废')
          if (typeof rerender === 'function') rerender()
        }
        return
      }

      var starBtn = e.target.closest('[data-lab-star]')
      if (starBtn) {
        var starred = global.LabMock.toggleStar(patient.id, state.reportId, starBtn.getAttribute('data-lab-star'))
        if (starred != null) toast(starred ? '已关注' : '已取消关注')
        if (typeof rerender === 'function') rerender()
        return
      }

      var trendBtn = e.target.closest('[data-lab-trend]')
      if (trendBtn) {
        openTrendModal(patient, trendBtn.getAttribute('data-lab-trend'))
      }
    })
  }

  function resetView() {
    state.reportId = ''
    state.patientId = ''
  }

  global.PatientLabUI = {
    render: render,
    bind: bind,
    resetView: resetView,
  }
})(typeof window !== 'undefined' ? window : this)
