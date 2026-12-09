;(function () {
  var filters = {
    keyword: '',
    hospNo: '',
    dept: '',
    ward: '',
    tag: '',
    risk: '',
    treat: '',
    admitFrom: '',
    admitTo: '',
    onlyStar: false,
    onlyRoundPlan: false,
  }
  var applied = Object.assign({}, filters)
  var page = 1
  var pageSize = 10
  var viewMode = 'list'
  var rows = window.inpatientList.map(function (p) {
    return Object.assign({}, p)
  })

  function $(id) {
    return document.getElementById(id)
  }

  function filtered() {
    return rows.filter(function (row) {
      if (applied.onlyStar && !row.starred) return false
      if (applied.onlyRoundPlan && row.roundPlan === '-') return false
      if (applied.risk && row.risk !== applied.risk) return false
      if (applied.dept && row.dept !== applied.dept) return false
      if (applied.ward && row.ward !== applied.ward) return false
      if (applied.tag && row.tags.indexOf(applied.tag) < 0) return false
      if (applied.hospNo && row.hospNo.indexOf(applied.hospNo.trim()) < 0) return false
      if (applied.keyword) {
        var k = applied.keyword.trim()
        if (row.name.indexOf(k) < 0 && row.hospNo.indexOf(k) < 0) return false
      }
      if (applied.treat) {
        if (applied.treat === '未开') {
          if (row.treat.indexOf('未开') < 0) return false
        } else if (row.treat.indexOf(applied.treat) < 0) return false
      }
      if (applied.admitFrom && row.admitDate < applied.admitFrom) return false
      if (applied.admitTo && row.admitDate > applied.admitTo) return false
      return true
    })
  }

  function readFilters() {
    filters.keyword = $('f-keyword').value
    filters.hospNo = $('f-hospNo').value
    filters.dept = window.HyWidgets.getValue('f-dept')
    filters.ward = window.HyWidgets.getValue('f-ward')
    filters.tag = window.HyWidgets.getValue('f-tag')
    filters.risk = window.HyWidgets.getValue('f-risk')
    filters.treat = window.HyWidgets.getValue('f-treat')
    filters.admitFrom = window.HyWidgets.getValue('f-admitFrom')
    filters.admitTo = window.HyWidgets.getValue('f-admitTo')
    filters.onlyStar = $('f-onlyStar').checked
    filters.onlyRoundPlan = $('f-onlyRound').checked
  }

  function search() {
    readFilters()
    applied = Object.assign({}, filters)
    page = 1
    render()
  }

  function reset() {
    $('f-keyword').value = ''
    $('f-hospNo').value = ''
    ;['f-dept', 'f-ward', 'f-tag', 'f-risk', 'f-treat', 'f-admitFrom', 'f-admitTo'].forEach(function (id) {
      window.HyWidgets.setValue(id, '')
    })
    $('f-onlyStar').checked = false
    $('f-onlyRound').checked = false
    search()
  }

  function quickRisk(risk) {
    window.HyWidgets.setValue('f-risk', risk)
    search()
  }

  function setView(mode) {
    viewMode = mode === 'card' ? 'card' : 'list'
    document.querySelectorAll('.view-switch__btn').forEach(function (btn) {
      btn.classList.toggle('is-active', btn.getAttribute('data-view') === viewMode)
    })
    $('list-view').hidden = viewMode !== 'list'
    $('card-view').hidden = viewMode !== 'card'
    render()
  }

  function renderStats(list) {
    var high = list.filter(function (r) {
      return r.risk === 'high'
    }).length
    var mid = list.filter(function (r) {
      return r.risk === 'mid'
    }).length
    var low = list.filter(function (r) {
      return r.risk === 'low'
    }).length
    var round = list.filter(function (r) {
      return r.roundPlan !== '-'
    }).length
    $('stat-total').textContent = list.length
    $('stat-high').textContent = high
    $('stat-mid').textContent = mid
    $('stat-low').textContent = low
    $('stat-round').textContent = round
    document.querySelectorAll('.stat[data-risk]').forEach(function (el) {
      el.classList.toggle('is-active', el.getAttribute('data-risk') === (applied.risk || ''))
    })
  }

  function balanceClass(n) {
    var num = Number(n)
    if (isNaN(num)) return ''
    if (num < 0) return ' is-debt'
    if (num < 100) return ' is-low'
    return ''
  }

  function starBtn(row) {
    return (
      '<button type="button" class="star-btn' +
      (row.starred ? ' is-on' : '') +
      '" data-star="' +
      row.id +
      '" data-tip="' +
      (row.starred ? '取消关注' : '关注') +
      '">' +
      window.hyIcon('star', 16) +
      '</button>'
    )
  }

  function actionCell(row) {
    return (
      '<div class="action-cell">' +
      '<button type="button" class="hy-btn hy-btn--link hy-btn--sm" data-detail="' +
      row.id +
      '">详情</button>' +
      '<button type="button" class="hy-btn hy-btn--link hy-btn--sm" data-timeline="' +
      row.id +
      '">病历总览</button>' +
      '<button type="button" class="hy-btn hy-btn--link hy-btn--sm" data-wb="' +
      row.id +
      '">' +
      (row.inWorkbench ? '移出工作台' : '移入工作台') +
      '</button>' +
      '</div>'
    )
  }

  function renderTable(slice) {
    $('table-body').innerHTML = slice
      .map(function (row) {
        return (
          '<tr>' +
          '<td>' +
          starBtn(row) +
          '</td>' +
          '<td class="ellipsis" title="' +
          row.hospNo +
          '">' +
          row.hospNo +
          '</td>' +
          '<td>' +
          window.formatPatientInfoHtml(row) +
          '</td>' +
          '<td class="ellipsis" title="' +
          row.tags.join('、') +
          '">' +
          row.tags.join('、') +
          '</td>' +
          '<td class="balance-cell' +
          balanceClass(row.balance) +
          '">' +
          window.formatBalance(row.balance) +
          '</td>' +
          '<td>' +
          row.dept +
          '</td>' +
          '<td>' +
          row.bed +
          '</td>' +
          '<td class="ellipsis risk-' +
          row.risk +
          '" title="' +
          row.screen +
          '">' +
          row.screen +
          '</td>' +
          '<td class="ellipsis" title="' +
          row.consult +
          '">' +
          row.consult +
          '</td>' +
          '<td class="ellipsis" title="' +
          row.assess +
          '">' +
          row.assess +
          '</td>' +
          '<td class="ellipsis" title="' +
          row.treat +
          '">' +
          row.treat +
          '</td>' +
          '<td class="ellipsis' +
          (row.labAbnormal !== '-' ? ' abnormal' : '') +
          '" title="' +
          row.labAbnormal +
          '">' +
          row.labAbnormal +
          '</td>' +
          '<td>' +
          row.roundPlan +
          '</td>' +
          '<td>' +
          row.admitDate +
          '</td>' +
          '<td>' +
          actionCell(row) +
          '</td>' +
          '</tr>'
        )
      })
      .join('')
  }

  function renderCards(slice) {
    if (!slice.length) {
      $('card-view').innerHTML = '<div class="patient-card-empty">暂无患者数据</div>'
      return
    }
    $('card-view').innerHTML = slice
      .map(function (row) {
        var sexClass = row.sex === '女' ? 'is-female' : 'is-male'
        return (
          '<article class="patient-card">' +
          '<header class="patient-card__head">' +
          '<img class="patient-avatar patient-avatar--sm ' +
          sexClass +
          '" src="' +
          window.patientAvatarSrc(row) +
          '" alt="' +
          row.name +
          '头像" width="40" height="40" />' +
          '<div class="patient-card__identity">' +
          window.formatPatientInfoHtml(row) +
          '<div class="patient-card__hosp">' +
          row.hospNo +
          ' · ' +
          row.dept +
          ' · ' +
          row.bed +
          '</div></div>' +
          '<span class="patient-card__balance' +
          balanceClass(row.balance) +
          '">' +
          window.formatBalance(row.balance) +
          '<small>元</small></span>' +
          '</header>' +
          '<div class="patient-card__tags">' +
          row.tags
            .map(function (t) {
              return '<span class="hy-tag">' + t + '</span>'
            })
            .join('') +
          '</div>' +
          '<div class="patient-card__summary">' +
          '<span>' +
          row.screen +
          '</span>' +
          (row.roundPlan !== '-'
            ? '<span class="patient-card__chip">' + row.roundPlan + '</span>'
            : '') +
          (row.labAbnormal !== '-'
            ? '<span class="patient-card__chip abnormal">' + row.labAbnormal + '</span>'
            : '') +
          '</div>' +
          '<footer class="patient-card__foot">' +
          actionCell(row) +
          starBtn(row) +
          '</footer>' +
          '</article>'
        )
      })
      .join('')
  }

  function renderPager(list) {
    var totalPages = Math.max(1, Math.ceil(list.length / pageSize) || 1)
    if (page > totalPages) page = totalPages
    $('pager-text').textContent =
      '共 ' + list.length + ' 条 · 第 ' + page + ' / ' + totalPages + ' 页'
  }

  function render() {
    var list = filtered()
    renderStats(list)
    renderPager(list)
    var start = (page - 1) * pageSize
    var slice = list.slice(start, start + pageSize)
    if (viewMode === 'card') {
      renderCards(slice)
    } else {
      renderTable(slice)
    }
  }

  function onListClick(e) {
    var star = e.target.closest('[data-star]')
    if (star) {
      var id = star.getAttribute('data-star')
      var row = rows.find(function (r) {
        return r.id === id
      })
      if (row) {
        row.starred = !row.starred
        window.HyWidgets.toast(row.starred ? '成功关注' : '取消关注')
        render()
      }
      return
    }
    var detail = e.target.closest('[data-detail]')
    if (detail) {
      location.href = 'patient-detail.html?id=' + detail.getAttribute('data-detail')
      return
    }
    var timeline = e.target.closest('[data-timeline]')
    if (timeline) {
      location.href =
        'patient-detail.html?id=' + timeline.getAttribute('data-timeline') + '&tab=timeline'
      return
    }
    var wb = e.target.closest('[data-wb]')
    if (wb) {
      var r = rows.find(function (x) {
        return x.id === wb.getAttribute('data-wb')
      })
      if (r) {
        if (r.inWorkbench) {
          window.HyWidgets.confirmDanger({
            action: '移出',
            title: '确认移出',
            message: '确定将该患者移出工作台吗？',
            okText: '确认移出',
            onConfirm: function () {
              r.inWorkbench = false
              window.HyWidgets.toast('已移出工作台')
              render()
            },
          })
        } else {
          r.inWorkbench = true
          window.HyWidgets.toast('已移入工作台')
          render()
        }
      }
    }
  }

  document.addEventListener('DOMContentLoaded', function () {
    $('btn-view-list').innerHTML = window.hyIcon('list', 16)
    $('btn-view-card').innerHTML = window.hyIcon('grid', 16)

    $('btn-search').addEventListener('click', search)
    $('btn-reset').addEventListener('click', reset)
    document.querySelectorAll('.stat[data-risk]').forEach(function (el) {
      el.addEventListener('click', function () {
        quickRisk(el.getAttribute('data-risk'))
      })
    })
    document.querySelectorAll('.view-switch__btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        setView(btn.getAttribute('data-view'))
      })
    })
    $('table-body').addEventListener('click', onListClick)
    $('card-view').addEventListener('click', onListClick)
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
    setView('list')
  })
})()
