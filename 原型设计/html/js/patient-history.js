/**
 * 患者详情 · 病史（院方同步 · 只读）
 */
;(function (global) {
  function escapeHtml(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
  }

  function toast(msg, type) {
    if (global.HyWidgets && global.HyWidgets.toast) {
      global.HyWidgets.toast(msg, type || 'success')
    }
  }

  function render(patient) {
    var rec = global.HistoryMock.getHistory(patient.id)
    var fields = global.HistoryMock.fieldList(rec)
    var syncMeta = rec.syncTime
      ? escapeHtml(rec.source || '医院系统') + ' · ' + escapeHtml(rec.syncTime)
      : '尚未同步'

    var cards = fields
      .map(function (f) {
        return (
          '<div class="hist-card">' +
          '<h4 class="hist-card__label">' +
          escapeHtml(f.label) +
          '</h4>' +
          '<div class="hist-card__text">' +
          escapeHtml(f.value) +
          '</div></div>'
        )
      })
      .join('')

    return (
      '<div class="hist-page">' +
      '<div class="screen-toolbar">' +
      '<div class="ops">' +
      '<button type="button" class="hy-btn hy-btn--ghost" data-hist-sync>同步数据</button>' +
      '</div>' +
      '<div class="hist-sync-meta" data-hist-sync-meta>' +
      syncMeta +
      '</div></div>' +
      '<div class="hist-grid">' +
      cards +
      '</div></div>'
    )
  }

  function bind(root, patient, rerender) {
    if (!root || !patient) return
    root.addEventListener('click', function (e) {
      if (!e.target.closest('[data-hist-sync]')) return
      global.HistoryMock.syncFromHospital(patient.id)
      toast('已同步医院系统病史数据', 'success')
      if (typeof rerender === 'function') rerender()
    })
  }

  global.PatientHistoryUI = {
    render: render,
    bind: bind,
  }
})(typeof window !== 'undefined' ? window : this)
