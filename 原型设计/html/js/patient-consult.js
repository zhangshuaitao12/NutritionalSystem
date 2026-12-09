/**
 * 患者详情 · 会诊
 * 左记录列表 / 右详情或会诊登记
 * 支持：公共·个人模板、插入诊疗数据（含营养设定）
 */
;(function (global) {
  var state = {
    mode: 'empty', // empty | detail | form
    recordId: '',
    taskId: '',
    consultTime: '',
    content: '',
    dirty: false,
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

  function resetDraft() {
    state.mode = 'empty'
    state.recordId = ''
    state.taskId = ''
    state.consultTime = ''
    state.content = ''
    state.dirty = false
  }

  function startNewForm(taskId) {
    state.mode = 'form'
    state.recordId = ''
    state.taskId = taskId || ''
    state.consultTime = nowStr().slice(0, 16)
    state.content = ''
    state.dirty = false
  }

  function openFormForPatient(patient) {
    var taskId = state.taskId
    if (!taskId && global.ConsultMock && global.ConsultMock.getPendingTaskForPatient) {
      var t = global.ConsultMock.getPendingTaskForPatient(patient.id)
      if (t) taskId = t.id
    }
    state.mode = 'form'
    state.recordId = ''
    state.taskId = taskId || ''
    state.consultTime = nowStr().slice(0, 16)
    state.content = ''
    state.dirty = false
  }

  function openDetail(recordId) {
    state.mode = 'detail'
    state.recordId = recordId || ''
    state.taskId = ''
    state.consultTime = ''
    state.content = ''
    state.dirty = false
  }

  function isFormEditing() {
    return state.mode === 'form'
  }

  function hasDraftContent() {
    if (!isFormEditing()) return false
    return !!String(state.content || '').trim()
  }

  function isFormIncomplete() {
    if (!isFormEditing()) return false
    return !String(state.content || '').trim()
  }

  function discardForm() {
    resetDraft()
  }

  function openLeaveConfirm(onConfirm) {
    if (global.ScaleFormUI && global.ScaleFormUI.openLeaveConfirm) {
      global.ScaleFormUI.openLeaveConfirm({
        incomplete: isFormIncomplete(),
        modalId: 'consult-confirm-modal',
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

  function panelFooter(btnsHtml) {
    return (
      '<div class="round-panel-footer"><div class="round-panel-footer__actions">' +
      btnsHtml +
      '</div></div>'
    )
  }

  function currentTask() {
    if (!state.taskId || !global.ConsultMock) return null
    return global.ConsultMock.getTaskById(state.taskId)
  }

  function renderApplyCard(task) {
    if (!task) return ''
    return (
      '<div class="consult-apply-card">' +
      '<div class="consult-apply-card__item"><span>会诊类型</span><b>' +
      escapeHtml(task.consultType || '-') +
      '</b></div>' +
      '<div class="consult-apply-card__item"><span>请求科室</span><b>' +
      escapeHtml(task.reqDept || '-') +
      '</b></div>' +
      '<div class="consult-apply-card__item"><span>请求医生</span><b>' +
      escapeHtml(task.reqDoctor || '-') +
      '</b></div>' +
      '<div class="consult-apply-card__item"><span>请求时间</span><b>' +
      escapeHtml(task.reqDate || '-') +
      '</b></div>' +
      '<div class="consult-apply-card__item" style="flex:1 1 100%"><span>会诊目的</span><b>' +
      escapeHtml(task.purpose || '-') +
      '</b></div></div>'
    )
  }

  function renderToolbar() {
    return (
      '<div class="round-toolbar">' +
      '<div class="round-toolbar__ops">' +
      '<button type="button" class="hy-btn hy-btn--primary" data-consult-new>会诊登记</button>' +
      '</div></div>'
    )
  }

  function renderLeftList(patientId) {
    var records = global.ConsultMock.getRecords(patientId)
    var rows =
      records.length === 0
        ? '<div class="round-list-empty">暂无会诊记录</div>'
        : records
            .map(function (r) {
              var active =
                state.mode !== 'form' && state.recordId === r.id ? ' is-active' : ''
              var status = r.draft
                ? '<span class="round-list-status is-draft">草稿</span>'
                : r.synced
                  ? '<span class="round-list-status consult-list-status is-synced">已同步</span>'
                  : r.signed
                    ? '<span class="round-list-status is-done">已签名</span>'
                    : '<span class="round-list-status">已提交</span>'
              return (
                '<button type="button" class="round-list-item' +
                active +
                '" data-consult-view="' +
                escapeAttr(r.id) +
                '">' +
                '<div class="round-list-item__top">' +
                '<div class="round-list-item__time">' +
                escapeHtml(r.consultTime) +
                '</div>' +
                status +
                '</div>' +
                '<div class="round-list-item__meta">' +
                '<span>' +
                escapeHtml(r.operator || '-') +
                '</span>' +
                '<span>' +
                escapeHtml(r.dept || '-') +
                '</span></div>' +
                '<div class="round-list-item__preview">' +
                escapeHtml(String(r.content || '').replace(/\s+/g, ' ').slice(0, 40)) +
                (String(r.content || '').length > 40 ? '…' : '') +
                '</div></button>'
              )
            })
            .join('')

    return '<aside class="round-split__side"><div class="round-list">' + rows + '</div></aside>'
  }

  function renderEmptyRight() {
    return (
      '<div class="round-split__empty">' +
      '<p>暂无选中记录</p>' +
      '<button type="button" class="hy-btn hy-btn--primary" data-consult-new>会诊登记</button>' +
      '</div>'
    )
  }

  function renderForm() {
    var count = String(state.content || '').length
    var task = currentTask()
    return (
      '<div class="round-panel-page">' +
      '<div class="round-panel-hd">' +
      '<div><div class="screen-title">会诊登记</div></div></div>' +
      '<div class="round-panel-body">' +
      renderApplyCard(task) +
      '<div class="round-meta-row">' +
      '<span class="round-meta-row__label"><span class="is-required">*</span>会诊时间</span>' +
      '<div id="consult-time" data-hy-date data-placeholder="会诊时间" data-value="' +
      escapeAttr(state.consultTime.slice(0, 10)) +
      '" style="width:160px"></div>' +
      '<div class="round-meta-row__ops">' +
      '<button type="button" class="hy-btn hy-btn--secondary" data-consult-save-tpl>存为模板</button>' +
      '<button type="button" class="hy-btn hy-btn--primary" data-consult-open-tpl>引入模板</button>' +
      '<button type="button" class="hy-btn hy-btn--primary" data-consult-insert>插入诊疗数据</button>' +
      '</div></div>' +
      '<div class="round-content">' +
      '<textarea class="hy-textarea" data-consult-content rows="14" placeholder="请填写会诊意见" maxlength="20000">' +
      escapeHtml(state.content) +
      '</textarea>' +
      '<span class="round-content__count">' +
      count +
      ' / 20000</span></div></div>' +
      panelFooter(
        '<button type="button" class="hy-btn hy-btn--ghost" data-consult-back>返回</button>' +
          '<button type="button" class="hy-btn hy-btn--secondary" data-consult-draft>暂存草稿</button>' +
          '<button type="button" class="hy-btn hy-btn--primary" data-consult-submit>提交并同步院方</button>',
      ) +
      '</div>'
    )
  }

  function renderDetail(patient) {
    var record = global.ConsultMock.getRecordById(patient.id, state.recordId)
    if (!record) return renderEmptyRight()
    var task = record.taskId ? global.ConsultMock.getTaskById(record.taskId) : null
    var ops =
      '<div class="ops round-panel-hd__ops">' +
      '<button type="button" class="hy-btn hy-btn--ghost hy-btn--sm" data-consult-back>返回</button> ' +
      '<button type="button" class="hy-btn hy-btn--secondary hy-btn--sm" data-consult-print>打印</button>'
    if (!record.signed && !record.draft) {
      ops +=
        ' <button type="button" class="hy-btn hy-btn--primary hy-btn--sm" data-consult-sign="' +
        escapeAttr(record.id) +
        '">签名</button>'
    }
    ops += '</div>'

    return (
      '<div class="round-panel-page">' +
      '<div class="round-panel-hd">' +
      '<div><div class="screen-title">会诊详情</div></div>' +
      ops +
      '</div>' +
      '<div class="round-panel-body">' +
      renderApplyCard(task) +
      '<div class="round-detail-meta">' +
      '<div><span class="round-detail-meta__label">会诊时间</span>' +
      escapeHtml(record.consultTime) +
      '</div>' +
      '<div><span class="round-detail-meta__label">会诊人</span>' +
      escapeHtml(record.operator) +
      '</div>' +
      '<div><span class="round-detail-meta__label">状态</span>' +
      (record.draft
        ? '草稿'
        : record.synced
          ? '已同步院方'
          : record.signed
            ? '已签名'
            : '已提交') +
      '</div></div>' +
      '<pre class="round-detail-text">' +
      escapeHtml(record.content || '-') +
      '</pre></div></div>'
    )
  }

  function renderRight(patient) {
    if (state.mode === 'form') return renderForm()
    if (state.mode === 'detail') return renderDetail(patient)
    return renderEmptyRight()
  }

  function render(patient) {
    return (
      '<div class="round-shell">' +
      renderToolbar() +
      '<div class="round-split">' +
      renderLeftList(patient.id) +
      '<section class="round-split__main">' +
      renderRight(patient) +
      '</section></div></div>'
    )
  }

  function syncContentFromDom(root) {
    var ta = root.querySelector('[data-consult-content]')
    if (ta) state.content = ta.value || ''
    var dateVal =
      global.HyWidgets && global.HyWidgets.getValue ? global.HyWidgets.getValue('consult-time') : ''
    if (dateVal) {
      var timePart = (state.consultTime || nowStr()).slice(11, 16) || '09:00'
      state.consultTime = dateVal + ' ' + timePart
    }
  }

  function submit(patient, asDraft, rerender) {
    var root = document.getElementById('tab-body')
    if (root) syncContentFromDom(root)
    if (!asDraft && !String(state.content || '').trim()) {
      toast('请填写会诊意见', 'warning')
      return
    }
    var rec = global.ConsultMock.addRecord(patient.id, {
      id: global.ConsultMock.nextRecNo(),
      taskId: state.taskId || '',
      consultTime: state.consultTime || nowStr(),
      operator: (global.HySession && global.HySession.userName) || '演示',
      dept: '营养科',
      content: String(state.content || '').trim(),
      signed: false,
      draft: !!asDraft,
      status: asDraft ? '草稿' : '已会诊',
      source: '本系统',
      synced: !asDraft,
    })
    if (!asDraft && state.taskId) {
      global.ConsultMock.markTaskDone(state.taskId, {
        consultTime: rec.consultTime,
        content: rec.content,
      })
      toast('会诊意见已提交并同步院方')
    } else if (!asDraft) {
      toast('会诊意见已提交')
    } else {
      toast('草稿已暂存')
    }
    openDetail(rec.id)
    rerender()
  }

  function openClinicalPicker(patient, rerender) {
    if (!global.ClinicalPickerUI || !global.ClinicalPickerUI.open) {
      toast('诊疗数据组件未加载', 'warning')
      return
    }
    var root = document.getElementById('tab-body')
    if (root) syncContentFromDom(root)
    global.ClinicalPickerUI.open({
      patient: patient,
      modalId: 'consult-clinical-modal',
      excludeTabs: ['consult'],
      existingText: state.content || '',
      onConfirm: function (fresh) {
        var existing = String(state.content || '').trim()
        var joined = fresh.join('\n')
        state.content = existing ? existing + '\n' + joined : joined
        state.dirty = true
        rerender()
      },
    })
  }

  function openTplPicker(rerender) {
    if (!global.TplModalUI) return
    var root = document.getElementById('tab-body')
    if (root) syncContentFromDom(root)
    global.TplModalUI.openImport({
      modalId: 'consult-tpl-modal',
      title: '引入会诊模板',
      getList: function (scope) {
        return global.ConsultMock.getTemplates(scope)
      },
      getById: function (id) {
        return global.ConsultMock.getTemplateById(id)
      },
      matchKeyword: function (t, kw) {
        return (
          String(t.name || '')
            .toLowerCase()
            .indexOf(kw) >= 0 ||
          String(t.category || '')
            .toLowerCase()
            .indexOf(kw) >= 0 ||
          String(t.desc || '')
            .toLowerCase()
            .indexOf(kw) >= 0 ||
          String(t.content || '')
            .toLowerCase()
            .indexOf(kw) >= 0
        )
      },
      renderDetail: function (tpl) {
        if (!tpl) return global.TplModalUI.renderDetailShell({})
        return global.TplModalUI.renderDetailShell({
          name: tpl.name,
          desc: tpl.desc || '-',
          bodyHtml: global.TplModalUI.renderPreviewBlock(
            '会诊意见',
            escapeHtml(tpl.content || '-'),
          ),
        })
      },
      onImport: function (tpl, mode) {
        var replace = mode === 'replace'
        if (replace || !String(state.content || '').trim()) {
          state.content = tpl.content || ''
        } else {
          state.content =
            String(state.content || '').replace(/\s+$/, '') +
            '\n' +
            String(tpl.content || '').replace(/^\s+/, '')
        }
        state.dirty = true
        toast('已引入模板「' + tpl.name + '」')
        rerender()
      },
    })
  }

  function openSaveTpl(rerender) {
    var root = document.getElementById('tab-body')
    if (root) syncContentFromDom(root)
    if (!String(state.content || '').trim()) {
      toast('请先填写会诊意见', 'warning')
      return
    }
    if (!global.TplModalUI) return
    var cats = global.ConsultMock.getCategories()
    global.TplModalUI.openSave({
      modalId: 'consult-save-tpl-modal',
      title: '存为模板',
      categories: cats,
      defaultCategory: cats.indexOf('个人常用') >= 0 ? '个人常用' : cats[0] || '',
      onConfirm: function (form) {
        if (global.ConsultMock.hasTemplateName(form.name, 'personal')) {
          toast('模板名称已存在，请更换名称', 'warning')
          return false
        }
        global.ConsultMock.addTemplate({
          name: form.name,
          category: form.category,
          desc: form.desc,
          content: state.content,
          scope: 'personal',
        })
        toast('已存为个人模板：' + form.name)
        if (rerender) rerender()
      },
    })
  }

  function bind(root, patient, rerender) {
    if (!root || root._consultBound) return
    root._consultBound = true

    if (global.HyWidgets && global.HyWidgets.autoMount) {
      global.HyWidgets.autoMount(root)
    }

    root.addEventListener('click', function (e) {
      if (e.target.closest('[data-consult-new]')) {
        var go = function () {
          openFormForPatient(patient)
          rerender()
        }
        if (isFormEditing() && hasDraftContent()) {
          openLeaveConfirm(go)
        } else {
          go()
        }
        return
      }
      if (e.target.closest('[data-consult-back]')) {
        requestLeaveForm(function () {
          resetDraft()
          rerender()
        })
        return
      }
      var viewBtn = e.target.closest('[data-consult-view]')
      if (viewBtn) {
        var goView = function () {
          openDetail(viewBtn.getAttribute('data-consult-view'))
          rerender()
        }
        if (isFormEditing() && hasDraftContent()) {
          openLeaveConfirm(goView)
        } else {
          if (isFormEditing()) discardForm()
          goView()
        }
        return
      }
      if (e.target.closest('[data-consult-open-tpl]')) {
        openTplPicker(rerender)
        return
      }
      if (e.target.closest('[data-consult-save-tpl]')) {
        openSaveTpl(rerender)
        return
      }
      if (e.target.closest('[data-consult-insert]')) {
        openClinicalPicker(patient, rerender)
        return
      }
      if (e.target.closest('[data-consult-draft]')) {
        submit(patient, true, rerender)
        return
      }
      if (e.target.closest('[data-consult-submit]')) {
        submit(patient, false, rerender)
        return
      }
      if (e.target.closest('[data-consult-print]')) {
        toast('已调用打印会诊记录（原型）', 'info')
        return
      }
      var signBtn = e.target.closest('[data-consult-sign]')
      if (signBtn) {
        global.ConsultMock.updateRecord(patient.id, signBtn.getAttribute('data-consult-sign'), {
          signed: true,
        })
        toast('签名成功')
        rerender()
      }
    })

    root.addEventListener('input', function (e) {
      if (e.target.getAttribute('data-consult-content') != null) {
        state.content = e.target.value || ''
        state.dirty = true
        var counter = root.querySelector('.round-content__count')
        if (counter) counter.textContent = state.content.length + ' / 20000'
      }
    })
  }

  function consumeActionParam() {
    var m = /[?&]action=([^&]*)/.exec(location.search)
    var action = m ? decodeURIComponent(m[1]) : ''
    var cm = /[?&]consultId=([^&]*)/.exec(location.search)
    var consultId = cm ? decodeURIComponent(cm[1]) : ''
    if (action === 'new') {
      startNewForm(consultId)
      if (history.replaceState) {
        var url = location.href
          .replace(/([?&])action=[^&]*&?/, '$1')
          .replace(/([?&])consultId=[^&]*&?/, '$1')
          .replace(/[?&]$/, '')
        history.replaceState(null, '', url)
      }
    }
  }

  global.PatientConsultUI = {
    render: render,
    bind: bind,
    resetToList: resetDraft,
    isFormEditing: isFormEditing,
    requestLeaveForm: requestLeaveForm,
    getMode: function () {
      return state.mode
    },
    startNewForm: startNewForm,
    consumeActionParam: consumeActionParam,
  }
})(window)
