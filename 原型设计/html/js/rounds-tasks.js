;(function () {
  var range = 'today'
  var filters = { hospNo: '', name: '', dept: '', tag: '' }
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

  function isAbnormal(row) {
    return row.status === 'overdue' || !!row.overdue
  }

  function statusHtml(row) {
    if (row.status === 'done') return '<span class="round-status is-done">已查房</span>'
    if (row.status === 'cancelled') return '<span class="round-status is-cancelled">已取消</span>'
    if (isAbnormal(row)) {
      return (
        '<span class="round-status is-overdue is-abnormal">' +
        '<span class="round-status__mark">超时</span>逾期未处理</span>'
      )
    }
    return '<span class="round-status is-pending">待查房</span>'
  }

  function sourceHtml(row) {
    return escapeHtml(row.source || '-')
  }

  function readFilters() {
    filters.hospNo = $('f-hospNo').value || ''
    filters.name = $('f-name').value || ''
    filters.dept = window.HyWidgets.getValue('f-dept') || ''
    filters.tag = $('f-tag').value || ''
  }

  function applyFieldFilters(list) {
    return list.filter(function (row) {
      if (applied.hospNo && String(row.hospNo).indexOf(applied.hospNo.trim()) < 0) return false
      if (applied.name && String(row.name).indexOf(applied.name.trim()) < 0) return false
      if (applied.dept && row.dept !== applied.dept) return false
      if (applied.tag && String(row.hospitalTag || '').indexOf(applied.tag.trim()) < 0) return false
      return true
    })
  }

  function filtered() {
    return applyFieldFilters(window.RoundsMock.getTasks(range))
  }

  function setRange(next) {
    range = next || 'today'
    page = 1
    selected = {}
    render()
  }

  function updateStats() {
    $('stat-today').textContent = window.RoundsMock.countToday()
    $('stat-history').textContent = window.RoundsMock.countHistory()
    $('stat-overdue').textContent = window.RoundsMock.countOverdue()
    document.querySelectorAll('#round-stats .stat[data-range]').forEach(function (el) {
      el.classList.toggle('is-active', el.getAttribute('data-range') === range)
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
        ? '<tr><td colspan="12" class="screen-empty">暂无查房任务</td></tr>'
        : slice
            .map(function (row) {
              var info = row.patient
                ? window.formatPatientInfoHtml(row.patient)
                : escapeHtml(row.name + ' ' + row.sex + ' ' + (row.age != null ? row.age + '岁' : ''))
              var canAct = row.status === 'pending' || isAbnormal(row)
              var abnormal = isAbnormal(row)
              return (
                '<tr' +
                (abnormal ? ' class="is-abnormal"' : '') +
                '>' +
                '<td><label class="hy-checkbox hy-checkbox--solo"><input type="checkbox" data-chk="' +
                row.id +
                '"' +
                (selected[row.id] ? ' checked' : '') +
                ' /><span class="hy-checkbox__box"></span></label></td>' +
                '<td>' +
                escapeHtml(row.taskDate || '-') +
                '</td>' +
                '<td>' +
                escapeHtml(row.hospNo) +
                '</td>' +
                '<td>' +
                info +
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
                escapeHtml(row.recentRx || '-') +
                '</td>' +
                '<td>' +
                escapeHtml(row.lastRoundSummary || '-') +
                '</td>' +
                '<td>' +
                sourceHtml(row) +
                '</td>' +
                '<td>' +
                statusHtml(row) +
                '</td>' +
                '<td><div class="action-cell">' +
                '<button type="button" class="hy-btn hy-btn--link hy-btn--sm" data-intervene="' +
                escapeHtml(row.patientId) +
                '">营养干预</button>' +
                (canAct
                  ? '<button type="button" class="hy-btn hy-btn--link hy-btn--sm" data-register="' +
                    escapeHtml(row.patientId) +
                    '">查房登记</button>' +
                    (window.HyWidgets && window.HyWidgets.linkBtn
                      ? window.HyWidgets.linkBtn({
                          attrs: 'data-cancel="' + escapeHtml(row.id) + '"',
                          text: '取消',
                          danger: true,
                        })
                      : '<button type="button" class="hy-btn hy-btn--link hy-btn--danger hy-btn--sm" data-cancel="' +
                        escapeHtml(row.id) +
                        '">取消</button>')
                  : '<button type="button" class="hy-btn hy-btn--link hy-btn--sm" data-detail="' +
                    escapeHtml(row.patientId) +
                    '">详情</button>') +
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
    page = 1
    render()
  }

  function reset() {
    $('f-hospNo').value = ''
    $('f-name').value = ''
    $('f-tag').value = ''
    window.HyWidgets.setValue('f-dept', '')
    search()
  }

  function ensureModal(id) {
    var modal = document.getElementById(id)
    if (!modal) {
      modal = document.createElement('div')
      modal.id = id
      modal.className = 'hy-modal'
      modal.hidden = true
      document.body.appendChild(modal)
    }
    return modal
  }

  function openAddPatientModal() {
    var keyword = ''
    var modal = ensureModal('round-add-patient-modal')
    var closeIcon = window.hyIcon ? window.hyIcon('close', 16) : '×'

    function candidates() {
      var kw = keyword.trim()
      var existing = {}
      window.RoundsMock.getTasks('today').forEach(function (t) {
        if (t.status !== 'cancelled') existing[t.patientId] = true
      })
      return (window.inpatientList || []).filter(function (p) {
        if (existing[p.id]) return false
        if (!kw) return true
        return p.name.indexOf(kw) >= 0 || String(p.hospNo).indexOf(kw) >= 0
      })
    }

    function paint() {
      var list = candidates()
      modal.innerHTML =
        '<div class="hy-modal__dialog" role="dialog" aria-modal="true">' +
        '<div class="hy-modal__header"><h3 class="hy-modal__title">新增查房任务</h3>' +
        '<button type="button" class="hy-modal__close" data-close aria-label="关闭">' +
        closeIcon +
        '</button></div>' +
        '<div class="hy-modal__body">' +
        '<label class="hy-input" style="width:100%;margin-bottom:10px"><input id="round-add-kw" placeholder="搜索姓名 / 住院号" value="' +
        escapeHtml(keyword) +
        '" /></label>' +
        '<div class="round-patient-pick hy-table-wrap"><table class="hy-table"><thead><tr>' +
        '<th style="width:120px">住院号</th><th>患者</th><th style="width:90px">科室</th><th style="width:72px">床号</th><th style="width:80px">操作</th>' +
        '</tr></thead><tbody>' +
        (list.length
          ? list
              .map(function (p) {
                return (
                  '<tr><td>' +
                  escapeHtml(p.hospNo) +
                  '</td><td>' +
                  window.formatPatientInfoHtml(p) +
                  '</td><td>' +
                  escapeHtml(p.dept) +
                  '</td><td>' +
                  escapeHtml(p.bed) +
                  '</td><td><button type="button" class="hy-btn hy-btn--link hy-btn--sm" data-pick="' +
                  escapeHtml(p.id) +
                  '">添加</button></td></tr>'
                )
              })
              .join('')
          : '<tr><td colspan="5" style="text-align:center;color:var(--hy-color-text-placeholder)">无可添加患者</td></tr>') +
        '</tbody></table></div></div>' +
        '<div class="hy-modal__footer"><button type="button" class="hy-btn hy-btn--ghost" data-close>关闭</button></div></div>'

      modal.hidden = false
      var kwInput = document.getElementById('round-add-kw')
      if (kwInput) {
        kwInput.focus()
        kwInput.addEventListener('input', function () {
          keyword = kwInput.value || ''
          paint()
          var again = document.getElementById('round-add-kw')
          if (again) {
            again.focus()
            var len = again.value.length
            try {
              again.setSelectionRange(len, len)
            } catch (e) {
              /* ignore */
            }
          }
        })
      }
    }

    modal.onclick = function (e) {
      if (e.target === modal || e.target.closest('[data-close]')) {
        modal.hidden = true
        return
      }
      var pick = e.target.closest('[data-pick]')
      if (pick) {
        var pid = pick.getAttribute('data-pick')
        var p = window.getInpatientById(pid)
        window.RoundsMock.addTask({
          patientId: pid,
          recentRx: p && p.treat ? p.treat : '-',
          lastRoundSummary: '-',
          hospitalTag: '',
        })
        toast('已新增查房任务')
        modal.hidden = true
        setRange('today')
      }
    }

    paint()
  }

  document.addEventListener('DOMContentLoaded', function () {
    document.querySelectorAll('#round-stats .stat[data-range]').forEach(function (el) {
      el.addEventListener('click', function () {
        setRange(el.getAttribute('data-range'))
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
    $('btn-print').addEventListener('click', function () {
      var ids = Object.keys(selected)
      var list = filtered()
      if (ids.length) {
        list = list.filter(function (r) {
          return selected[r.id]
        })
      }
      if (!list.length) {
        toast('暂无可打印的查房任务', 'warning')
        return
      }
      toast('打印查房任务清单（' + list.length + ' 条，原型演示）', 'info')
    })
    $('btn-add').addEventListener('click', openAddPatientModal)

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
          '&tab=round&action=new'
        return
      }
      var detail = e.target.closest('[data-detail]')
      if (detail) {
        location.href =
          'patient-detail.html?id=' + detail.getAttribute('data-detail') + '&tab=round'
        return
      }
      var cancel = e.target.closest('[data-cancel]')
      if (cancel) {
        var tid = cancel.getAttribute('data-cancel')
        window.HyWidgets.confirmDanger({
          action: '取消',
          title: '取消查房任务',
          message: '确定取消该查房任务吗？',
          okText: '确认取消',
          onConfirm: function () {
            window.RoundsMock.cancelTask(tid)
            toast('已取消查房任务', 'warning')
            render()
          },
        })
      }
    })

    render()
  })
})()
