;(function () {
  var DEMO_TODAY = window.PREPARE_DEMO_TODAY || '2026-12-09'
  var filters = {
    execFrom: '',
    execTo: '',
    form: '',
    meal: '',
    dept: '',
    ward: '',
    name: '',
    hospNo: '',
    product: '',
    status: '',
    focus: '',
  }
  var applied = Object.assign({}, filters)
  var page = 1
  var pageSize = 10
  var selected = {}
  var rows = (window.prepareOrderList || []).map(function (r) {
    return Object.assign({}, r)
  })

  var FOCUS_LABEL = {
    overdue: '超时',
    today: '今日',
    tomorrow: '明日',
  }

  function $(id) {
    return document.getElementById(id)
  }

  function rowFocus(row) {
    return window.getPrepareFocus(row, DEMO_TODAY)
  }

  function readFilters() {
    var status = filters.status
    var focus = filters.focus
    filters.execFrom = window.HyWidgets.getValue('f-execFrom')
    filters.execTo = window.HyWidgets.getValue('f-execTo')
    filters.form = window.HyWidgets.getValue('f-form')
    filters.meal = window.HyWidgets.getValue('f-meal')
    filters.dept = window.HyWidgets.getValue('f-dept')
    filters.ward = window.HyWidgets.getValue('f-ward')
    filters.name = $('f-name').value
    filters.hospNo = $('f-hospNo').value
    filters.product = $('f-product').value
    filters.status = status
    filters.focus = focus
  }

  function matchMeal(rowMeal, filterMeal) {
    if (!filterMeal) return true
    if (!rowMeal) return false
    return rowMeal.split('/').indexOf(filterMeal) >= 0 || rowMeal.indexOf(filterMeal) >= 0
  }

  function baseFiltered() {
    return rows.filter(function (row) {
      if (applied.form && row.form !== applied.form) return false
      if (applied.dept && row.dept !== applied.dept) return false
      if (applied.ward && row.ward !== applied.ward) return false
      if (applied.execFrom && row.execDate < applied.execFrom) return false
      if (applied.execTo && row.execDate > applied.execTo) return false
      if (!matchMeal(row.execMeal, applied.meal)) return false
      if (applied.name) {
        var n = applied.name.trim()
        if (row.name.indexOf(n) < 0) return false
      }
      if (applied.hospNo) {
        var h = applied.hospNo.trim()
        if (row.hospNo.indexOf(h) < 0) return false
      }
      if (applied.product) {
        var p = applied.product.trim()
        if (row.product.indexOf(p) < 0) return false
      }
      return true
    })
  }

  function filtered() {
    return baseFiltered().filter(function (row) {
      if (applied.status && row.status !== applied.status) return false
      if (applied.focus && rowFocus(row) !== applied.focus) return false
      return true
    })
  }

  function search() {
    readFilters()
    applied = Object.assign({}, filters)
    page = 1
    clearSelectionOutside()
    render()
  }

  function reset() {
    window.HyWidgets.setValue('f-execFrom', '2026-12-07')
    window.HyWidgets.setValue('f-execTo', '2026-12-10')
    ;['f-form', 'f-meal', 'f-dept', 'f-ward'].forEach(function (id) {
      window.HyWidgets.setValue(id, '')
    })
    $('f-name').value = ''
    $('f-hospNo').value = ''
    $('f-product').value = ''
    filters.status = ''
    filters.focus = ''
    search()
  }

  function quickStatus(status) {
    filters.status = status || ''
    search()
  }

  function quickFocus(focus) {
    filters.focus = focus || ''
    search()
  }

  function selectedIds() {
    return Object.keys(selected).filter(function (id) {
      return selected[id]
    })
  }

  function selectedRows() {
    var ids = selectedIds()
    return rows.filter(function (r) {
      return ids.indexOf(r.id) >= 0
    })
  }

  function clearSelectionOutside() {
    var visible = {}
    filtered().forEach(function (r) {
      visible[r.id] = true
    })
    Object.keys(selected).forEach(function (id) {
      if (!visible[id]) delete selected[id]
    })
  }

  function renderStats() {
    var base = baseFiltered()
    var overdue = 0
    var today = 0
    var tomorrow = 0
    base.forEach(function (r) {
      var f = rowFocus(r)
      if (f === 'overdue') overdue += 1
      else if (f === 'today') today += 1
      else if (f === 'tomorrow') tomorrow += 1
    })
    $('stat-focus-all').textContent = base.length
    $('stat-overdue').textContent = overdue
    $('stat-today').textContent = today
    $('stat-tomorrow').textContent = tomorrow
    document.querySelectorAll('#focus-stats .stat[data-focus]').forEach(function (el) {
      el.classList.toggle('is-active', el.getAttribute('data-focus') === (applied.focus || ''))
    })

    var forStatus = base.filter(function (r) {
      return !applied.focus || rowFocus(r) === applied.focus
    })
    var pending = 0
    var preparing = 0
    var done = 0
    var qtyPending = 0
    var qtyPreparing = 0
    var qtyDone = 0
    forStatus.forEach(function (r) {
      var q = Number(r.qty) || 0
      if (r.status === 'pending') {
        pending += 1
        qtyPending += q
      } else if (r.status === 'preparing') {
        preparing += 1
        qtyPreparing += q
      } else if (r.status === 'done') {
        done += 1
        qtyDone += q
      }
    })
    $('stat-total').textContent = forStatus.length
    $('stat-pending').textContent = pending
    $('stat-preparing').textContent = preparing
    $('stat-done').textContent = done
    $('qty-pending').textContent = qtyPending
    $('qty-preparing').textContent = qtyPreparing
    $('qty-done').textContent = qtyDone
    document.querySelectorAll('#status-stats .stat[data-status]').forEach(function (el) {
      el.classList.toggle('is-active', el.getAttribute('data-status') === (applied.status || ''))
    })
  }

  function patientHtml(row) {
    return window.formatPatientInfoHtml(
      {
        id: row.patientId || row.id,
        name: row.name,
        sex: row.sex,
        age: row.age,
        ageMonth: row.ageMonth,
      },
      { clickable: !!row.patientId }
    )
  }

  function focusHtml(row) {
    var f = rowFocus(row)
    if (!f) return '<span class="prep-focus-empty">—</span>'
    return '<span class="prep-focus is-' + f + '">' + (FOCUS_LABEL[f] || f) + '</span>'
  }

  function qtyHtml(row) {
    var info = window.formatPrepareQty(row)
    return '<span class="prep-qty ' + info.cls + '">' + info.text + '</span>'
  }

  function renderTable(slice) {
    $('table-body').innerHTML = slice
      .map(function (row) {
        var checked = selected[row.id] ? ' checked' : ''
        var focus = rowFocus(row)
        var trClass = focus === 'overdue' ? ' class="is-overdue"' : ''
        return (
          '<tr data-row="' +
          row.id +
          '"' +
          trClass +
          '>' +
          '<td><label class="hy-checkbox hy-checkbox--solo"><input type="checkbox" data-chk="' +
          row.id +
          '"' +
          checked +
          ' /><span class="hy-checkbox__box"></span></label></td>' +
          '<td>' +
          focusHtml(row) +
          '</td>' +
          '<td>' +
          row.campus +
          '</td>' +
          '<td>' +
          row.execDate +
          '</td>' +
          '<td class="ellipsis" title="' +
          row.execMeal +
          '">' +
          row.execMeal +
          '</td>' +
          '<td class="ellipsis" title="' +
          row.product +
          '">' +
          row.product +
          '</td>' +
          '<td>' +
          row.form +
          '</td>' +
          '<td>' +
          row.volume +
          '</td>' +
          '<td class="ellipsis" title="' +
          row.hospNo +
          '">' +
          row.hospNo +
          '</td>' +
          '<td>' +
          patientHtml(row) +
          '</td>' +
          '<td>' +
          row.dept +
          '</td>' +
          '<td>' +
          row.ward +
          '</td>' +
          '<td>' +
          (row.bed || '-') +
          '</td>' +
          '<td>' +
          qtyHtml(row) +
          '</td>' +
          '</tr>'
        )
      })
      .join('')
    syncCheckAll(slice)
  }

  function syncCheckAll(slice) {
    var all = $('chk-all')
    if (!slice.length) {
      all.checked = false
      all.indeterminate = false
      return
    }
    var n = 0
    slice.forEach(function (r) {
      if (selected[r.id]) n += 1
    })
    all.checked = n === slice.length
    all.indeterminate = n > 0 && n < slice.length
  }

  function renderPager(list) {
    var totalPages = Math.max(1, Math.ceil(list.length / pageSize) || 1)
    if (page > totalPages) page = totalPages
    $('pager-text').textContent =
      '共 ' + list.length + ' 条 · 第 ' + page + ' / ' + totalPages + ' 页 · 已选 ' + selectedIds().length
  }

  function render() {
    var list = filtered()
    renderStats()
    renderPager(list)
    var start = (page - 1) * pageSize
    renderTable(list.slice(start, start + pageSize))
  }

  function requireSelection(msg) {
    var list = selectedRows()
    if (!list.length) {
      window.HyWidgets.toast(msg || '请先勾选订单', 'warning')
      return null
    }
    return list
  }

  function onCreateWorkOrder() {
    var list = requireSelection('请先勾选待创建工单的订单')
    if (!list) return
    var bad = list.filter(function (r) {
      return r.status === 'done'
    })
    if (bad.length) {
      window.HyWidgets.toast('已配制订单不可创建工单', 'warning')
      return
    }
    list.forEach(function (r) {
      if (r.status === 'pending') r.status = 'preparing'
      r.workOrderId = r.workOrderId || 'wo-demo'
    })
    window.HyWidgets.toast('已创建配制工单（' + list.length + ' 条），请到「配制工单」执行')
    render()
  }

  function onConfirmPrepare() {
    var list = requireSelection('请先勾选待确认的订单')
    if (!list) return
    var withWo = list.filter(function (r) {
      return !!r.workOrderId
    })
    if (withWo.length) {
      window.HyWidgets.toast('已挂配制工单的订单请到「配制工单」执行确定', 'warning')
      return
    }
    var actionable = list.filter(function (r) {
      return r.status === 'pending' || r.status === 'preparing'
    })
    if (!actionable.length) {
      window.HyWidgets.toast('所选订单均已配制', 'warning')
      return
    }
    window.HyWidgets.confirm({
      title: '配制确定',
      message: '确认将已选 ' + actionable.length + ' 条订单推进配制状态？',
      okText: '确认',
      danger: false,
      onConfirm: function () {
        actionable.forEach(function (r) {
          if (r.status === 'pending') r.status = 'preparing'
          else if (r.status === 'preparing') r.status = 'done'
        })
        window.HyWidgets.toast('已更新配制状态')
        render()
      },
    })
  }

  function onPrint(kind) {
    var msgMap = {
      label: '请先勾选待打印标签的订单',
      list: '请先勾选待打印清单的订单',
      material: '请先勾选待打印领料单的订单',
    }
    var titleMap = {
      label: '打印标签',
      list: '打印配制清单',
      material: '打印领料单',
    }
    var list = requireSelection(msgMap[kind] || '请先勾选订单')
    if (!list) return
    window.HyWidgets.toast(titleMap[kind] + '（' + list.length + ' 条，原型演示）', 'info')
  }

  document.addEventListener('DOMContentLoaded', function () {
    readFilters()
    applied = Object.assign({}, filters)

    $('btn-search').addEventListener('click', search)
    $('btn-reset').addEventListener('click', reset)
    $('btn-create-wo').addEventListener('click', onCreateWorkOrder)
    $('btn-confirm').addEventListener('click', onConfirmPrepare)
    $('btn-print-label').addEventListener('click', function () {
      onPrint('label')
    })
    $('btn-print-list').addEventListener('click', function () {
      onPrint('list')
    })
    $('btn-print-material').addEventListener('click', function () {
      onPrint('material')
    })

    document.querySelectorAll('#status-stats .stat[data-status]').forEach(function (el) {
      el.addEventListener('click', function () {
        quickStatus(el.getAttribute('data-status'))
      })
    })
    document.querySelectorAll('#focus-stats .stat[data-focus]').forEach(function (el) {
      el.addEventListener('click', function () {
        quickFocus(el.getAttribute('data-focus'))
      })
    })

    $('chk-all').addEventListener('change', function () {
      var list = filtered()
      var start = (page - 1) * pageSize
      var slice = list.slice(start, start + pageSize)
      var on = $('chk-all').checked
      slice.forEach(function (r) {
        if (on) selected[r.id] = true
        else delete selected[r.id]
      })
      render()
    })

    $('table-body').addEventListener('change', function (e) {
      var chk = e.target.closest('[data-chk]')
      if (!chk) return
      var id = chk.getAttribute('data-chk')
      if (chk.checked) selected[id] = true
      else delete selected[id]
      render()
    })

    $('table-body').addEventListener('click', function (e) {
      var detail = e.target.closest('[data-detail]')
      if (detail) {
        location.href = 'patient-detail.html?id=' + detail.getAttribute('data-detail')
      }
    })

    $('btn-prev').addEventListener('click', function () {
      if (page > 1) {
        page -= 1
        render()
      }
    })
    $('btn-next').addEventListener('click', function () {
      var totalPages = Math.max(1, Math.ceil(filtered().length / pageSize) || 1)
      if (page < totalPages) {
        page += 1
        render()
      }
    })

    render()
  })
})()
