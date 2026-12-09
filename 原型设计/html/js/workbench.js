;(function () {
  var todos = [
    { label: '待会诊', count: 5, href: 'consult-list.html' },
    { label: '待查房', count: 12, href: 'rounds-tasks.html' },
    { label: '待复筛', count: 5, href: 'placeholder.html?title=筛评复查' },
    { label: '待复评', count: 3, href: 'placeholder.html?title=筛评复查' },
    { label: '收退费', count: 8, href: 'placeholder.html?title=收退费记录' },
    { label: '待配制', count: 6, href: 'prepare-list.html' },
    { label: '待配送', count: 4, href: 'delivery-list.html' },
    { label: '待回访', count: 2, href: 'placeholder.html?title=回访计划' },
    { label: '待复诊', count: 1, href: 'placeholder.html?title=复诊计划' },
  ]

  var rows = window.inpatientList.map(function (p) {
    return Object.assign({}, p)
  })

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
      '">移出工作台</button>' +
      '</div>'
    )
  }

  function render() {
    var kw = (document.getElementById('wb-keyword').value || '').trim()
    var list = rows.filter(function (p) {
      return p.inWorkbench
    })
    if (kw) {
      list = list.filter(function (p) {
        return p.name.indexOf(kw) >= 0 || p.hospNo.indexOf(kw) >= 0
      })
    }

    document.getElementById('todo-grid').innerHTML = todos
      .map(function (t) {
        return (
          '<a class="todo-item" href="' +
          t.href +
          '"><span>' +
          t.label +
          '</span><b>' +
          t.count +
          '</b></a>'
        )
      })
      .join('')

    document.getElementById('wb-body').innerHTML = list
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
          row.assess +
          '">' +
          row.assess +
          '</td>' +
          '<td class="ellipsis" title="' +
          row.treat +
          '">' +
          row.treat +
          '</td>' +
          '<td>' +
          actionCell(row) +
          '</td>' +
          '</tr>'
        )
      })
      .join('')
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
      }
    }
  }

  document.addEventListener('DOMContentLoaded', function () {
    document.getElementById('wb-search').addEventListener('click', render)
    document.getElementById('wb-body').addEventListener('click', onListClick)
    render()
  })
})()
