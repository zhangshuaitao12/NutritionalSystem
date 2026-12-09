;(function () {
  var filters = {
    execFrom: '',
    execTo: '',
    dept: '',
    ward: '',
    name: '',
    hospNo: '',
    product: '',
    orderType: '',
    status: '',
  }
  var applied = Object.assign({}, filters)
  var page = 1
  var pageSize = 10
  var selected = {}
  var rows = (window.deliveryOrderList || []).map(function (r) {
    return Object.assign({}, r)
  })

  function $(id) {
    return document.getElementById(id)
  }

  function readFilters() {
    var status = filters.status
    filters.execFrom = window.HyWidgets.getValue('f-execFrom')
    filters.execTo = window.HyWidgets.getValue('f-execTo')
    filters.dept = window.HyWidgets.getValue('f-dept')
    filters.ward = window.HyWidgets.getValue('f-ward')
    filters.name = $('f-name').value
    filters.hospNo = $('f-hospNo').value
    filters.product = $('f-product').value
    filters.orderType = window.HyWidgets.getValue('f-orderType')
    filters.status = status
  }

  function filtered() {
    return rows.filter(function (row) {
      if (applied.status && row.status !== applied.status) return false
      if (applied.dept && row.dept !== applied.dept) return false
      if (applied.ward && row.ward !== applied.ward) return false
      if (applied.orderType && row.orderType !== applied.orderType) return false
      if (applied.execFrom && row.execDate < applied.execFrom) return false
      if (applied.execTo && row.execDate > applied.execTo) return false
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

  function search() {
    readFilters()
    applied = Object.assign({}, filters)
    page = 1
    clearSelectionOutside()
    render()
  }

  function reset() {
    window.HyWidgets.setValue('f-execFrom', '2026-12-07')
    window.HyWidgets.setValue('f-execTo', '2026-12-07')
    ;['f-dept', 'f-ward', 'f-orderType'].forEach(function (id) {
      window.HyWidgets.setValue(id, '')
    })
    $('f-name').value = ''
    $('f-hospNo').value = ''
    $('f-product').value = ''
    filters.status = ''
    search()
  }

  function quickStatus(status) {
    filters.status = status || ''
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

  function renderStats(list) {
    var pending = 0
    var delivering = 0
    var done = 0
    var qtySum = 0
    list.forEach(function (r) {
      qtySum += Number(r.qty) || 0
      if (r.status === 'pending') pending += 1
      else if (r.status === 'delivering') delivering += 1
      else if (r.status === 'done') done += 1
    })
    $('stat-total').textContent = list.length
    $('stat-pending').textContent = pending
    $('stat-delivering').textContent = delivering
    $('stat-done').textContent = done
    $('stat-qty').textContent = qtySum
    document.querySelectorAll('.stat[data-status]').forEach(function (el) {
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

  function qtyHtml(row) {
    var info = window.formatDeliveryQty(row)
    return '<span class="del-qty ' + info.cls + '">' + info.text + '</span>'
  }

  function renderTable(slice) {
    $('table-body').innerHTML = slice
      .map(function (row) {
        var checked = selected[row.id] ? ' checked' : ''
        return (
          '<tr data-row="' +
          row.id +
          '">' +
          '<td><label class="hy-checkbox hy-checkbox--solo"><input type="checkbox" data-chk="' +
          row.id +
          '"' +
          checked +
          ' /><span class="hy-checkbox__box"></span></label></td>' +
          '<td>' +
          row.orderType +
          '</td>' +
          '<td>' +
          row.campus +
          '</td>' +
          '<td>' +
          row.execDate +
          '</td>' +
          '<td>' +
          row.deliverReq +
          '</td>' +
          '<td>' +
          row.deliverTime +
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
    renderStats(list)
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
      window.HyWidgets.toast('已配送订单不可创建工单', 'warning')
      return
    }
    window.HyWidgets.toast('已创建配送工单（' + list.length + ' 条，原型演示）')
  }

  function onConfirmDelivery() {
    var list = requireSelection('请先勾选待确认的订单')
    if (!list) return
    var actionable = list.filter(function (r) {
      return r.status === 'pending' || r.status === 'delivering'
    })
    if (!actionable.length) {
      window.HyWidgets.toast('所选订单均已配送', 'warning')
      return
    }
    window.HyWidgets.confirm({
      title: '配送确定',
      message: '确认将已选 ' + actionable.length + ' 条订单推进配送状态？',
      okText: '确认',
      danger: false,
      onConfirm: function () {
        actionable.forEach(function (r) {
          if (r.status === 'pending') r.status = 'delivering'
          else if (r.status === 'delivering') r.status = 'done'
        })
        window.HyWidgets.toast('已更新配送状态')
        render()
      },
    })
  }

  function onPrint(kind) {
    var list = requireSelection(kind === 'label' ? '请先勾选待打印标签的订单' : '请先勾选待打印清单的订单')
    if (!list) return
    window.HyWidgets.toast(
      (kind === 'label' ? '打印标签' : '打印配送清单') + '（' + list.length + ' 条，原型演示）',
      'info'
    )
  }

  document.addEventListener('DOMContentLoaded', function () {
    readFilters()
    applied = Object.assign({}, filters)

    $('btn-search').addEventListener('click', search)
    $('btn-reset').addEventListener('click', reset)
    $('btn-create-wo').addEventListener('click', onCreateWorkOrder)
    $('btn-confirm').addEventListener('click', onConfirmDelivery)
    $('btn-print-label').addEventListener('click', function () {
      onPrint('label')
    })
    $('btn-print-list').addEventListener('click', function () {
      onPrint('list')
    })

    document.querySelectorAll('.stat[data-status]').forEach(function (el) {
      el.addEventListener('click', function () {
        quickStatus(el.getAttribute('data-status'))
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
