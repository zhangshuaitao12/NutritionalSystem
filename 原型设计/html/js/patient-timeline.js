/**
 * 患者详情 · 病历总览（时间线）
 * 聚合筛 / 评 / 诊 / 治 / 查房 / 会诊 / 宣教，支持筛选、详情与病历打印
 */
;(function (global) {
  var TYPE_META = {
    admit: { label: '入院', tab: '', tone: 'admit' },
    screen: { label: '筛查', tab: 'screen', tone: 'screen' },
    assess: { label: '评估', tab: 'assess', tone: 'assess' },
    diagnosis: { label: '诊断', tab: 'diagnosis', tone: 'diagnosis' },
    treat: { label: '治疗', tab: 'treat', tone: 'treat' },
    round: { label: '查房', tab: 'round', tone: 'round' },
    consult: { label: '会诊', tab: 'consult', tone: 'consult' },
    edu: { label: '宣教', tab: 'edu', tone: 'edu' },
  }

  var FILTERS = [
    { key: 'all', label: '全部' },
    { key: 'screen', label: '筛查' },
    { key: 'assess', label: '评估' },
    { key: 'diagnosis', label: '诊断' },
    { key: 'treat', label: '治疗' },
    { key: 'round', label: '查房' },
    { key: 'consult', label: '会诊' },
    { key: 'edu', label: '宣教' },
  ]

  var state = {
    typeFilter: 'all',
    dateFrom: '',
    dateTo: '',
    selectedId: '',
  }
  /** 当前列表缓存，用于选中时局部更新详情，避免重绘导致滚动跳动 */
  var lastEvents = []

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

  function datePart(timeStr) {
    var s = String(timeStr || '')
    return s.length >= 10 ? s.slice(0, 10) : s || '-'
  }

  function timePart(timeStr) {
    var s = String(timeStr || '')
    if (s.length >= 16) return s.slice(11, 16)
    if (s.length >= 19) return s.slice(11, 19)
    return ''
  }

  function clip(text, max) {
    var t = String(text || '').replace(/\s+/g, ' ').trim()
    if (!t) return '-'
    if (t.length <= max) return t
    return t.slice(0, max) + '…'
  }

  function orderItemsText(ord) {
    if (!ord) return '-'
    if (ord.items && ord.items.length) {
      return ord.items
        .map(function (it) {
          return it.name + (it.qtyText ? ' ×' + it.qtyText : '')
        })
        .join('、')
    }
    return ord.usage || ord.category || '-'
  }

  function eduTypeLabel(type) {
    if (global.EduMock && global.EduMock.typeMeta) {
      return global.EduMock.typeMeta(type).label || type
    }
    if (type === 'exercise') return '运动指导'
    if (type === 'recipe') return '食谱'
    return '营养宣教'
  }

  function pushEvent(list, ev) {
    if (!ev || !ev.time) return
    var meta = TYPE_META[ev.type] || { label: ev.type, tab: '', tone: '' }
    list.push({
      id: ev.id,
      type: ev.type,
      typeLabel: meta.label,
      tone: meta.tone,
      tab: meta.tab,
      time: ev.time,
      date: datePart(ev.time),
      title: ev.title || meta.label,
      summary: ev.summary || '',
      operator: ev.operator || '-',
      dept: ev.dept || '-',
      status: ev.status || '',
      fields: ev.fields || [],
      raw: ev.raw || null,
    })
  }

  /** 从各业务 mock 聚合患者时间线 */
  function collectEvents(patient) {
    var list = []
    var pid = patient.id

    if (patient.admitDate) {
      pushEvent(list, {
        id: 'admit-' + pid,
        type: 'admit',
        time: patient.admitDate + ' 00:00:00',
        title: '入院同步',
        summary: '患者信息接入营养系统',
        operator: '-',
        dept: patient.dept || '-',
        status: '完成',
        fields: [
          { label: '入院诊断', value: patient.admitDiagnosis || patient.diagnosis || '-' },
          { label: '病区/床号', value: (patient.ward || '-') + ' / ' + (patient.bed || '-') },
        ],
      })
    }

    if (global.ScreeningMock && global.ScreeningMock.getRecords) {
      global.ScreeningMock.getRecords(pid).forEach(function (r) {
        pushEvent(list, {
          id: 'screen-' + r.id,
          type: 'screen',
          time: r.surveyTime,
          title: r.templateName || '营养筛查',
          summary: (r.score != null ? '评分 ' + r.score + ' · ' : '') + (r.result || ''),
          operator: r.operator,
          dept: r.dept,
          status: r.status,
          fields: [
            { label: '量表', value: r.templateName || '-' },
            { label: '评分', value: r.score != null ? String(r.score) : '-' },
            { label: '结论', value: r.result || '-' },
            { label: '风险', value: r.risk === 'high' ? '高' : r.risk === 'mid' ? '中' : '低' },
            { label: '签名', value: r.signed ? '已签名' : '未签名' },
          ],
          raw: r,
        })
      })
    }

    if (global.AssessmentMock && global.AssessmentMock.getRecords) {
      global.AssessmentMock.getRecords(pid).forEach(function (r) {
        pushEvent(list, {
          id: 'assess-' + r.id,
          type: 'assess',
          time: r.surveyTime,
          title: r.templateName || '营养评估',
          summary: (r.score != null ? '评分 ' + r.score + ' · ' : '') + (r.result || ''),
          operator: r.operator,
          dept: r.dept,
          status: r.status,
          fields: [
            { label: '量表', value: r.templateName || '-' },
            { label: '评分', value: r.score != null ? String(r.score) : '-' },
            { label: '结论', value: r.result || '-' },
            { label: '签名', value: r.signed ? '已签名' : '未签名' },
          ],
          raw: r,
        })
      })
    }

    if (global.DiagnosisMock && global.DiagnosisMock.getRecords) {
      global.DiagnosisMock.getRecords(pid).forEach(function (r) {
        var names =
          global.DiagnosisMock.itemsSummary
            ? global.DiagnosisMock.itemsSummary(r.items)
            : (r.items || [])
                .map(function (it) {
                  return it.name
                })
                .join('、') || '-'
        pushEvent(list, {
          id: 'diag-' + r.id,
          type: 'diagnosis',
          time: r.diagTime,
          title: names,
          summary: clip(r.basis, 80),
          operator: r.operator,
          dept: r.dept,
          status: r.status,
          fields: [
            { label: '诊断', value: names },
            { label: '依据', value: r.basis || '-' },
            { label: '签名', value: r.signed ? '已签名' : '未签名' },
          ],
          raw: r,
        })
      })
    }

    if (global.TherapyMock) {
      if (global.TherapyMock.getSettings) {
        global.TherapyMock.getSettings(pid).forEach(function (s) {
          pushEvent(list, {
            id: 'setting-' + s.id,
            type: 'treat',
            time: s.startAt || s.createdAt,
            title: '营养设定 · ' + (s.formula || '-'),
            summary:
              '能量 ' +
              (s.energy != null ? s.energy : '-') +
              ' kcal · 蛋白 ' +
              (s.protein != null ? s.protein : '-') +
              ' g · ' +
              (s.status || ''),
            operator: s.creator || '-',
            dept: '营养科',
            status: s.status || '',
            fields: [
              { label: '公式', value: s.formula || '-' },
              { label: '能量', value: s.energy != null ? s.energy + ' kcal' : '-' },
              { label: '蛋白', value: s.protein != null ? s.protein + ' g' : '-' },
              { label: '状态', value: s.status || '-' },
            ],
            raw: s,
          })
        })
      }
      if (global.TherapyMock.getOrders) {
        global.TherapyMock.getOrders(pid, 'all').forEach(function (o) {
          pushEvent(list, {
            id: 'order-' + o.id,
            type: 'treat',
            time: o.orderTime,
            title: (o.type || '医嘱') + ' · ' + (o.category || ''),
            summary: orderItemsText(o) + (o.status ? ' · ' + o.status : ''),
            operator: o.orderDept || '营养科',
            dept: o.orderDept || '营养科',
            status: o.status || '',
            fields: [
              { label: '类型', value: (o.type || '-') + ' / ' + (o.category || '-') },
              { label: '项目', value: orderItemsText(o) },
              { label: '用法', value: o.usage || '-' },
              { label: '状态', value: o.status || '-' },
              { label: '签名', value: o.signed ? '已签名' : '未签名' },
            ],
            raw: o,
          })
        })
      }
    }

    if (global.RoundsMock && global.RoundsMock.getRecords) {
      global.RoundsMock.getRecords(pid).forEach(function (r) {
        pushEvent(list, {
          id: 'round-' + r.id,
          type: 'round',
          time: r.roundTime,
          title: '查房登记',
          summary: clip(r.content, 90),
          operator: r.operator,
          dept: r.dept,
          status: r.status,
          fields: [
            { label: '内容', value: r.content || '-' },
            {
              label: '不良事件',
              value:
                r.adverseEvents && r.adverseEvents.length
                  ? r.adverseEvents.length + ' 条'
                  : '无',
            },
            { label: '签名', value: r.signed ? '已签名' : '未签名' },
          ],
          raw: r,
        })
      })
    }

    if (global.ConsultMock && global.ConsultMock.getRecords) {
      global.ConsultMock.getRecords(pid).forEach(function (r) {
        pushEvent(list, {
          id: 'consult-' + r.id,
          type: 'consult',
          time: r.consultTime,
          title: '会诊意见',
          summary: clip(r.content, 90),
          operator: r.operator,
          dept: r.dept,
          status: r.status,
          fields: [
            { label: '意见', value: r.content || '-' },
            { label: '同步院方', value: r.synced ? '已同步' : '未同步' },
            { label: '签名', value: r.signed ? '已签名' : '未签名' },
          ],
          raw: r,
        })
      })
    }

    if (global.EduMock && global.EduMock.getRecords) {
      global.EduMock.getRecords(pid).forEach(function (r) {
        pushEvent(list, {
          id: 'edu-' + r.id,
          type: 'edu',
          time: r.createdAt,
          title: r.title || eduTypeLabel(r.type),
          summary: eduTypeLabel(r.type) + (r.desc ? ' · ' + r.desc : ''),
          operator: r.operator,
          dept: r.dept,
          status: '完成',
          fields: [
            { label: '类型', value: eduTypeLabel(r.type) },
            { label: '标题', value: r.title || '-' },
          ],
          raw: r,
        })
      })
    }

    list.sort(function (a, b) {
      if (a.time === b.time) return a.id < b.id ? 1 : -1
      return a.time < b.time ? 1 : -1
    })
    return list
  }

  function inDateRange(ev) {
    if (state.dateFrom && ev.date < state.dateFrom) return false
    if (state.dateTo && ev.date > state.dateTo) return false
    return true
  }

  function filterByDate(events) {
    if (!state.dateFrom && !state.dateTo) return events
    return events.filter(inDateRange)
  }

  function filteredEvents(patient) {
    var list = filterByDate(collectEvents(patient))
    if (state.typeFilter === 'all') return list
    return list.filter(function (e) {
      return e.type === state.typeFilter
    })
  }

  function groupByDate(events) {
    var days = []
    var map = {}
    events.forEach(function (e) {
      if (!map[e.date]) {
        map[e.date] = { date: e.date, items: [] }
        days.push(map[e.date])
      }
      map[e.date].items.push(e)
    })
    return days
  }

  function findSelected(events) {
    if (!events.length) return null
    if (state.selectedId) {
      for (var i = 0; i < events.length; i++) {
        if (events[i].id === state.selectedId) return events[i]
      }
    }
    return events[0]
  }

  function typeTag(ev) {
    return (
      '<span class="tl-tag tl-tag--' +
      esc(ev.tone || ev.type) +
      '">' +
      esc(ev.typeLabel) +
      '</span>'
    )
  }

  function countByType(events) {
    var counts = { all: events.length }
    FILTERS.forEach(function (f) {
      if (f.key === 'all') return
      counts[f.key] = 0
    })
    events.forEach(function (e) {
      if (counts[e.type] != null) counts[e.type] += 1
    })
    return counts
  }

  function renderDateFilters() {
    return (
      '<div class="tl-datebar">' +
      '<div id="tl-date-from" data-hy-date data-placeholder="开始日期" data-value="' +
      esc(state.dateFrom) +
      '" style="width:132px"></div>' +
      '<span class="tl-datebar__sep">至</span>' +
      '<div id="tl-date-to" data-hy-date data-placeholder="结束日期" data-value="' +
      esc(state.dateTo) +
      '" style="width:132px"></div>' +
      (state.dateFrom || state.dateTo
        ? '<button type="button" class="hy-btn hy-btn--link hy-btn--sm" data-tl-date-clear>清除</button>'
        : '') +
      '</div>'
    )
  }

  function renderFilters(counts) {
    return (
      '<div class="tl-filters" role="tablist">' +
      FILTERS.map(function (f) {
        var n = counts[f.key] != null ? counts[f.key] : 0
        return (
          '<button type="button" class="tl-filter' +
          (state.typeFilter === f.key ? ' is-active' : '') +
          '" data-tl-filter="' +
          f.key +
          '">' +
          f.label +
          '<em class="tl-filter__n">' +
          n +
          '</em></button>'
        )
      }).join('') +
      '</div>'
    )
  }

  function renderDay(day, selectedId) {
    return (
      '<div class="tl-day">' +
      '<div class="tl-day__date">' +
      esc(day.date) +
      '</div>' +
      '<div class="tl-day__rail">' +
      day.items
        .map(function (ev) {
          return (
            '<button type="button" class="tl-item' +
            (ev.id === selectedId ? ' is-active' : '') +
            '" data-tl-select="' +
            esc(ev.id) +
            '">' +
            '<span class="tl-item__dot" aria-hidden="true"></span>' +
            '<span class="tl-item__body">' +
            '<span class="tl-item__head">' +
            typeTag(ev) +
            '<span class="tl-item__time">' +
            esc(timePart(ev.time) || ev.time) +
            '</span>' +
            (ev.status
              ? '<span class="tl-item__status">' + esc(ev.status) + '</span>'
              : '') +
            '</span>' +
            '<span class="tl-item__title">' +
            esc(ev.title) +
            '</span>' +
            '<span class="tl-item__summary">' +
            esc(clip(ev.summary, 72)) +
            '</span>' +
            '</span></button>'
          )
        })
        .join('') +
      '</div></div>'
    )
  }

  function renderDetail(ev) {
    if (!ev) {
      return (
        '<div class="tl-detail">' +
        '<div class="tl-detail__empty">选择左侧节点查看明细</div></div>'
      )
    }
    var fields = (ev.fields || [])
      .map(function (f) {
        return (
          '<div class="tl-field">' +
          '<div class="tl-field__label">' +
          esc(f.label) +
          '</div>' +
          '<div class="tl-field__value">' +
          esc(f.value) +
          '</div></div>'
        )
      })
      .join('')

    var gotoBtn = ev.tab
      ? '<button type="button" class="hy-btn hy-btn--primary hy-btn--sm" data-tab="' +
        esc(ev.tab) +
        '">前往' +
        esc(ev.typeLabel) +
        '</button>'
      : ''

    return (
      '<div class="tl-detail">' +
      (gotoBtn ? '<div class="tl-detail__ops">' + gotoBtn + '</div>' : '') +
      '<div class="tl-detail__head">' +
      '<div class="tl-detail__title">' +
      esc(ev.title) +
      '</div></div>' +
      '<div class="tl-detail__meta">' +
      '<span>' +
      esc(ev.time) +
      '</span>' +
      '<span>' +
      esc(ev.operator) +
      '</span>' +
      '<span>' +
      esc(ev.dept) +
      '</span></div>' +
      '<div class="tl-detail__fields">' +
      fields +
      '</div></div>'
    )
  }

  function findEventById(id) {
    for (var i = 0; i < lastEvents.length; i++) {
      if (lastEvents[i].id === id) return lastEvents[i]
    }
    return null
  }

  function applySelection(rootEl, id) {
    if (!rootEl) return
    state.selectedId = id || ''
    rootEl.querySelectorAll('.tl-item.is-active').forEach(function (el) {
      el.classList.remove('is-active')
    })
    if (id) {
      var btn = rootEl.querySelector('[data-tl-select="' + id.replace(/"/g, '') + '"]')
      if (btn) btn.classList.add('is-active')
    }
    var detailHost = rootEl.querySelector('.tl-layout')
    if (!detailHost) return
    var next = renderDetail(id ? findEventById(id) : null)
    var old = detailHost.querySelector('.tl-detail')
    if (old) old.outerHTML = next
    else detailHost.insertAdjacentHTML('beforeend', next)
  }

  function render(patient) {
    var all = collectEvents(patient)
    var inRange = filterByDate(all)
    var events = filteredEvents(patient)
    lastEvents = events
    var selected = findSelected(events)
    if (selected) state.selectedId = selected.id
    else state.selectedId = ''

    var days = groupByDate(events)
    var rail =
      days.length === 0
        ? '<div class="tl-empty">暂无诊疗节点</div>'
        : days.map(function (d) {
            return renderDay(d, state.selectedId)
          }).join('')

    return (
      '<div class="tl-page">' +
      '<div class="tl-filterbar">' +
      renderDateFilters() +
      renderFilters(countByType(inRange)) +
      '<div class="tl-filterbar__ops">' +
      '<button type="button" class="hy-btn hy-btn--secondary" data-tl-print>打印病历</button>' +
      '</div></div>' +
      '<div class="tl-layout">' +
      '<div class="tl-rail">' +
      rail +
      '</div>' +
      renderDetail(selected) +
      '</div></div>'
    )
  }

  function buildPrintHtml(patient, events) {
    var days = groupByDate(events)
    var dayHtml = days
      .map(function (day) {
        var items = day.items
          .map(function (ev) {
            var fields = (ev.fields || [])
              .map(function (f) {
                return (
                  '<tr><th>' +
                  esc(f.label) +
                  '</th><td>' +
                  esc(f.value).replace(/\n/g, '<br/>') +
                  '</td></tr>'
                )
              })
              .join('')
            return (
              '<div class="print-item">' +
              '<div class="print-item__head">' +
              '<strong>[' +
              esc(ev.typeLabel) +
              ']</strong> ' +
              esc(ev.title) +
              ' <span class="print-item__time">' +
              esc(ev.time) +
              '</span></div>' +
              '<table class="print-fields">' +
              fields +
              '<tr><th>操作人</th><td>' +
              esc(ev.operator) +
              ' / ' +
              esc(ev.dept) +
              '</td></tr></table></div>'
            )
          })
          .join('')
        return (
          '<section class="print-day"><h3>' +
          esc(day.date) +
          '</h3>' +
          items +
          '</section>'
        )
      })
      .join('')

    var age =
      global.formatPatientAge && patient ? global.formatPatientAge(patient) : patient.age + '岁'

    return (
      '<!doctype html><html lang="zh-CN"><head><meta charset="UTF-8"/>' +
      '<title>营养病历 · ' +
      esc(patient.name) +
      '</title>' +
      '<style>' +
      'body{font-family:"Microsoft YaHei","PingFang SC",sans-serif;color:#1f2a24;margin:24px;font-size:13px;line-height:1.55}' +
      'h1{font-size:18px;margin:0 0 8px;text-align:center}' +
      'h3{font-size:14px;margin:18px 0 8px;border-bottom:1px solid #d9e3de;padding-bottom:4px}' +
      '.print-meta{display:grid;grid-template-columns:repeat(3,1fr);gap:6px 16px;margin-bottom:16px;font-size:12px}' +
      '.print-meta span em{font-style:normal;color:#5b6b63}' +
      '.print-item{margin:0 0 12px;padding:8px 0;border-bottom:1px dashed #e8efeb}' +
      '.print-item__head{margin-bottom:6px}' +
      '.print-item__time{color:#5b6b63;font-size:12px;margin-left:8px}' +
      '.print-fields{width:100%;border-collapse:collapse}' +
      '.print-fields th{width:72px;text-align:left;vertical-align:top;color:#5b6b63;font-weight:500;padding:2px 8px 2px 0}' +
      '.print-fields td{padding:2px 0;white-space:pre-wrap}' +
      '.print-foot{margin-top:24px;font-size:12px;color:#5b6b63;text-align:right}' +
      '@media print{body{margin:12mm}}' +
      '</style></head><body>' +
      '<h1>华医汇宇 · 营养诊疗病历</h1>' +
      '<div class="print-meta">' +
      '<span><em>姓名：</em>' +
      esc(patient.name) +
      '</span>' +
      '<span><em>性别/年龄：</em>' +
      esc(patient.sex) +
      ' / ' +
      esc(age) +
      '</span>' +
      '<span><em>住院号：</em>' +
      esc(patient.hospNo) +
      '</span>' +
      '<span><em>科室：</em>' +
      esc(patient.dept) +
      '</span>' +
      '<span><em>病区/床号：</em>' +
      esc(patient.ward) +
      ' / ' +
      esc(patient.bed) +
      '</span>' +
      '<span><em>入院诊断：</em>' +
      esc(patient.admitDiagnosis || patient.diagnosis || '-') +
      '</span></div>' +
      (dayHtml || '<p>暂无诊疗记录</p>') +
      '<div class="print-foot">打印时间：' +
      esc(new Date().toLocaleString('zh-CN')) +
      '（原型演示）</div>' +
      '<script>window.onload=function(){window.focus();window.print()}<\/script>' +
      '</body></html>'
    )
  }

  function printRecord(patient) {
    var events = collectEvents(patient)
    var html = buildPrintHtml(patient, events)
    var w = window.open('', '_blank', 'noopener,noreferrer,width=900,height=720')
    if (!w) {
      toast('请允许弹窗后重试打印', 'warning')
      return
    }
    w.document.open()
    w.document.write(html)
    w.document.close()
  }

  function readDateState() {
    if (!global.HyWidgets || !global.HyWidgets.getValue) return
    state.dateFrom = global.HyWidgets.getValue('tl-date-from') || ''
    state.dateTo = global.HyWidgets.getValue('tl-date-to') || ''
    if (state.dateFrom && state.dateTo && state.dateFrom > state.dateTo) {
      var tmp = state.dateFrom
      state.dateFrom = state.dateTo
      state.dateTo = tmp
      if (global.HyWidgets.setValue) {
        global.HyWidgets.setValue('tl-date-from', state.dateFrom)
        global.HyWidgets.setValue('tl-date-to', state.dateTo)
      }
    }
  }

  function bind(bodyEl, patient, rerender) {
    if (!bodyEl) return
    if (global.HyWidgets && global.HyWidgets.autoMount) {
      global.HyWidgets.autoMount(bodyEl)
    }

    bodyEl.addEventListener('click', function (e) {
      var filterBtn = e.target.closest('[data-tl-filter]')
      if (filterBtn) {
        state.typeFilter = filterBtn.getAttribute('data-tl-filter') || 'all'
        state.selectedId = ''
        rerender()
        return
      }
      if (e.target.closest('[data-tl-date-clear]')) {
        state.dateFrom = ''
        state.dateTo = ''
        state.selectedId = ''
        rerender()
        return
      }
      var selectBtn = e.target.closest('[data-tl-select]')
      if (selectBtn) {
        var sid = selectBtn.getAttribute('data-tl-select') || ''
        if (sid === state.selectedId) return
        applySelection(bodyEl.querySelector('.tl-page') || bodyEl, sid)
        return
      }
      if (e.target.closest('[data-tl-print]')) {
        printRecord(patient)
        return
      }
    })

    bodyEl.addEventListener('change', function (e) {
      var t = e.target.closest('#tl-date-from, #tl-date-to')
      if (!t) return
      readDateState()
      state.selectedId = ''
      rerender()
    })
  }

  function resetView() {
    state.typeFilter = 'all'
    state.dateFrom = ''
    state.dateTo = ''
    state.selectedId = ''
    lastEvents = []
  }

  global.PatientTimelineUI = {
    render: render,
    bind: bind,
    resetView: resetView,
    collectEvents: collectEvents,
  }
})(window)
