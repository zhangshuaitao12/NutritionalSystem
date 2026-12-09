/**
 * 患者详情 · 营养诊断
 * 左右面板：左侧诊断记录，右侧详情 / 新建
 * 选中诊断名称 → 自动填充对应模板诊断依据（无营养建议）
 */
;(function (global) {
  var state = {
    mode: 'empty', // empty | detail | form
    recordId: '',
    code: '',
    name: '',
    basis: '',
  }

  function toast(msg, type) {
    if (global.HyWidgets && global.HyWidgets.toast) {
      global.HyWidgets.toast(msg, type || 'success')
    }
  }

  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
  }

  function escapeAttr(str) {
    return escapeHtml(str).replace(/'/g, '&#39;')
  }

  function nowStr() {
    var d = new Date()
    function p(n) {
      return n < 10 ? '0' + n : '' + n
    }
    return (
      d.getFullYear() +
      '-' +
      p(d.getMonth() + 1) +
      '-' +
      p(d.getDate()) +
      ' ' +
      p(d.getHours()) +
      ':' +
      p(d.getMinutes()) +
      ':' +
      p(d.getSeconds())
    )
  }

  function currentItems() {
    if (!state.code) return []
    return [{ code: state.code, name: state.name || state.code }]
  }

  function setDiagnosis(code, name) {
    if (!code) {
      state.code = ''
      state.name = ''
      return
    }
    var dict = global.DiagnosisMock.getDictByCode(code)
    state.code = code
    state.name = name || (dict ? dict.name : code)
  }

  function applyBasisFromTemplate(code) {
    state.basis = code ? global.DiagnosisMock.getBasisByDiagCode(code) : ''
  }

  function resetDraft() {
    state.mode = 'empty'
    state.recordId = ''
    state.code = ''
    state.name = ''
    state.basis = ''
  }

  function startNewForm() {
    state.mode = 'form'
    state.recordId = ''
    state.code = ''
    state.name = ''
    state.basis = ''
  }

  function openDetail(recordId) {
    state.mode = 'detail'
    state.recordId = recordId || ''
    state.code = ''
    state.name = ''
    state.basis = ''
  }

  function isFormEditing() {
    return state.mode === 'form'
  }

  function isFormIncomplete() {
    if (!isFormEditing()) return false
    return !state.code || !String(state.basis || '').trim()
  }

  function hasDraftContent() {
    if (!isFormEditing()) return false
    return !!state.code || !!String(state.basis || '').trim()
  }

  function discardForm() {
    state.code = ''
    state.name = ''
    state.basis = ''
    state.mode = 'empty'
    state.recordId = ''
  }

  function openLeaveConfirm(onConfirm) {
    if (global.ScaleFormUI && global.ScaleFormUI.openLeaveConfirm) {
      global.ScaleFormUI.openLeaveConfirm({
        incomplete: isFormIncomplete(),
        modalId: 'diag-confirm-modal',
        onConfirm: onConfirm,
      })
      return
    }
    if (confirm('当前页面有未提交内容，确定离开吗？')) {
      if (onConfirm) onConfirm()
    }
  }

  function requestLeaveForm(onConfirm) {
    if (!isFormEditing()) {
      if (onConfirm) onConfirm()
      return
    }
    if (!hasDraftContent()) {
      discardForm()
      if (onConfirm) onConfirm()
      return
    }
    openLeaveConfirm(function () {
      discardForm()
      if (onConfirm) onConfirm()
    })
  }

  function handleBack(rerender) {
    if (isFormEditing()) {
      requestLeaveForm(function () {
        rerender()
      })
      return
    }
    state.mode = 'empty'
    state.recordId = ''
    rerender()
  }

  function statusHtml(r, plain) {
    if (r.voided || r.status === '作废') {
      return '<span class="diag-list-status is-void">已作废</span>'
    }
    if (r.signed) {
      return plain
        ? '<span class="diag-list-status is-done is-plain">已签名</span>'
        : '<span class="diag-list-status is-done">已签名</span>'
    }
    return plain
      ? '<span class="diag-list-status is-pending is-plain">未签名</span>'
      : '<span class="diag-list-status is-pending">未签名</span>'
  }

  function panelFooter(btnsHtml) {
    return '<div class="diag-panel-footer"><div class="diag-panel-footer__actions">' + btnsHtml + '</div></div>'
  }

  function diagSelectOptions() {
    return global.DiagnosisMock.getDict().map(function (d) {
      return { value: d.code, label: d.code + '  ' + d.name }
    })
  }

  function renderLeftList(patientId) {
    var records = global.DiagnosisMock.getRecords(patientId)
    var rows =
      records.length === 0
        ? '<div class="diag-list-empty">暂无诊断记录</div>'
        : records
            .map(function (r) {
              var names = global.DiagnosisMock.itemsSummary(r.items)
              var active =
                state.mode !== 'form' && state.recordId === r.id ? ' is-active' : ''
              var voidedCls = r.voided || r.status === '作废' ? ' is-voided' : ''
              return (
                '<button type="button" class="diag-list-item' +
                active +
                voidedCls +
                '" data-diag-view="' +
                escapeAttr(r.id) +
                '">' +
                '<div class="diag-list-item__top">' +
                '<div class="diag-list-item__name" title="' +
                escapeAttr(names) +
                '">' +
                escapeHtml(names) +
                '</div>' +
                statusHtml(r, true) +
                '</div>' +
                '<div class="diag-list-item__meta">' +
                '<span class="diag-list-item__operator">' +
                escapeHtml(r.operator || '-') +
                '</span>' +
                '<span class="diag-list-item__time">' +
                escapeHtml(r.diagTime) +
                '</span></div></button>'
              )
            })
            .join('')

    return (
      '<aside class="diag-split__list">' +
      '<div class="diag-split__list-hd">' +
      '<div class="diag-split__list-title">诊断记录</div>' +
      '<button type="button" class="hy-btn hy-btn--primary hy-btn--sm" data-diag-new>新增</button>' +
      '</div>' +
      '<div class="diag-list-body">' +
      rows +
      '</div></aside>'
    )
  }

  function renderEmptyRight() {
    return (
      '<div class="diag-split__empty">' +
      '<p>暂无选中记录</p>' +
      '<button type="button" class="hy-btn hy-btn--primary" data-diag-new>新增营养诊断</button>' +
      '</div>'
    )
  }

  function renderForm() {
    var optionsJson = escapeAttr(JSON.stringify(diagSelectOptions()))
    return (
      '<div class="diag-panel-page">' +
      '<div class="diag-panel-hd">' +
      '<div><div class="screen-title">新建营养诊断</div></div>' +
      '</div>' +
      '<div class="diag-panel-body">' +
      '<div class="diag-field">' +
      '<div class="diag-field__label"><span><span class="is-required">*</span>诊断名称</span></div>' +
      '<div id="diag-name-select" class="diag-name-select" data-hy-select data-placeholder="诊断名称" data-clearable="true" data-filterable="true" data-options="' +
      optionsJson +
      '"' +
      (state.code ? ' data-value="' + escapeAttr(state.code) + '"' : '') +
      '></div></div>' +
      '<div class="diag-field">' +
      '<div class="diag-field__label">' +
      '<span><span class="is-required">*</span>诊断依据</span>' +
      '<div class="diag-field__ops">' +
      '<button type="button" class="hy-btn hy-btn--secondary" data-diag-save-tpl>存为模板</button>' +
      '<button type="button" class="hy-btn hy-btn--primary" data-diag-open-tpl>引入模板</button>' +
      '<button type="button" class="hy-btn hy-btn--primary" data-diag-open-clinical>插入诊疗数据</button>' +
      '</div></div>' +
      '<textarea class="hy-textarea" data-diag-basis rows="10" placeholder="诊断依据">' +
      escapeHtml(state.basis) +
      '</textarea></div>' +
      '</div>' +
      panelFooter(
        '<button type="button" class="hy-btn hy-btn--ghost" data-diag-back>返回</button>' +
          '<button type="button" class="hy-btn hy-btn--secondary" data-diag-submit>确认</button>' +
          '<button type="button" class="hy-btn hy-btn--primary" data-diag-sign-submit>签名并提交</button>',
      ) +
      '</div>'
    )
  }

  function renderDetail(patient) {
    var record = global.DiagnosisMock.getRecordById(patient.id, state.recordId)
    if (!record) return renderEmptyRight()
    var names = global.DiagnosisMock.itemsSummary(record.items)
    var code = global.DiagnosisMock.primaryCode(record.items)
    var voided = !!(record.voided || record.status === '作废')
    var ops =
      '<div class="ops diag-panel-hd__ops">' +
      '<button type="button" class="hy-btn hy-btn--ghost hy-btn--sm" data-diag-back>返回</button> ' +
      '<button type="button" class="hy-btn hy-btn--secondary hy-btn--sm" data-diag-print="' +
      escapeAttr(record.id) +
      '">打印</button>'
    if (!voided && !record.signed) {
      ops +=
        ' <button type="button" class="hy-btn hy-btn--primary hy-btn--sm" data-diag-sign="' +
        escapeAttr(record.id) +
        '">签名</button>'
    }
    if (!voided) {
      ops +=
        ' ' +
        (global.HyWidgets && global.HyWidgets.linkBtn
          ? global.HyWidgets.linkBtn('data-diag-void', record.id, '作废')
          : '<button type="button" class="hy-btn hy-btn--link hy-btn--danger hy-btn--sm" data-diag-void="' +
            escapeAttr(record.id) +
            '">作废</button>')
    }
    ops += '</div>'
    return (
      '<div class="diag-panel-page">' +
      '<div class="diag-panel-hd">' +
      '<div><div class="screen-title">诊断详情</div>' +
      '<div class="screen-hint">' +
      escapeHtml(record.diagTime) +
      ' · ' +
      escapeHtml(record.operator) +
      ' · ' +
      escapeHtml(record.dept || '-') +
      ' · ' +
      (voided ? '已作废' : record.signed ? '已签名' : '未签名') +
      '</div></div>' +
      ops +
      '</div>' +
      '<div class="diag-panel-body">' +
      '<div class="diag-detail-meta">' +
      '<div><span class="diag-detail-meta__label">诊断名称</span><b>' +
      escapeHtml(names) +
      '</b></div>' +
      '<div><span class="diag-detail-meta__label">ICD 编码</span><span class="diag-code">' +
      escapeHtml(code) +
      '</span></div>' +
      '<div><span class="diag-detail-meta__label">数据来源</span>' +
      escapeHtml(record.source || '本系统') +
      '</div>' +
      '<div><span class="diag-detail-meta__label">状态</span>' +
      statusHtml(record) +
      '</div></div>' +
      '<div class="diag-detail-block"><h4>诊断依据</h4><p class="diag-detail-text">' +
      escapeHtml(record.basis || '-') +
      '</p></div>' +
      '</div></div>'
    )
  }

  function renderRight(patient) {
    if (state.mode === 'form') return renderForm()
    if (state.mode === 'detail') return renderDetail(patient)
    return renderEmptyRight()
  }

  function render(patient) {
    return (
      '<div class="diag-split">' +
      renderLeftList(patient.id) +
      '<section class="diag-split__main">' +
      renderRight(patient) +
      '</section></div>'
    )
  }

  function submit(patient, withSign, rerender) {
    syncNameFromSelect()
    if (!state.code) {
      toast('请选择诊断名称', 'warning')
      return
    }
    if (!String(state.basis || '').trim()) {
      toast('请填写诊断依据', 'warning')
      return
    }
    var items = currentItems()
    var rec = global.DiagnosisMock.addRecord(patient.id, {
      id: global.DiagnosisMock.nextNo(),
      items: items,
      basis: String(state.basis).trim(),
      diagTime: nowStr(),
      operator:
        (global.HySession && global.HySession.userName) || '演示',
      dept: patient.dept,
      source: '本系统',
      status: '完成',
      signed: !!withSign,
    })
    patient.diagnosis = global.DiagnosisMock.itemsSummary(items)
    toast(withSign ? '已签名并提交' : '诊断已保存')
    openDetail(rec.id)
    rerender()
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

  function closeModal(modal) {
    if (modal) modal.hidden = true
  }

  function openTplPicker(rerender) {
    if (!global.TplModalUI) return
    global.TplModalUI.openImport({
      modalId: 'diag-tpl-modal',
      title: '引入诊断模板',
      getList: function (scope) {
        return global.DiagnosisMock.getTemplates(scope)
      },
      getById: function (id) {
        return global.DiagnosisMock.getTemplateById(id)
      },
      matchKeyword: function (t, kw) {
        return (
          String(t.name || '').toLowerCase().indexOf(kw) >= 0 ||
          String(t.category || '').toLowerCase().indexOf(kw) >= 0 ||
          String(t.desc || '').toLowerCase().indexOf(kw) >= 0 ||
          String(t.basis || '').toLowerCase().indexOf(kw) >= 0
        )
      },
      renderDetail: function (tpl) {
        if (!tpl) return global.TplModalUI.renderDetailShell({})
        var first = (tpl.items || [])[0]
        var table =
          '<div class="hy-table-wrap thr-tpl-detail__table">' +
          '<table class="hy-table"><thead><tr>' +
          '<th style="width:140px">ICD 编码</th><th>诊断名称</th><th>分类</th>' +
          '</tr></thead><tbody><tr><td class="diag-code">' +
          escapeHtml(first ? first.code : '-') +
          '</td><td>' +
          escapeHtml(first ? first.name : '-') +
          '</td><td>' +
          escapeHtml(tpl.category || '-') +
          '</td></tr></tbody></table></div>'
        return global.TplModalUI.renderDetailShell({
          name: tpl.name,
          desc: tpl.desc || '-',
          metaHtml: table,
          bodyHtml: global.TplModalUI.renderPreviewBlock(
            '诊断依据',
            escapeHtml(tpl.basis || '-'),
          ),
        })
      },
      onImport: function (tpl, mode) {
        var first = (tpl.items || [])[0]
        var replace = mode === 'replace'
        if (replace || !state.code) {
          if (first) setDiagnosis(first.code, first.name)
          else if (replace) setDiagnosis('', '')
        }
        if (replace || !String(state.basis || '').trim()) {
          state.basis = tpl.basis || ''
        }
        toast('已引入模板「' + tpl.name + '」')
        rerender()
      },
    })
  }

  function openSaveTpl(rerender) {
    syncNameFromSelect()
    if (!state.code && !String(state.basis || '').trim()) {
      toast('请先填写诊断名称或诊断依据再存为模板', 'warning')
      return
    }
    if (!global.TplModalUI) return
    var dict = state.code ? global.DiagnosisMock.getDictByCode(state.code) : null
    global.TplModalUI.openSave({
      modalId: 'diag-save-tpl-modal',
      title: '存为模板',
      categories: global.DiagnosisMock.getCategories(),
      defaultCategory: (dict && dict.category) || '',
      defaultName: state.name || '',
      onConfirm: function (form) {
        if (global.DiagnosisMock.hasTemplateName(form.name)) {
          toast('模板名称已存在，请更换名称', 'warning')
          return false
        }
        global.DiagnosisMock.addTemplate({
          name: form.name,
          category: form.category,
          desc: form.desc,
          scope: 'personal',
          scopeLabel: '个人',
          items: currentItems(),
          basis: String(state.basis || '').trim(),
        })
        toast('已存为个人模板：' + form.name)
        if (rerender) rerender()
      },
    })
  }

  function openClinicalPicker(patient, rerender) {
    if (!global.ClinicalPickerUI || !global.ClinicalPickerUI.open) {
      toast('诊疗数据组件未加载', 'warning')
      return
    }
    global.ClinicalPickerUI.open({
      patient: patient,
      modalId: 'diag-clinical-modal',
      excludeTabs: ['diagnosis'],
      existingText: state.basis || '',
      onConfirm: function (fresh) {
        var existingBasis = String(state.basis || '').trim()
        var joined = fresh.join('\n')
        state.basis = existingBasis ? existingBasis + '\n' + joined : joined
        rerender()
      },
    })
  }

  function syncNameFromSelect() {
    if (!global.HyWidgets || !global.HyWidgets.getValue) return
    var code = global.HyWidgets.getValue('diag-name-select')
    if (!code) {
      setDiagnosis('', '')
      return
    }
    setDiagnosis(code)
  }

  function syncDraftFromDom(bodyEl) {
    if (!bodyEl) return
    var basis = bodyEl.querySelector('[data-diag-basis]')
    if (basis) state.basis = basis.value
    syncNameFromSelect()
  }

  function fillBasisFromSelectedName(bodyEl) {
    syncNameFromSelect()
    if (!state.code) {
      state.basis = ''
    } else {
      applyBasisFromTemplate(state.code)
    }
    var ta = bodyEl && bodyEl.querySelector('[data-diag-basis]')
    if (ta) ta.value = state.basis
  }

  function mountNameSelect(bodyEl) {
    if (!bodyEl) return
    if (global.HyWidgets && global.HyWidgets.autoMount) {
      global.HyWidgets.autoMount(bodyEl)
    }
    if (state.code && global.HyWidgets && global.HyWidgets.setValue) {
      global.HyWidgets.setValue('diag-name-select', state.code)
    }
  }

  function bind(bodyEl, patient, rerender) {
    if (!bodyEl || bodyEl._diagBound) return
    bodyEl._diagBound = true
    mountNameSelect(bodyEl)

    bodyEl.addEventListener('change', function (e) {
      if (e.target && (e.target.id === 'diag-name-select' || e.target.closest('#diag-name-select'))) {
        fillBasisFromSelectedName(bodyEl)
      }
    })

    bodyEl.addEventListener('click', function (e) {
      if (e.target.closest('[data-diag-new]')) {
        var goNew = function () {
          startNewForm()
          rerender()
        }
        if (isFormEditing() && hasDraftContent()) {
          requestLeaveForm(goNew)
          return
        }
        goNew()
        return
      }
      if (e.target.closest('[data-diag-back]')) {
        syncDraftFromDom(bodyEl)
        handleBack(rerender)
        return
      }
      var view = e.target.closest('[data-diag-view]')
      if (view) {
        var goView = function () {
          openDetail(view.getAttribute('data-diag-view'))
          rerender()
        }
        if (isFormEditing() && hasDraftContent()) {
          requestLeaveForm(goView)
          return
        }
        if (isFormEditing()) discardForm()
        goView()
        return
      }
      var sign = e.target.closest('[data-diag-sign]')
      if (sign) {
        var rec = global.DiagnosisMock.getRecordById(
          patient.id,
          sign.getAttribute('data-diag-sign'),
        )
        if (rec) {
          rec.signed = true
          toast('签名成功')
          rerender()
        }
        return
      }
      var voidBtn = e.target.closest('[data-diag-void]')
      if (voidBtn) {
        var voidId = voidBtn.getAttribute('data-diag-void')
        global.HyWidgets.confirmDanger('作废', '该诊断记录', function () {
          global.DiagnosisMock.voidRecord(patient.id, voidId)
          if (state.recordId === voidId) {
            state.mode = 'detail'
            state.recordId = voidId
          }
          toast('已作废该诊断记录（仍保留在列表中）', 'warning')
          rerender()
        })
        return
      }
      if (e.target.closest('[data-diag-print]') || e.target.closest('[data-diag-print-form]')) {
        toast('已调用打印预览（原型）', 'info')
        return
      }
      if (e.target.closest('[data-diag-open-tpl]')) {
        syncDraftFromDom(bodyEl)
        openTplPicker(rerender)
        return
      }
      if (e.target.closest('[data-diag-save-tpl]')) {
        syncDraftFromDom(bodyEl)
        openSaveTpl(rerender)
        return
      }
      if (e.target.closest('[data-diag-open-clinical]')) {
        syncDraftFromDom(bodyEl)
        openClinicalPicker(patient, rerender)
        return
      }
      if (e.target.closest('[data-diag-submit]')) {
        syncDraftFromDom(bodyEl)
        submit(patient, false, rerender)
        return
      }
      if (e.target.closest('[data-diag-sign-submit]')) {
        syncDraftFromDom(bodyEl)
        submit(patient, true, rerender)
        return
      }
    })

    bodyEl.addEventListener('input', function (e) {
      if (e.target.hasAttribute('data-diag-basis')) state.basis = e.target.value
    })
  }

  function resetToList() {
    if (state.mode === 'form') return
    if (state.mode !== 'detail') {
      state.mode = 'empty'
      state.recordId = ''
    }
  }

  global.PatientDiagnosisUI = {
    render: render,
    bind: bind,
    resetToList: resetToList,
    isFormEditing: isFormEditing,
    requestLeaveForm: requestLeaveForm,
    discardForm: discardForm,
    getMode: function () {
      return state.mode
    },
  }
})(window)
