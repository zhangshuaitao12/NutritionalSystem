;(function () {
  var DEMO_TODAY = window.PREPARE_WO_DEMO_TODAY || '2026-12-09'
  var filters = {
    createdFrom: '',
    createdTo: '',
    execFrom: '',
    execTo: '',
    woNo: '',
    creator: '',
    status: '',
  }
  var applied = Object.assign({}, filters)
  var page = 1
  var pageSize = 10
  var selected = {}
  var view = 'list'
  var currentWoId = ''
  var exceptionTargetIds = null
  var exceptionDraft = false

  var rows = (window.prepareWorkOrderList || []).map(function (wo) {
    return Object.assign({}, wo, {
      items: (wo.items || []).map(function (it) {
        return Object.assign({}, it)
      }),
    })
  })

  function $(id) {
    return document.getElementById(id)
  }

  function escapeHtml(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
  }

  function findWo(id) {
    for (var i = 0; i < rows.length; i++) {
      if (rows[i].id === id) return rows[i]
    }
    return null
  }

  function readFilters() {
    var status = filters.status
    filters.createdFrom = window.HyWidgets.getValue('f-createdFrom')
    filters.createdTo = window.HyWidgets.getValue('f-createdTo')
    filters.execFrom = window.HyWidgets.getValue('f-execFrom')
    filters.execTo = window.HyWidgets.getValue('f-execTo')
    filters.woNo = $('f-woNo').value
    filters.creator = $('f-creator').value
    filters.status = status
  }

  function woMatchesExecRange(wo, from, to) {
    if (!from && !to) return true
    var dates = []
    ;(wo.items || []).forEach(function (it) {
      if (it.execDate) dates.push(it.execDate)
    })
    if (!dates.length) return false
    if (from) {
      var max = dates.slice().sort().pop()
      if (max < from) return false
    }
    if (to) {
      var min = dates.slice().sort()[0]
      if (min > to) return false
    }
    return true
  }

  function baseFiltered() {
    return rows.filter(function (wo) {
      if (applied.createdFrom && wo.createdDate < applied.createdFrom) return false
      if (applied.createdTo && wo.createdDate > applied.createdTo) return false
      if (!woMatchesExecRange(wo, applied.execFrom, applied.execTo)) return false
      if (applied.woNo) {
        var n = applied.woNo.trim()
        if (wo.woNo.indexOf(n) < 0) return false
      }
      if (applied.creator) {
        var c = applied.creator.trim()
        if (wo.creator.indexOf(c) < 0) return false
      }
      return true
    })
  }

  function filtered() {
    return baseFiltered().filter(function (wo) {
      if (applied.status && wo.status !== applied.status) return false
      return true
    })
  }

  function search() {
    readFilters()
    applied = Object.assign({}, filters)
    page = 1
    clearSelectionOutside()
    renderList()
  }

  function reset() {
    window.HyWidgets.setValue('f-createdFrom', '2026-12-07')
    window.HyWidgets.setValue('f-createdTo', DEMO_TODAY)
    window.HyWidgets.setValue('f-execFrom', '')
    window.HyWidgets.setValue('f-execTo', '')
    $('f-woNo').value = ''
    $('f-creator').value = ''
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

  function requireSelection(msg) {
    var list = selectedRows()
    if (!list.length) {
      window.HyWidgets.toast(msg || '请先勾选工单', 'warning')
      return null
    }
    return list
  }

  function renderStats(list) {
    var preparing = 0
    var done = 0
    list.forEach(function (r) {
      if (r.status === 'preparing') preparing += 1
      else if (r.status === 'done') done += 1
    })
    $('stat-total').textContent = list.length
    $('stat-preparing').textContent = preparing
    $('stat-done').textContent = done
    document.querySelectorAll('#view-list .stat[data-status]').forEach(function (el) {
      el.classList.toggle('is-active', el.getAttribute('data-status') === (applied.status || ''))
    })
  }

  function firstExceptionNote(wo) {
    for (var i = 0; i < (wo.items || []).length; i++) {
      var it = wo.items[i]
      if (it.lineStatus === 'exception' && it.exceptionNote) return it.exceptionNote
    }
    return ''
  }

  function statusHtml(wo) {
    var meta = window.PREPARE_WO_STATUS[wo.status] || { label: wo.status, cls: '' }
    return '<span class="pwo-status ' + meta.cls + '">' + meta.label + '</span>'
  }

  function excHtml(wo) {
    var has = window.prepWoHasException(wo)
    if (!has) return '<span class="pwo-exc">无</span>'
    var note = firstExceptionNote(wo)
    var tip = note ? ' data-tip="' + escapeHtml(note) + '"' : ''
    return '<span class="pwo-exc is-yes"' + tip + '>有</span>'
  }

  function renderTable(slice) {
    var tb = $('table-body')
    if (!slice.length) {
      tb.innerHTML =
        '<tr><td colspan="10" style="text-align:center;color:var(--hy-color-text-secondary);padding:28px">暂无工单</td></tr>'
      return
    }
    tb.innerHTML = slice
      .map(function (wo) {
        var checked = selected[wo.id] ? ' checked' : ''
        var actionLabel = wo.status === 'preparing' ? '执行' : '查看'
        return (
          '<tr data-id="' +
          escapeHtml(wo.id) +
          '">' +
          '<td><label class="hy-checkbox hy-checkbox--solo"><input type="checkbox" class="row-chk" data-id="' +
          escapeHtml(wo.id) +
          '"' +
          checked +
          ' /><span class="hy-checkbox__box"></span></label></td>' +
          '<td><button type="button" class="pwo-wo-link" data-open="' +
          escapeHtml(wo.id) +
          '">' +
          escapeHtml(wo.woNo) +
          '</button></td>' +
          '<td>' +
          escapeHtml(wo.createdAt) +
          '</td>' +
          '<td>' +
          escapeHtml(wo.creator) +
          '</td>' +
          '<td>' +
          escapeHtml(window.prepWoExecDateText(wo)) +
          '</td>' +
          '<td>' +
          (wo.items || []).length +
          '</td>' +
          '<td>' +
          escapeHtml(window.prepWoUnitText(wo)) +
          '</td>' +
          '<td>' +
          excHtml(wo) +
          '</td>' +
          '<td>' +
          statusHtml(wo) +
          '</td>' +
          '<td><button type="button" class="hy-btn hy-btn--ghost hy-btn--sm" data-open="' +
          escapeHtml(wo.id) +
          '">' +
          actionLabel +
          '</button></td>' +
          '</tr>'
        )
      })
      .join('')
  }

  function renderPager(total) {
    var maxPage = Math.max(1, Math.ceil(total / pageSize) || 1)
    if (page > maxPage) page = maxPage
    var selCount = selectedIds().length
    $('pager-text').textContent =
      '共 ' + total + ' 条 · 第 ' + page + '/' + maxPage + ' 页' + (selCount ? ' · 已选 ' + selCount : '')
    $('btn-prev').disabled = page <= 1
    $('btn-next').disabled = page >= maxPage
  }

  function syncChkAll(slice) {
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

  function renderList() {
    var base = baseFiltered()
    renderStats(base)
    var list = filtered()
    var start = (page - 1) * pageSize
    var slice = list.slice(start, start + pageSize)
    renderTable(slice)
    renderPager(list.length)
    syncChkAll(slice)
  }

  function showList() {
    view = 'list'
    currentWoId = ''
    exceptionDraft = false
    closeExceptionModal(true)
    $('view-list').hidden = false
    $('view-exec').hidden = true
    renderList()
  }

  function openExec(woId) {
    var wo = findWo(woId)
    if (!wo) return
    view = 'exec'
    currentWoId = woId
    exceptionDraft = false
    $('view-list').hidden = true
    $('view-exec').hidden = false
    renderExec(wo)
  }

  function patientHtml(row) {
    if (window.formatPatientInfoHtml) {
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
    return escapeHtml(row.name || '')
  }

  function renderExec(wo) {
    var meta = window.PREPARE_WO_STATUS[wo.status] || { label: wo.status, cls: '' }
    var readonly = wo.status === 'done'
    $('exec-title').textContent = wo.woNo
    $('exec-meta').innerHTML =
      '<span>创建 ' +
      escapeHtml(wo.createdAt) +
      ' · ' +
      escapeHtml(wo.creator) +
      '</span>' +
      '<span class="pwo-status ' +
      meta.cls +
      '">' +
      meta.label +
      '</span>' +
      (window.prepWoHasException(wo) ? '<span class="pwo-exc is-yes">有异常</span>' : '')

    $('btn-exec-confirm').hidden = readonly

    var groups = window.buildPrepWoMergeGroups(wo.items || [])
    var body = $('exec-body')
    if (!groups.length) {
      body.innerHTML = '<div class="pwo-exec-empty">暂无明细</div>'
      return
    }

    body.innerHTML = groups
      .map(function (g) {
        var rowsHtml = g.rows
          .map(function (row) {
            var isExc = row.lineStatus === 'exception'
            var countTip =
              row.orderCount > 1
                ? '<span class="pwo-merge-count">含 ' + row.orderCount + ' 单</span>'
                : ''
            var excCell = isExc
              ? '<div class="pwo-line-exc" data-tip="' +
                escapeHtml(row.exceptionNote || '') +
                '">' +
                escapeHtml(row.exceptionNote || '已异常') +
                '</div>'
              : readonly
                ? '-'
                : '<button type="button" class="hy-btn hy-btn--ghost hy-btn--sm" data-exc="' +
                  escapeHtml(row.itemIds.join(',')) +
                  '">异常</button>'
            return (
              '<tr class="' +
              (isExc ? 'is-exception' : '') +
              '" data-merge="' +
              escapeHtml(row.mergeKey) +
              '">' +
              '<td>' +
              escapeHtml(row.execDate) +
              '</td>' +
              '<td>' +
              escapeHtml(row.execMeal) +
              '</td>' +
              '<td>' +
              escapeHtml(row.hospNo) +
              '</td>' +
              '<td>' +
              patientHtml(row) +
              countTip +
              '</td>' +
              '<td>' +
              escapeHtml(row.dept) +
              '</td>' +
              '<td>' +
              escapeHtml(row.ward) +
              '</td>' +
              '<td>' +
              escapeHtml(row.bed || '-') +
              '</td>' +
              '<td>' +
              row.qty +
              (row.unit || '') +
              '</td>' +
              '<td>' +
              (isExc ? '<span class="pwo-exc is-yes">异常</span>' : '正常') +
              '</td>' +
              '<td>' +
              excCell +
              '</td>' +
              '</tr>'
            )
          })
          .join('')

        return (
          '<div class="pwo-group" data-product-key="' +
          escapeHtml(g.productKey) +
          '">' +
          '<div class="pwo-group__head">' +
          '<div class="pwo-group__title">' +
          escapeHtml(g.productLabel) +
          '</div>' +
          '<div class="pwo-group__sum">合计 ' +
          g.qtySum +
          (g.unit || '') +
          '</div>' +
          '</div>' +
          '<div class="hy-table-wrap"><table class="hy-table"><thead><tr>' +
          '<th style="width:100px">执行日期</th>' +
          '<th style="width:80px">餐次</th>' +
          '<th style="width:120px">住院/门诊号</th>' +
          '<th style="min-width:140px">患者</th>' +
          '<th style="width:90px">科室</th>' +
          '<th style="width:100px">病区</th>' +
          '<th style="width:64px">床号</th>' +
          '<th style="width:72px">数量</th>' +
          '<th style="width:72px">行状态</th>' +
          '<th style="width:100px">操作</th>' +
          '</tr></thead><tbody>' +
          rowsHtml +
          '</tbody></table></div></div>'
        )
      })
      .join('')
  }

  function onPrint(kind, list) {
    var titleMap = {
      label: '打印标签',
      list: '打印配制清单',
      material: '打印领料单',
    }
    var itemCount = 0
    list.forEach(function (wo) {
      itemCount += (wo.items || []).length
    })
    window.HyWidgets.toast(
      titleMap[kind] + '（' + list.length + ' 张工单 / ' + itemCount + ' 条明细，原型演示）',
      'info'
    )
  }

  function onListPrint(kind) {
    var msgMap = {
      label: '请先勾选待打印标签的工单',
      list: '请先勾选待打印清单的工单',
      material: '请先勾选待打印领料单的工单',
    }
    var list = requireSelection(msgMap[kind])
    if (!list) return
    onPrint(kind, list)
  }

  function onExecPrint(kind) {
    var wo = findWo(currentWoId)
    if (!wo) return
    onPrint(kind, [wo])
  }

  function openExceptionModal(itemIds) {
    exceptionTargetIds = itemIds
    exceptionDraft = false
    $('exc-note').value = ''
    $('modal-exception').hidden = false
  }

  function closeExceptionModal(force) {
    if (!force && $('exc-note').value.trim()) {
      exceptionDraft = true
    }
    $('modal-exception').hidden = true
    exceptionTargetIds = null
  }

  function submitException() {
    var note = $('exc-note').value.trim()
    if (!note) {
      window.HyWidgets.toast('请填写异常备注', 'warning')
      return
    }
    var wo = findWo(currentWoId)
    if (!wo || !exceptionTargetIds || !exceptionTargetIds.length) return
    var now = DEMO_TODAY + ' ' + new Date().toTimeString().slice(0, 5)
    var creator = window.PREPARE_WO_CREATOR || '王配制'
    wo.items.forEach(function (it) {
      if (exceptionTargetIds.indexOf(it.id) >= 0) {
        it.lineStatus = 'exception'
        it.exceptionNote = note
        it.exceptionAt = now
        it.exceptionBy = creator
      }
    })
    exceptionDraft = false
    $('modal-exception').hidden = true
    exceptionTargetIds = null
    window.HyWidgets.toast('已登记异常')
    renderExec(wo)
  }

  function onExecConfirm() {
    var wo = findWo(currentWoId)
    if (!wo || wo.status !== 'preparing') return
    var normals = (wo.items || []).filter(function (it) {
      return it.lineStatus !== 'exception'
    })
    if (!normals.length) {
      window.HyWidgets.toast('全部明细均为异常，无法执行确定', 'warning')
      return
    }
    var excCount = (wo.items || []).length - normals.length
    var msg =
      '确认完成本工单中 ' +
      normals.length +
      ' 条正常明细？' +
      (excCount ? '（' + excCount + ' 条异常将保持未完成）' : '')
    window.HyWidgets.confirm({
      title: '执行确定',
      message: msg,
      okText: '确认',
      danger: false,
      onConfirm: function () {
        wo.status = 'done'
        exceptionDraft = false
        window.HyWidgets.toast('工单已配制完成')
        renderExec(wo)
      },
    })
  }

  function tryBack() {
    var noteOpen = !$('modal-exception').hidden && $('exc-note').value.trim()
    if (exceptionDraft || noteOpen) {
      window.HyWidgets.confirm({
        title: '离开确认',
        message: '异常备注尚未提交，确认返回列表？',
        okText: '确认',
        danger: false,
        onConfirm: function () {
          exceptionDraft = false
          closeExceptionModal(true)
          showList()
        },
      })
      return
    }
    showList()
  }

  document.addEventListener('DOMContentLoaded', function () {
    readFilters()
    applied = Object.assign({}, filters)

    $('btn-search').addEventListener('click', search)
    $('btn-reset').addEventListener('click', reset)
    $('btn-prev').addEventListener('click', function () {
      if (page > 1) {
        page -= 1
        renderList()
      }
    })
    $('btn-next').addEventListener('click', function () {
      page += 1
      renderList()
    })

    document.querySelectorAll('#view-list .stat[data-status]').forEach(function (el) {
      el.addEventListener('click', function () {
        quickStatus(el.getAttribute('data-status') || '')
      })
    })

    $('chk-all').addEventListener('change', function () {
      var list = filtered()
      var start = (page - 1) * pageSize
      var slice = list.slice(start, start + pageSize)
      var on = $('chk-all').checked
      slice.forEach(function (r) {
        selected[r.id] = on
      })
      renderList()
    })

    $('table-body').addEventListener('change', function (e) {
      var t = e.target
      if (!t.classList.contains('row-chk')) return
      selected[t.getAttribute('data-id')] = t.checked
      renderList()
    })

    $('table-body').addEventListener('click', function (e) {
      var btn = e.target.closest('[data-open]')
      if (!btn) return
      openExec(btn.getAttribute('data-open'))
    })

    $('btn-print-label').addEventListener('click', function () {
      onListPrint('label')
    })
    $('btn-print-list').addEventListener('click', function () {
      onListPrint('list')
    })
    $('btn-print-material').addEventListener('click', function () {
      onListPrint('material')
    })

    $('btn-back').addEventListener('click', tryBack)
    $('btn-exec-print-label').addEventListener('click', function () {
      onExecPrint('label')
    })
    $('btn-exec-print-list').addEventListener('click', function () {
      onExecPrint('list')
    })
    $('btn-exec-print-material').addEventListener('click', function () {
      onExecPrint('material')
    })
    $('btn-exec-confirm').addEventListener('click', onExecConfirm)

    $('exec-body').addEventListener('click', function (e) {
      var btn = e.target.closest('[data-exc]')
      if (!btn) return
      var ids = (btn.getAttribute('data-exc') || '').split(',').filter(Boolean)
      if (!ids.length) return
      openExceptionModal(ids)
    })

    $('exc-note').addEventListener('input', function () {
      exceptionDraft = !!$('exc-note').value.trim()
    })
    $('btn-exc-ok').addEventListener('click', submitException)
    $('btn-exc-cancel').addEventListener('click', function () {
      if ($('exc-note').value.trim()) exceptionDraft = true
      closeExceptionModal(true)
    })
    $('btn-exc-close').addEventListener('click', function () {
      if ($('exc-note').value.trim()) exceptionDraft = true
      closeExceptionModal(true)
    })
    $('modal-exception').addEventListener('click', function (e) {
      if (e.target === $('modal-exception')) {
        if ($('exc-note').value.trim()) exceptionDraft = true
        closeExceptionModal(true)
      }
    })

    renderList()
  })
})()
