/**
 * 患者详情 · 会诊
 * 左侧：院方会诊申请单列表（请求时间 / 目的 / 请求科室 / 状态）
 * 右侧：会诊申请单全文 + 会诊意见（待会诊/草稿可填，已提交只读）
 */
;(function (global) {
  var state = {
    mode: 'empty', // empty | form | detail
    taskId: '',
    recordId: '',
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
    state.taskId = ''
    state.recordId = ''
    state.consultTime = ''
    state.content = ''
    state.dirty = false
  }

  function currentTask() {
    if (!state.taskId || !global.ConsultMock) return null
    return global.ConsultMock.getTaskById(state.taskId)
  }

  function applyStatusOf(task, patientId) {
    return global.ConsultMock.getApplyStatus(task, patientId)
  }

  function statusHtml(status, plain) {
    var cls = 'diag-list-status'
    var label = global.ConsultMock.applyStatusLabel(status)
    if (status === 'pending') cls += ' is-pending'
    else if (status === 'draft') cls += ' is-pending'
    else if (status === 'submitted') cls += ' is-done'
    else if (status === 'void') cls += ' is-void'
    if (plain) cls += ' is-plain'
    return '<span class="' + cls + '">' + escapeHtml(label) + '</span>'
  }

  function isEditableStatus(status) {
    return status === 'pending' || status === 'draft'
  }

  function openTask(patient, taskId, preferEdit) {
    var task = global.ConsultMock.getTaskById(taskId)
    if (!task) {
      toast('未找到会诊申请单', 'warning')
      return
    }
    var status = applyStatusOf(task, patient.id)
    var rec = global.ConsultMock.getRecordByTaskId(patient.id, taskId)
    state.taskId = taskId
    state.recordId = rec ? rec.id : ''
    state.consultTime = rec
      ? String(rec.consultTime || nowStr()).slice(0, 16)
      : nowStr().slice(0, 16)
    state.content = rec ? rec.content || '' : ''
    state.dirty = false
    if (preferEdit && isEditableStatus(status)) {
      state.mode = 'form'
    } else if (status === 'submitted') {
      state.mode = 'detail'
    } else {
      state.mode = 'form'
    }
  }

  function startNewForm(taskId) {
    state.mode = 'form'
    state.taskId = taskId || ''
    state.recordId = ''
    state.consultTime = nowStr().slice(0, 16)
    state.content = ''
    state.dirty = false
  }

  function startEditForm(patient, recordId) {
    var rec = global.ConsultMock.getRecordById(patient.id, recordId)
    if (!rec || !rec.draft) {
      toast('仅草稿可编辑', 'warning')
      return false
    }
    openTask(patient, rec.taskId, true)
    state.recordId = rec.id
    state.consultTime = (rec.consultTime || nowStr()).slice(0, 16)
    state.content = rec.content || ''
    state.mode = 'form'
    return true
  }

  function isFormEditing() {
    return state.mode === 'form'
  }

  function stripHtml(html) {
    return String(html || '')
      .replace(/<[^>]+>/g, ' ')
      .replace(/&nbsp;/gi, ' ')
      .replace(/\s+/g, ' ')
      .trim()
  }

  function hasRichContent(html) {
    return !!stripHtml(html)
  }

  /** 纯文本转编辑器 HTML；已是 HTML 则原样 */
  function toEditorHtml(content) {
    var s = String(content || '')
    if (!s.trim()) return ''
    if (/<[a-z][\s\S]*>/i.test(s)) return s
    return '<p>' + escapeHtml(s).replace(/\n/g, '<br>') + '</p>'
  }

  function plainLinesToHtml(text) {
    return String(text || '')
      .split(/\n+/)
      .map(function (line) {
        return String(line || '').trim()
      })
      .filter(Boolean)
      .map(function (line) {
        return '<p>' + escapeHtml(line) + '</p>'
      })
      .join('')
  }

  function hasDraftContent() {
    if (!isFormEditing()) return false
    return hasRichContent(state.content) || state.dirty
  }

  function isFormIncomplete() {
    if (!isFormEditing()) return false
    return !hasRichContent(state.content)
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
      '<div class="diag-panel-footer"><div class="diag-panel-footer__actions">' +
      btnsHtml +
      '</div></div>'
    )
  }

  function readonlyField(label, value) {
    return (
      '<label class="hy-field">' +
      '<span class="hy-field__label">' +
      escapeHtml(label) +
      '</span>' +
      '<span class="hy-input hy-input--block is-readonly"><input value="' +
      escapeAttr(value == null || value === '' ? '-' : value) +
      '" readonly /></span></label>'
    )
  }

  function renderApplySheet(patient, task) {
    /* 住院号/姓名/科室/病区/床号已在患者详情头展示，此处不重复 */
    return (
      '<div class="hy-field-grid">' +
      readonlyField('会诊类型', task.consultType || '-') +
      readonlyField('请求会诊时间', task.reqDate || '-') +
      readonlyField('请求会诊科室', task.reqDept || '-') +
      readonlyField('请求会诊人', task.reqDoctor || '-') +
      readonlyField('被邀会诊科室', task.invitedDept || '-') +
      '</div>' +
      '<div class="diag-detail-block">' +
      '<h4>会诊目的</h4>' +
      '<p class="diag-detail-text">' +
      escapeHtml(task.purpose || '-') +
      '</p></div>' +
      '<div class="diag-detail-block">' +
      '<h4>病情摘要</h4>' +
      '<p class="diag-detail-text">' +
      escapeHtml(task.caseSummary || '-') +
      '</p></div>'
    )
  }

  function renderLeftList(patient) {
    var list = global.ConsultMock.getTasksByPatient(patient.id)
    var rows =
      list.length === 0
        ? '<div class="diag-list-empty">暂无会诊申请单<br/>可点击「同步数据」拉取院方会诊</div>'
        : list
            .map(function (t) {
              var status = applyStatusOf(t, patient.id)
              var active = state.taskId === t.id ? ' is-active' : ''
              return (
                '<button type="button" class="diag-list-item' +
                active +
                '" data-consult-open="' +
                escapeAttr(t.id) +
                '">' +
                '<div class="diag-list-item__top">' +
                '<div class="diag-list-item__name">' +
                escapeHtml(t.reqDate || '-') +
                '</div>' +
                statusHtml(status, true) +
                '</div>' +
                '<div class="diag-list-item__meta">' +
                '<span class="diag-list-item__operator consult-list-purpose" title="' +
                escapeAttr(t.purpose || '') +
                '">' +
                escapeHtml(t.purpose || '-') +
                '</span></div>' +
                '<div class="diag-list-item__meta">' +
                '<span class="diag-list-item__operator">' +
                escapeHtml(t.reqDept || '-') +
                '</span></div></button>'
              )
            })
            .join('')

    return (
      '<aside class="diag-split__list">' +
      '<div class="diag-split__list-hd">' +
      '<div class="diag-split__list-title">会诊申请单</div>' +
      '<button type="button" class="hy-btn hy-btn--ghost" data-consult-sync>同步数据</button>' +
      '</div>' +
      '<div class="diag-list-body">' +
      rows +
      '</div></aside>'
    )
  }

  function renderEmptyRight() {
    return (
      '<div class="diag-split__empty">' +
      '<p>暂无选中会诊申请单</p>' +
      '<p style="font-size:12px;color:var(--hy-color-text-placeholder)">从左侧选择院方同步的会诊申请，或点击「同步数据」</p>' +
      '</div>'
    )
  }

  function renderOpinionForm() {
    return (
      '<div class="diag-detail-block">' +
      '<div class="diag-field">' +
      '<div class="diag-field__label"><span><span class="is-required">*</span>会诊时间</span></div>' +
      '<div id="consult-time" data-hy-date data-placeholder="会诊时间" data-value="' +
      escapeAttr(String(state.consultTime || '').slice(0, 10)) +
      '" style="width:160px"></div></div>' +
      '<div class="diag-field" style="margin-bottom:0">' +
      '<div class="diag-field__label">' +
      '<span><span class="is-required">*</span>会诊意见</span>' +
      '<div class="diag-field__ops">' +
      '<button type="button" class="hy-btn hy-btn--secondary hy-btn--sm" data-consult-save-tpl>存为模板</button>' +
      '<button type="button" class="hy-btn hy-btn--primary hy-btn--sm" data-consult-open-tpl>引入模板</button>' +
      '<button type="button" class="hy-btn hy-btn--primary hy-btn--sm" data-consult-insert>插入诊疗数据</button>' +
      '</div></div>' +
      '<div class="edu-rte consult-rte">' +
      '<div class="edu-rte__toolbar">' +
      '<button type="button" data-consult-cmd="bold" title="加粗">B</button>' +
      '<button type="button" data-consult-cmd="italic" title="斜体"><i>I</i></button>' +
      '<button type="button" data-consult-cmd="insertUnorderedList" title="无序列表">•</button>' +
      '<button type="button" data-consult-cmd="insertOrderedList" title="有序列表">1.</button>' +
      '<button type="button" data-consult-insert-img title="插入图片">图</button>' +
      '</div>' +
      '<div class="edu-rte__body consult-rte__body" data-consult-content contenteditable="true" data-placeholder="请填写会诊意见">' +
      toEditorHtml(state.content) +
      '</div></div></div></div>'
    )
  }

  function renderOpinionReadonly(record) {
    var raw = record && String(record.content || '').trim() ? record.content : ''
    var body = !raw
      ? '<p class="diag-detail-text">（暂无内容）</p>'
      : /<[a-z][\s\S]*>/i.test(raw)
        ? '<div class="diag-detail-text edu-content-view">' + raw + '</div>'
        : '<p class="diag-detail-text">' + escapeHtml(raw) + '</p>'
    return (
      '<div class="diag-detail-block">' +
      '<h4>会诊意见</h4>' +
      body +
      '</div>'
    )
  }

  function renderForm(patient) {
    var task = currentTask()
    if (!task) return renderEmptyRight()
    var status = applyStatusOf(task, patient.id)
    return (
      '<div class="diag-panel-page">' +
      '<div class="diag-panel-hd">' +
      '<div><div class="screen-title">会诊登记</div>' +
      '<div class="screen-hint">' +
      escapeHtml(task.reqDate || '-') +
      ' · ' +
      escapeHtml(task.reqDept || '-') +
      ' · ' +
      escapeHtml(global.ConsultMock.applyStatusLabel(status)) +
      '</div></div>' +
      '<div class="ops diag-panel-hd__ops">' +
      '<button type="button" class="hy-btn hy-btn--ghost hy-btn--sm" data-consult-back>返回</button>' +
      '</div></div>' +
      '<div class="diag-panel-body">' +
      renderApplySheet(patient, task) +
      renderOpinionForm() +
      '</div>' +
      panelFooter(
        '<button type="button" class="hy-btn hy-btn--ghost" data-consult-back>返回</button>' +
          '<button type="button" class="hy-btn hy-btn--secondary" data-consult-draft>暂存草稿</button>' +
          '<button type="button" class="hy-btn hy-btn--primary" data-consult-submit>提交并同步院方</button>',
      ) +
      '</div>'
    )
  }

  function renderDetail(patient) {
    var task = currentTask()
    if (!task) return renderEmptyRight()
    var status = applyStatusOf(task, patient.id)
    var rec = global.ConsultMock.getRecordByTaskId(patient.id, task.id)
    var ops =
      '<div class="ops diag-panel-hd__ops">' +
      '<button type="button" class="hy-btn hy-btn--ghost hy-btn--sm" data-consult-back>返回</button>' +
      '<button type="button" class="hy-btn hy-btn--secondary hy-btn--sm" data-consult-print>打印</button>'
    if (status === 'draft' && rec) {
      ops +=
        '<button type="button" class="hy-btn hy-btn--secondary hy-btn--sm" data-consult-edit="' +
        escapeAttr(rec.id) +
        '">编辑</button>' +
        '<button type="button" class="hy-btn hy-btn--ghost hy-btn--danger hy-btn--sm" data-consult-delete="' +
        escapeAttr(rec.id) +
        '">删除</button>'
    }
    ops += '</div>'

    return (
      '<div class="diag-panel-page">' +
      '<div class="diag-panel-hd">' +
      '<div><div class="screen-title">会诊申请单</div>' +
      '<div class="screen-hint">' +
      escapeHtml(task.reqDate || '-') +
      ' · ' +
      escapeHtml(task.reqDept || '-') +
      ' · ' +
      escapeHtml(global.ConsultMock.applyStatusLabel(status)) +
      '</div></div>' +
      ops +
      '</div>' +
      '<div class="diag-panel-body">' +
      renderApplySheet(patient, task) +
      renderOpinionReadonly(rec) +
      '</div></div>'
    )
  }

  function renderRight(patient) {
    if (state.mode === 'form') return renderForm(patient)
    if (state.mode === 'detail') return renderDetail(patient)
    return renderEmptyRight()
  }

  function render(patient) {
    return (
      '<div class="diag-split">' +
      renderLeftList(patient) +
      '<section class="diag-split__main">' +
      renderRight(patient) +
      '</section></div>'
    )
  }

  function syncContentFromDom(root) {
    var ed = root && root.querySelector('[data-consult-content]')
    if (ed) state.content = ed.innerHTML || ''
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
    if (!state.taskId) {
      toast('请先选择会诊申请单', 'warning')
      return
    }
    if (!asDraft && !hasRichContent(state.content)) {
      toast('请填写会诊意见', 'warning')
      return
    }
    var payload = {
      taskId: state.taskId,
      consultTime: state.consultTime || nowStr(),
      operator: (global.HySession && global.HySession.userName) || '演示',
      dept: '营养科',
      content: String(state.content || '').trim(),
      signed: false,
      draft: !!asDraft,
      status: asDraft ? '草稿' : '已会诊',
      source: '本系统',
      synced: !asDraft,
    }
    var existing = global.ConsultMock.getRecordByTaskId(patient.id, state.taskId)
    var rec
    if (state.recordId || existing) {
      var rid = state.recordId || (existing && existing.id)
      rec = global.ConsultMock.updateRecord(patient.id, rid, payload)
      if (!rec) {
        toast('记录不存在或已删除', 'warning')
        return
      }
      state.recordId = rec.id
    } else {
      payload.id = global.ConsultMock.nextRecNo()
      rec = global.ConsultMock.addRecord(patient.id, payload)
      state.recordId = rec.id
    }
    if (!asDraft) {
      global.ConsultMock.markTaskDone(state.taskId, {
        consultTime: rec.consultTime,
        content: rec.content,
      })
      toast('会诊意见已提交并同步院方')
      state.mode = 'detail'
      state.dirty = false
    } else {
      toast(state.recordId ? '草稿已暂存' : '草稿已暂存')
      state.dirty = false
      state.mode = 'detail'
    }
    rerender()
  }

  function deleteDraft(patient, recordId, rerender) {
    var rec = global.ConsultMock.getRecordById(patient.id, recordId)
    if (!rec || !rec.draft) {
      toast('仅草稿可删除', 'warning')
      return
    }
    var taskId = rec.taskId || state.taskId
    var doDelete = function () {
      global.ConsultMock.deleteRecord(patient.id, recordId)
      toast('草稿已删除', 'warning')
      if (taskId) openTask(patient, taskId, true)
      else resetDraft()
      rerender()
    }
    if (global.HyWidgets && global.HyWidgets.confirmDanger) {
      global.HyWidgets.confirmDanger({
        action: '删除',
        title: '删除会诊草稿',
        message: '确定删除该会诊草稿吗？删除后不可恢复。',
        okText: '确认删除',
        onConfirm: doDelete,
      })
      return
    }
    if (confirm('确定删除该会诊草稿吗？')) doDelete()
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
      existingText: stripHtml(state.content || ''),
      onConfirm: function (fresh) {
        var chunk = plainLinesToHtml((fresh || []).join('\n'))
        if (!chunk) return
        var existing = String(state.content || '').trim()
        state.content = existing ? existing + chunk : chunk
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
        var html = toEditorHtml(tpl.content || '')
        var replace = mode === 'replace'
        if (replace || !hasRichContent(state.content)) {
          state.content = html
        } else {
          state.content = String(state.content || '').replace(/\s+$/, '') + html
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
    if (!hasRichContent(state.content)) {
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
      if (e.target.closest('[data-consult-sync]')) {
        global.ConsultMock.syncFromHis()
        toast('已同步院方会诊申请单')
        rerender()
        return
      }
      var openBtn = e.target.closest('[data-consult-open]')
      if (openBtn) {
        var tid = openBtn.getAttribute('data-consult-open')
        var goOpen = function () {
          openTask(patient, tid)
          rerender()
        }
        if (isFormEditing() && hasDraftContent() && tid !== state.taskId) {
          openLeaveConfirm(goOpen)
        } else {
          if (isFormEditing() && tid !== state.taskId && !hasDraftContent()) discardForm()
          goOpen()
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
        toast('已调用打印会诊申请单（原型）', 'info')
        return
      }
      var editBtn = e.target.closest('[data-consult-edit]')
      if (editBtn) {
        if (startEditForm(patient, editBtn.getAttribute('data-consult-edit'))) {
          rerender()
        }
        return
      }
      var delBtn = e.target.closest('[data-consult-delete]')
      if (delBtn) {
        deleteDraft(patient, delBtn.getAttribute('data-consult-delete'), rerender)
        return
      }

      var cmd = e.target.closest('[data-consult-cmd]')
      if (cmd) {
        document.execCommand(cmd.getAttribute('data-consult-cmd'), false, null)
        var editor = root.querySelector('[data-consult-content]')
        if (editor) {
          editor.focus()
          state.content = editor.innerHTML
          state.dirty = true
        }
        return
      }
      if (e.target.closest('[data-consult-insert-img]')) {
        var editor2 = root.querySelector('[data-consult-content]')
        if (editor2) {
          editor2.focus()
          document.execCommand(
            'insertHTML',
            false,
            '<p>【图片】示例配图占位（原型）</p>',
          )
          state.content = editor2.innerHTML
          state.dirty = true
        }
      }
    })

    root.addEventListener('input', function (e) {
      if (e.target.closest && e.target.closest('[data-consult-content]')) {
        var ed = root.querySelector('[data-consult-content]')
        if (ed) {
          state.content = ed.innerHTML
          state.dirty = true
        }
      }
    })
  }

  function consumeActionParam() {
    var m = /[?&]action=([^&]*)/.exec(location.search)
    var action = m ? decodeURIComponent(m[1]) : ''
    var cm = /[?&]consultId=([^&]*)/.exec(location.search)
    var consultId = cm ? decodeURIComponent(cm[1]) : ''
    if (action === 'new' && consultId) {
      startNewForm(consultId)
      /* patient 在首次 render/bind 时再补齐；此处先挂上 task */
      state.mode = 'form'
      state.taskId = consultId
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
    openTask: openTask,
    consumeActionParam: consumeActionParam,
  }
})(window)
