/**
 * 患者详情 · 病历总览
 * 左：加宽日期卡 + 差异化环节标签｜右：当日分区详情
 */
;(function (global) {
  var TYPE_META = {
    admit: { label: '入院', short: '入院', tab: '', tone: 'admit' },
    screen: { label: '筛查', short: '筛查', tab: 'screen', tone: 'screen' },
    assess: { label: '评估', short: '评估', tab: 'assess', tone: 'assess' },
    diagnosis: { label: '诊断', short: '诊断', tab: 'diagnosis', tone: 'diagnosis' },
    treat: { label: '治疗', short: '治疗', tab: 'treat', tone: 'treat' },
    round: { label: '查房', short: '查房', tab: 'round', tone: 'round' },
    consult: { label: '会诊', short: '会诊', tab: 'consult', tone: 'consult' },
    edu: { label: '宣教', short: '宣教', tab: 'edu', tone: 'edu' },
    lab: { label: '检验', short: '检验', tab: 'lab', tone: 'lab' },
  }

  var FILTERS = [
    { key: 'screen', label: '筛查' },
    { key: 'assess', label: '评估' },
    { key: 'diagnosis', label: '诊断' },
    { key: 'treat', label: '治疗' },
    { key: 'round', label: '查房' },
    { key: 'consult', label: '会诊' },
    { key: 'edu', label: '宣教' },
    { key: 'lab', label: '检验' },
  ]

  function labsForPatient(pid) {
    if (global.LabMock && typeof global.LabMock.getTimelineLabs === 'function') {
      return global.LabMock.getTimelineLabs(pid)
    }
    return []
  }

  var state = {
    typeFilter: 'all',
    dateFrom: '',
    dateTo: '',
    selectedDate: '',
  }
  var lastDays = []
  var lastPatient = null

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
    return ''
  }

  function formatCardDate(iso) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || '')
    if (!m) return iso || '-'
    return m[1].slice(2) + '/' + m[2] + '/' + m[3]
  }

  function weekdayLabel(iso) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || '')
    if (!m) return ''
    var d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]))
    if (isNaN(d.getTime())) return ''
    return ['周日', '周一', '周二', '周三', '周四', '周五', '周六'][d.getDay()]
  }

  function num(v) {
    var n = Number(v)
    if (!isFinite(n)) return '-'
    return String(Math.round(n * 100) / 100)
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
    var meta = TYPE_META[ev.type] || { label: ev.type, short: ev.type, tab: '', tone: '' }
    list.push({
      id: ev.id,
      type: ev.type,
      typeLabel: meta.label,
      short: meta.short,
      tone: meta.tone,
      tab: meta.tab,
      time: ev.time,
      date: datePart(ev.time),
      title: ev.title || meta.label,
      summary: ev.summary || '',
      operator: ev.operator || '-',
      dept: ev.dept || '-',
      status: ev.status || '',
      raw: ev.raw || null,
    })
  }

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
        raw: { admitDiagnosis: patient.admitDiagnosis || patient.diagnosis || '-' },
      })
    }

    if (global.ScreeningMock && global.ScreeningMock.getRecords) {
      global.ScreeningMock.getRecords(pid).forEach(function (r) {
        pushEvent(list, {
          id: 'screen-' + r.id,
          type: 'screen',
          time: r.surveyTime,
          title: r.templateName || '营养筛查',
          summary: (r.score != null ? r.score + ' 分 · ' : '') + (r.result || ''),
          operator: r.operator,
          dept: r.dept,
          status: r.status,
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
          summary: (r.score != null ? r.score + ' 分 · ' : '') + (r.result || ''),
          operator: r.operator,
          dept: r.dept,
          status: r.status,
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
          summary: r.basis || '',
          operator: r.operator,
          dept: r.dept,
          status: r.status,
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
              ' g',
            operator: s.creator || '-',
            dept: '营养科',
            status: s.status || '',
            raw: Object.assign({ _kind: 'setting' }, s),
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
            summary: '',
            operator: o.orderDept || '营养科',
            dept: o.orderDept || '营养科',
            status: o.status || '',
            raw: Object.assign({ _kind: 'order' }, o),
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
          summary: r.content || '',
          operator: r.operator,
          dept: r.dept,
          status: r.status,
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
          summary: r.content || '',
          operator: r.operator,
          dept: r.dept,
          status: r.status,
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
          summary: eduTypeLabel(r.type),
          operator: r.operator,
          dept: r.dept,
          status: '完成',
          raw: r,
        })
      })
    }

    labsForPatient(pid).forEach(function (lab) {
      pushEvent(list, {
        id: 'lab-' + lab.id,
        type: 'lab',
        time: lab.reportTime,
        title: lab.title || '检验检查',
        summary: lab.source || '',
        operator: '-',
        dept: '-',
        status: '完成',
        raw: lab,
      })
    })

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
        map[e.date] = { date: e.date, items: [], types: [] }
        days.push(map[e.date])
      }
      map[e.date].items.push(e)
      if (map[e.date].types.indexOf(e.type) < 0) map[e.date].types.push(e.type)
    })
    days.forEach(function (d) {
      d.types.sort(function (a, b) {
        return Object.keys(TYPE_META).indexOf(a) - Object.keys(TYPE_META).indexOf(b)
      })
    })
    return days
  }

  function findDay(date) {
    for (var i = 0; i < lastDays.length; i++) {
      if (lastDays[i].date === date) return lastDays[i]
    }
    return null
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

  function renderTypeSelect() {
    var opts = FILTERS.map(function (f) {
      return { label: f.label, value: f.key }
    })
    return (
      '<div id="tl-type-filter" data-hy-select data-clearable="true" data-filterable="true" data-placeholder="环节类型" data-value="' +
      esc(state.typeFilter === 'all' ? '' : state.typeFilter || '') +
      '" data-options=\'' +
      JSON.stringify(opts).replace(/'/g, '&#39;') +
      '\' style="width:140px"></div>'
    )
  }

  function typeTags(day, active) {
    return day.types
      .map(function (t) {
        var meta = TYPE_META[t] || { short: t, tone: '' }
        return (
          '<span class="tl-type-tag tl-type-tag--' +
          esc(meta.tone || t) +
          (active ? ' is-on' : '') +
          '">' +
          esc(meta.short) +
          '</span>'
        )
      })
      .join('')
  }

  function renderDayCards(days, selectedDate) {
    if (!days.length) return '<div class="tl-empty">暂无诊疗节点</div>'
    return days
      .map(function (d) {
        var wd = weekdayLabel(d.date)
        return (
          '<button type="button" class="tl-daycard' +
          (d.date === selectedDate ? ' is-active' : '') +
          '" data-tl-day="' +
          esc(d.date) +
          '">' +
          '<div class="tl-daycard__top">' +
          '<span class="tl-daycard__date">' +
          esc(formatCardDate(d.date)) +
          '</span>' +
          (wd ? '<span class="tl-daycard__week">' + esc(wd) + '</span>' : '') +
          '</div>' +
          '<div class="tl-daycard__tags">' +
          typeTags(d, d.date === selectedDate) +
          '</div></button>'
        )
      })
      .join('')
  }

  function section(title, body) {
    if (!body) return ''
    return (
      '<section class="tl-sec">' +
      '<div class="tl-sec__hd"><div class="tl-sec__title">' +
      esc(title) +
      '</div></div>' +
      '<div class="tl-sec__bd">' +
      body +
      '</div></section>'
    )
  }

  function itemsOf(day, type) {
    return (day.items || []).filter(function (e) {
      return e.type === type
    })
  }

  function renderTextList(lines) {
    if (!lines.length) return ''
    return (
      '<ul class="tl-textlist">' +
      lines
        .map(function (line) {
          return '<li>' + esc(line) + '</li>'
        })
        .join('') +
      '</ul>'
    )
  }

  function renderScreenSection(day) {
    var list = itemsOf(day, 'screen')
    if (!list.length) return ''
    var lines = list.map(function (e) {
      var r = e.raw || {}
      return (
        (r.templateName || e.title) +
        '：' +
        (r.score != null ? r.score + ' 分' : '-') +
        '，' +
        (r.result || e.summary || '-')
      )
    })
    return section('营养筛查记录', renderTextList(lines))
  }

  function renderAssessSection(day) {
    var list = itemsOf(day, 'assess')
    if (!list.length) return ''
    var lines = list.map(function (e) {
      var r = e.raw || {}
      return (
        (r.templateName || e.title) +
        '：' +
        (r.score != null ? r.score + ' 分' : '-') +
        '，' +
        (r.result || e.summary || '-')
      )
    })
    return section('营养评估记录', renderTextList(lines))
  }

  function renderDiagSection(day) {
    var list = itemsOf(day, 'diagnosis')
    if (!list.length) return ''
    var lines = list.map(function (e) {
      var r = e.raw || {}
      var names =
        global.DiagnosisMock && global.DiagnosisMock.itemsSummary
          ? global.DiagnosisMock.itemsSummary(r.items)
          : e.title
      return names + (r.basis ? '；依据：' + String(r.basis).replace(/\s+/g, ' ') : '')
    })
    return section('营养诊断记录', renderTextList(lines))
  }

  function orderNutrients(ord) {
    if (global.TherapyMock && global.TherapyMock.nutrientsFromOrder) {
      return global.TherapyMock.nutrientsFromOrder(ord) || {}
    }
    return {}
  }

  function orderLiquidMl(ord) {
    var sum = 0
    ;(ord.lines || []).forEach(function (l) {
      var liq = Number(l.liquid)
      var qty = Number(l.qty) || 1
      var times = 1
      if (global.TherapyMock && global.TherapyMock.freqTimes) {
        times = global.TherapyMock.freqTimes(l.freq) || 1
      }
      if (liq > 0) sum += liq * qty * times
    })
    return sum > 0 ? Math.round(sum * 100) / 100 : ''
  }

  function orderContentRows(ord) {
    if (ord.items && ord.items.length) {
      return ord.items.map(function (it, idx) {
        return {
          name: it.name || '-',
          qtyText: it.qtyText || (ord.lines && ord.lines[idx] ? String(ord.lines[idx].qty || 1) : '1'),
        }
      })
    }
    if (ord.lines && ord.lines.length) {
      return ord.lines.map(function (l) {
        var p =
          global.TherapyMock && global.TherapyMock.getProductById
            ? global.TherapyMock.getProductById(l.productId)
            : null
        var dish =
          !p && global.TherapyMock && global.TherapyMock.getDietDishById
            ? global.TherapyMock.getDietDishById(l.dishId)
            : null
        return {
          name: (p && p.name) || (dish && dish.name) || l.productId || l.dishId || '-',
          qtyText: String(l.qty || 1) + ((p && p.unit) || (dish && dish.unit) || ''),
        }
      })
    }
    return [{ name: '-', qtyText: '-' }]
  }

  function renderOrderSection(day) {
    var orders = itemsOf(day, 'treat').filter(function (e) {
      return e.raw && e.raw._kind === 'order'
    })
    var settings = itemsOf(day, 'treat').filter(function (e) {
      return e.raw && e.raw._kind === 'setting'
    })
    var html = ''

    if (settings.length) {
      html += renderTextList(
        settings.map(function (e) {
          var s = e.raw || {}
          return (
            '营养设定（' +
            (s.formula || '-') +
            '）：能量 ' +
            (s.energy != null ? s.energy : '-') +
            ' kcal，蛋白 ' +
            (s.protein != null ? s.protein : '-') +
            ' g，状态 ' +
            (s.status || '-')
          )
        }),
      )
    }

    if (orders.length) {
      var tot = { liquid: 0, energy: 0, protein: 0, fat: 0, carb: 0 }
      var rows = ''
      orders.forEach(function (e) {
        var ord = e.raw
        var n = orderNutrients(ord)
        var liquid = orderLiquidMl(ord)
        var contents = orderContentRows(ord)
        tot.liquid += Number(liquid) || 0
        tot.energy += Number(n.energy) || 0
        tot.protein += Number(n.protein) || 0
        tot.fat += Number(n.fat) || 0
        tot.carb += Number(n.carb) || 0
        contents.forEach(function (c, idx) {
          rows +=
            '<tr>' +
            '<td>' +
            (idx === 0 ? esc(ord.type || '-') : '') +
            '</td>' +
            '<td>' +
            (idx === 0 ? esc(timePart(ord.orderTime) || ord.orderTime || '-') : '') +
            '</td>' +
            '<td>' +
            (idx === 0 ? esc(ord.category || '-') : '') +
            '</td>' +
            '<td class="ellipsis" title="' +
            esc(c.name) +
            '">' +
            esc(c.name) +
            '</td>' +
            '<td>' +
            esc(c.qtyText) +
            '</td>' +
            '<td>' +
            (idx === 0 ? esc(ord.prep || '-') : '') +
            '</td>' +
            '<td>' +
            (idx === 0 ? (liquid !== '' ? esc(liquid) : '-') : '') +
            '</td>' +
            '<td>' +
            (idx === 0 ? esc(num(n.energy)) : '') +
            '</td>' +
            '<td>' +
            (idx === 0 ? esc(num(n.protein)) : '') +
            '</td>' +
            '<td>' +
            (idx === 0 ? esc(num(n.fat)) : '') +
            '</td>' +
            '<td>' +
            (idx === 0 ? esc(num(n.carb)) : '') +
            '</td></tr>'
        })
      })
      rows +=
        '<tr class="tl-order-total">' +
        '<td colspan="6">合计</td>' +
        '<td>' +
        esc(num(tot.liquid)) +
        '</td>' +
        '<td>' +
        esc(num(tot.energy)) +
        '</td>' +
        '<td>' +
        esc(num(tot.protein)) +
        '</td>' +
        '<td>' +
        esc(num(tot.fat)) +
        '</td>' +
        '<td>' +
        esc(num(tot.carb)) +
        '</td></tr>'

      html +=
        '<div class="tl-table-wrap">' +
        '<table class="hy-table tl-order-table">' +
        '<thead><tr>' +
        '<th>处方类型</th><th>开嘱时间</th><th>类型</th><th>内容</th><th>数量</th><th>剂型</th>' +
        '<th>总液量(ml)</th><th>总能量(kcal)</th><th>总蛋白(g)</th><th>总脂肪(g)</th><th>总碳水(g)</th>' +
        '</tr></thead><tbody>' +
        rows +
        '</tbody></table></div>'
    }

    if (!html) return ''
    return section('营养医嘱记录', html)
  }

  function renderRoundSection(day) {
    var list = itemsOf(day, 'round')
    if (!list.length) return ''
    var lines = list.map(function (e) {
      return String(e.raw && e.raw.content ? e.raw.content : e.summary || '-').replace(/\n+/g, ' ')
    })
    return section('查房记录', renderTextList(lines))
  }

  function renderConsultSection(day) {
    var list = itemsOf(day, 'consult')
    if (!list.length) return ''
    var lines = list.map(function (e) {
      return String(e.raw && e.raw.content ? e.raw.content : e.summary || '-').replace(/\n+/g, ' ')
    })
    return section('会诊记录', renderTextList(lines))
  }

  function renderEduSection(day) {
    var list = itemsOf(day, 'edu')
    if (!list.length) return ''
    var lines = list.map(function (e) {
      return (e.title || '-') + '（' + eduTypeLabel(e.raw && e.raw.type) + '）'
    })
    return section('营养宣教记录', renderTextList(lines))
  }

  function renderAdmitSection(day) {
    var list = itemsOf(day, 'admit')
    if (!list.length) return ''
    var lines = list.map(function (e) {
      return (
        '入院同步：' +
        (e.raw && e.raw.admitDiagnosis ? e.raw.admitDiagnosis : e.summary || '-')
      )
    })
    return section('入院信息', renderTextList(lines))
  }

  function renderLabSection(day) {
    var list = itemsOf(day, 'lab')
    if (!list.length) return ''
    var blocks = list
      .map(function (e, idx) {
        var lab = e.raw || {}
        var rows = (lab.items || [])
          .map(function (it) {
            var flag =
              it.flag === 'H'
                ? '<span class="tl-lab-flag is-high">↑</span>'
                : it.flag === 'L'
                  ? '<span class="tl-lab-flag is-low">↓</span>'
                  : ''
            return (
              '<tr><td>' +
              esc(it.name) +
              '</td><td>' +
              esc(it.result) +
              flag +
              '</td><td>' +
              esc(it.unit || '-') +
              '</td><td>' +
              esc(it.ref || '-') +
              '</td></tr>'
            )
          })
          .join('')
        return (
          '<div class="tl-lab-block">' +
          '<div class="tl-lab-block__hd">' +
          esc(lab.title || '检验检查') +
          (list.length > 1 ? String(idx + 1) : '') +
          (lab.source ? '<span class="tl-lab-src">' + esc(lab.source) + '</span>' : '') +
          '</div>' +
          '<table class="hy-table tl-lab-table"><thead><tr>' +
          '<th>项目</th><th>结果</th><th>单位</th><th>参考范围</th>' +
          '</tr></thead><tbody>' +
          rows +
          '</tbody></table></div>'
        )
      })
      .join('')
    return section('检验检查', blocks)
  }

  function renderDayDetail(day) {
    if (!day) {
      return '<div class="tl-main"><div class="tl-empty">选择左侧日期查看当日详情</div></div>'
    }
    var body =
      renderAdmitSection(day) +
      renderScreenSection(day) +
      renderAssessSection(day) +
      renderDiagSection(day) +
      renderOrderSection(day) +
      renderRoundSection(day) +
      renderConsultSection(day) +
      renderEduSection(day) +
      renderLabSection(day)

    if (!body) body = '<div class="tl-empty">当日暂无明细</div>'

    return (
      '<div class="tl-main">' +
      '<div class="tl-main__hd">日期：' +
      esc(formatCardDate(day.date)) +
      (weekdayLabel(day.date) ? ' · ' + esc(weekdayLabel(day.date)) : '') +
      '</div>' +
      '<div class="tl-main__body">' +
      body +
      '</div></div>'
    )
  }

  function applyDaySelection(rootEl, date) {
    if (!rootEl) return
    state.selectedDate = date || ''
    rootEl.querySelectorAll('.tl-daycard.is-active').forEach(function (el) {
      el.classList.remove('is-active')
    })
    if (date) {
      var btn = rootEl.querySelector('[data-tl-day="' + date + '"]')
      if (btn) btn.classList.add('is-active')
    }
    var layout = rootEl.querySelector('.tl-layout')
    if (!layout) return
    var next = renderDayDetail(findDay(date))
    var old = layout.querySelector('.tl-main')
    if (old) old.outerHTML = next
    else layout.insertAdjacentHTML('beforeend', next)
  }

  function render(patient) {
    lastPatient = patient
    var events = filteredEvents(patient)
    var days = groupByDate(events)
    lastDays = days

    if (state.selectedDate) {
      if (!findDay(state.selectedDate)) state.selectedDate = days.length ? days[0].date : ''
    } else {
      state.selectedDate = days.length ? days[0].date : ''
    }

    var selected = findDay(state.selectedDate)

    return (
      '<div class="tl-page">' +
      '<div class="tl-filterbar">' +
      renderDateFilters() +
      renderTypeSelect() +
      '<div class="tl-filterbar__ops">' +
      '<button type="button" class="hy-btn hy-btn--secondary" data-tl-print>打印病历</button>' +
      '<button type="button" class="hy-btn hy-btn--ghost" data-tl-360>360病历</button>' +
      '<button type="button" class="hy-btn hy-btn--ghost" data-tl-discharge>出院小结</button>' +
      '</div></div>' +
      '<div class="tl-layout">' +
      '<div class="tl-rail">' +
      renderDayCards(days, state.selectedDate) +
      '</div>' +
      renderDayDetail(selected) +
      '</div></div>'
    )
  }

  function buildPrintHtml(patient, events) {
    var days = groupByDate(events)
    var dayHtml = days
      .map(function (day) {
        var items = day.items
          .map(function (ev) {
            return (
              '<div class="print-item"><strong>[' +
              esc(ev.typeLabel) +
              ']</strong> ' +
              esc(ev.title) +
              ' <span>' +
              esc(ev.time) +
              '</span><div>' +
              esc(ev.summary || '') +
              '</div></div>'
            )
          })
          .join('')
        return '<section class="print-day"><h3>' + esc(day.date) + '</h3>' + items + '</section>'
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
      '.print-item{margin:0 0 10px;padding-bottom:8px;border-bottom:1px dashed #e8efeb}' +
      '.print-item span{color:#5b6b63;font-size:12px;margin-left:8px}' +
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
      if (e.target.closest('[data-tl-date-clear]')) {
        state.dateFrom = ''
        state.dateTo = ''
        state.selectedDate = ''
        rerender()
        return
      }
      var dayBtn = e.target.closest('[data-tl-day]')
      if (dayBtn) {
        var d = dayBtn.getAttribute('data-tl-day') || ''
        if (d === state.selectedDate) return
        applyDaySelection(bodyEl.querySelector('.tl-page') || bodyEl, d)
        return
      }
      if (e.target.closest('[data-tl-print]')) {
        printRecord(patient || lastPatient)
        return
      }
      if (e.target.closest('[data-tl-360]')) {
        toast('360病历（原型演示）', 'info')
        return
      }
      if (e.target.closest('[data-tl-discharge]')) {
        toast('出院小结（原型演示）', 'info')
        return
      }
    })

    bodyEl.addEventListener('change', function (e) {
      var typeEl = e.target.closest('#tl-type-filter')
      if (typeEl) {
        var tv =
          global.HyWidgets && global.HyWidgets.getValue
            ? global.HyWidgets.getValue('tl-type-filter')
            : ''
        state.typeFilter = tv || 'all'
        state.selectedDate = ''
        rerender()
        return
      }
      var t = e.target.closest('#tl-date-from, #tl-date-to')
      if (!t) return
      readDateState()
      state.selectedDate = ''
      rerender()
    })
  }

  function resetView() {
    state.typeFilter = 'all'
    state.dateFrom = ''
    state.dateTo = ''
    state.selectedDate = ''
    lastDays = []
    lastPatient = null
  }

  global.PatientTimelineUI = {
    render: render,
    bind: bind,
    resetView: resetView,
    collectEvents: collectEvents,
  }
})(window)
