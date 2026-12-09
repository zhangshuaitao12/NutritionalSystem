;(function () {
  var statusTab = 'pending'
  var filters = {
    reqFrom: '',
    reqTo: '',
    invited: '',
    status: 'pending',
    bed: '',
    tag: '',
    name: '',
    reqDept: '',
    onlyStar: false,
  }
  var applied = Object.assign({}, filters)
  var page = 1
  var pageSize = 15
  var selected = {}

  function $(id) {
    return document.getElementById(id)
  }

  function toast(msg, type) {
    if (window.HyWidgets && window.HyWidgets.toast) {
      window.HyWidgets.toast(msg, type || 'success')
    }
  }

  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
  }

  function statusHtml(row) {
    var label = window.ConsultMock.statusLabel(row.status)
    if (row.status === 'done') return '<span class="consult-status is-done">' + label + '</span>'
    if (row.status === 'void') return '<span class="consult-status is-void">' + label + '</span>'
    return '<span class="consult-status is-pending">' + label + '</span>'
  }

  function starBtn(row) {
    return (
      '<button type="button" class="star-btn' +
      (row.starred ? ' is-on' : '') +
      '" data-star="' +
      escapeHtml(row.id) +
      '" data-tip="' +
      (row.starred ? '取消关注' : '关注') +
      '">' +
      window.hyIcon('star', 16) +
      '</button>'
    )
  }

  function readFilters() {
    filters.reqFrom = window.HyWidgets.getValue('f-reqFrom') || ''
    filters.reqTo = window.HyWidgets.getValue('f-reqTo') || ''
    filters.invited = window.HyWidgets.getValue('f-invited') || ''
    filters.status = window.HyWidgets.getValue('f-status') || ''
    filters.bed = $('f-bed').value || ''
    filters.tag = $('f-tag').value || ''
    filters.name = $('f-name').value || ''
    filters.reqDept = window.HyWidgets.getValue('f-reqDept') || ''
    filters.onlyStar = $('f-onlyStar').checked
  }

  function applyFieldFilters(list) {
    return list.filter(function (row) {
      if (applied.onlyStar && !row.starred) return false
      if (applied.invited && row.invitedDept !== applied.invited) return false
      if (applied.reqDept && row.reqDept !== applied.reqDept) return false
      if (applied.bed && String(row.bed || '').indexOf(applied.bed.trim()) < 0) return false
      if (applied.tag && String(row.hospitalTag || '').indexOf(applied.tag.trim()) < 0) return false
      if (applied.name && String(row.name || '').indexOf(applied.name.trim()) < 0) return false
      if (applied.reqFrom && String(row.reqDate || '').slice(0, 10) < applied.reqFrom) return false
      if (applied.reqTo && String(row.reqDate || '').slice(0, 10) > applied.reqTo) return false
      /* 状态下拉优先；为空时用顶部 Tab */
      var st = applied.status || statusTab
      if (st && st !== 'all' && row.status !== st) return false
      return true
    })
  }

  function filtered() {
    return applyFieldFilters(window.ConsultMock.getTasks('all'))
  }

  function setStatusTab(next) {
    statusTab = next || 'pending'
    page = 1
    selected = {}
    window.HyWidgets.setValue('f-status', statusTab === 'all' ? '' : statusTab)
    filters.status = statusTab === 'all' ? '' : statusTab
    applied = Object.assign({}, filters)
    render()
  }

  function updateStats() {
    $('stat-pending').textContent = window.ConsultMock.countByStatus('pending')
    $('stat-done').textContent = window.ConsultMock.countByStatus('done')
    $('stat-void').textContent = window.ConsultMock.countByStatus('void')
    $('stat-all').textContent =
      window.ConsultMock.countByStatus('pending') +
      window.ConsultMock.countByStatus('done') +
      window.ConsultMock.countByStatus('void')
    document.querySelectorAll('#consult-stats .stat[data-status]').forEach(function (el) {
      el.classList.toggle('is-active', el.getAttribute('data-status') === statusTab)
    })
  }

  function selectedIds() {
    return Object.keys(selected).filter(function (k) {
      return selected[k]
    })
  }

  function render() {
    updateStats()

    var list = filtered()
    var total = list.length
    var maxPage = Math.max(1, Math.ceil(total / pageSize))
    if (page > maxPage) page = maxPage
    var start = (page - 1) * pageSize
    var slice = list.slice(start, start + pageSize)

    $('pager-text').textContent = '共 ' + total + ' 条'
    $('btn-prev').disabled = page <= 1
    $('btn-next').disabled = page >= maxPage

    var allChecked =
      slice.length > 0 &&
      slice.every(function (r) {
        return selected[r.id]
      })
    $('chk-all').checked = allChecked

    $('table-body').innerHTML =
      slice.length === 0
        ? '<tr><td colspan="14" class="screen-empty">暂无会诊任务</td></tr>'
        : slice
            .map(function (row) {
              var info = row.patient
                ? window.formatPatientInfoHtml(row.patient)
                : escapeHtml(row.name + ' ' + row.sex + ' ' + (row.age != null ? row.age + '岁' : ''))
              var canRegister = row.status === 'pending'
              return (
                '<tr>' +
                '<td><label class="hy-checkbox hy-checkbox--solo"><input type="checkbox" data-chk="' +
                escapeHtml(row.id) +
                '"' +
                (selected[row.id] ? ' checked' : '') +
                ' /><span class="hy-checkbox__box"></span></label></td>' +
                '<td>' +
                starBtn(row) +
                '</td>' +
                '<td>' +
                escapeHtml(row.hospNo) +
                '</td>' +
                '<td>' +
                info +
                '</td>' +
                '<td class="ellipsis" title="' +
                escapeHtml(row.assessDisplay || '-') +
                '">' +
                escapeHtml(row.assessDisplay || '-') +
                '</td>' +
                '<td>' +
                escapeHtml(row.dept) +
                '</td>' +
                '<td>' +
                escapeHtml(row.ward) +
                '</td>' +
                '<td>' +
                escapeHtml(row.bed) +
                '</td>' +
                '<td>' +
                escapeHtml(row.consultType || '-') +
                '</td>' +
                '<td>' +
                escapeHtml(row.reqDept || '-') +
                '</td>' +
                '<td>' +
                escapeHtml(row.reqDoctor || '-') +
                '</td>' +
                '<td>' +
                statusHtml(row) +
                '</td>' +
                '<td>' +
                escapeHtml(row.reqDate || '-') +
                '</td>' +
                '<td><div class="action-cell">' +
                (canRegister
                  ? '<button type="button" class="hy-btn hy-btn--link hy-btn--sm" data-register="' +
                    escapeHtml(row.patientId) +
                    '" data-task="' +
                    escapeHtml(row.id) +
                    '">会诊登记</button>'
                  : '') +
                '<button type="button" class="hy-btn hy-btn--link hy-btn--sm" data-intervene="' +
                escapeHtml(row.patientId) +
                '">营养干预</button>' +
                '<button type="button" class="hy-btn hy-btn--link hy-btn--sm" data-view="' +
                escapeHtml(row.patientId) +
                '" data-task="' +
                escapeHtml(row.id) +
                '">查看</button>' +
                '<button type="button" class="hy-btn hy-btn--link hy-btn--sm" data-disease="' +
                escapeHtml(row.id) +
                '">移入专病</button>' +
                '</div></td></tr>'
              )
            })
            .join('')

    if (window.HyWidgets && window.HyWidgets.syncTableCellTips) {
      window.HyWidgets.syncTableCellTips(document.querySelector('.hy-table-wrap'))
    }
  }

  function search() {
    readFilters()
    applied = Object.assign({}, filters)
    if (applied.status) statusTab = applied.status
    else statusTab = 'all'
    page = 1
    render()
  }

  function reset() {
    ;['f-reqFrom', 'f-reqTo', 'f-invited', 'f-reqDept'].forEach(function (id) {
      window.HyWidgets.setValue(id, '')
    })
    window.HyWidgets.setValue('f-status', 'pending')
    $('f-bed').value = ''
    $('f-tag').value = ''
    $('f-name').value = ''
    $('f-onlyStar').checked = false
    statusTab = 'pending'
    search()
  }

  document.addEventListener('DOMContentLoaded', function () {
    document.querySelectorAll('#consult-stats .stat[data-status]').forEach(function (el) {
      el.addEventListener('click', function () {
        setStatusTab(el.getAttribute('data-status'))
      })
    })

    $('btn-search').addEventListener('click', search)
    $('btn-reset').addEventListener('click', reset)
    $('btn-prev').addEventListener('click', function () {
      if (page > 1) {
        page -= 1
        render()
      }
    })
    $('btn-next').addEventListener('click', function () {
      page += 1
      render()
    })

    $('btn-sync').addEventListener('click', function () {
      window.ConsultMock.syncFromHis()
      toast('已同步院方会诊单（原型）')
      render()
    })
    $('btn-print').addEventListener('click', function () {
      var n = selectedIds().length
      toast(n ? '已调用批量打印 ' + n + ' 条（原型）' : '请先勾选会诊任务', n ? 'info' : 'warning')
    })
    $('btn-disease').addEventListener('click', function () {
      var n = selectedIds().length
      toast(n ? '已批量移入专病 ' + n + ' 人（原型）' : '请先勾选会诊患者', n ? 'success' : 'warning')
    })
    $('btn-export').addEventListener('click', function () {
      toast('已导出 Excel（原型）', 'info')
    })
    $('btn-export-log').addEventListener('click', function () {
      toast('已导出记录（原型）', 'info')
    })

    $('chk-all').addEventListener('change', function () {
      var list = filtered().slice((page - 1) * pageSize, page * pageSize)
      var on = $('chk-all').checked
      list.forEach(function (r) {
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
      var star = e.target.closest('[data-star]')
      if (star) {
        window.ConsultMock.toggleStar(star.getAttribute('data-star'))
        var on = star.classList.contains('is-on')
        toast(on ? '取消关注' : '成功关注')
        render()
        return
      }
      var detailName = e.target.closest('[data-detail]')
      if (detailName) {
        location.href =
          'patient-detail.html?id=' + detailName.getAttribute('data-detail') + '&tab=consult'
        return
      }
      var intervene = e.target.closest('[data-intervene]')
      if (intervene) {
        location.href =
          'patient-detail.html?id=' + intervene.getAttribute('data-intervene') + '&tab=treat'
        return
      }
      var register = e.target.closest('[data-register]')
      if (register) {
        location.href =
          'patient-detail.html?id=' +
          register.getAttribute('data-register') +
          '&tab=consult&action=new&consultId=' +
          encodeURIComponent(register.getAttribute('data-task') || '')
        return
      }
      var view = e.target.closest('[data-view]')
      if (view) {
        location.href =
          'patient-detail.html?id=' + view.getAttribute('data-view') + '&tab=consult'
        return
      }
      var disease = e.target.closest('[data-disease]')
      if (disease) {
        toast('已移入专病（原型）')
      }
    })

    render()
  })
})()
