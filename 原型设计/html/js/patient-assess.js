/**
 * 患者详情 · 营养评估模块 UI（列表 / 选表弹框 / 填写 / 详情）
 */
;(function (global) {
  var state = {
    mode: 'list',
    templateId: '',
    recordId: '',
    answers: {},
  }

  function toast(msg, type) {
    if (global.HyWidgets && global.HyWidgets.toast) {
      global.HyWidgets.toast(msg, type || 'success')
    }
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

  function statusHtml(r) {
    if (r.status === '待审核') return '<span class="scr-status is-pending">待审核</span>'
    return '<span class="scr-status is-done">完成</span>'
  }

  function resetForm(templateId) {
    state.mode = templateId ? 'form' : 'list'
    state.templateId = templateId || ''
    state.recordId = ''
    state.answers = {}
  }

  function openTplModal(patient, rerender) {
    global.ScaleFormUI.openTplPicker({
      modalId: 'asr-tpl-modal',
      title: '选择评估量表',
      pickAttr: 'data-asr-pick',
      closeAttr: 'data-asr-modal-close',
      emptyText: '未找到匹配的评估量表',
      getTemplates: function () {
        return global.AssessmentMock.getTemplates()
      },
      onPick: function (id) {
        resetForm(id)
        rerender()
      },
    })
  }

  function renderList(patientId) {
    var records = global.AssessmentMock.getRecords(patientId)
    var rows =
      records.length === 0
        ? '<tr><td colspan="10" class="screen-empty">暂无评估记录，可点击「新增营养评估」</td></tr>'
        : records
            .map(function (r) {
              return (
                '<tr>' +
                '<td class="ellipsis" title="' +
                r.templateName +
                '">' +
                r.templateName +
                '</td>' +
                '<td>' +
                (r.score === '' || r.score == null ? '-' : '<b>' + r.score + '</b>') +
                '</td>' +
                '<td class="scr-result-cell' +
                (r.risk === 'high' ? ' is-risk' : '') +
                '" title="' +
                r.result +
                '">' +
                r.result +
                '</td>' +
                '<td>' +
                r.surveyTime +
                '</td>' +
                '<td>' +
                (r.dept || '-') +
                '</td>' +
                '<td>' +
                r.operator +
                '</td>' +
                '<td>' +
                (r.source || '本系统') +
                '</td>' +
                '<td>' +
                statusHtml(r) +
                '</td>' +
                '<td>' +
                (r.signed
                  ? '<span class="scr-sign is-on">已签名</span>'
                  : '<span class="scr-sign">未签名</span>') +
                '</td>' +
                '<td><div class="action-cell">' +
                (!r.signed
                  ? '<button type="button" class="hy-btn hy-btn--link hy-btn--sm" data-asr-sign="' +
                    r.id +
                    '">签名</button>'
                  : '') +
                '<button type="button" class="hy-btn hy-btn--link hy-btn--sm" data-asr-view="' +
                r.id +
                '">详情</button>' +
                '<button type="button" class="hy-btn hy-btn--link hy-btn--sm" data-asr-print="' +
                r.id +
                '">打印</button>' +
                (window.HyWidgets && window.HyWidgets.linkBtn
                  ? window.HyWidgets.linkBtn('data-asr-void', r.id, '作废')
                  : '<button type="button" class="hy-btn hy-btn--link hy-btn--danger hy-btn--sm" data-asr-void="' +
                    r.id +
                    '">作废</button>') +
                '</div></td></tr>'
              )
            })
            .join('')

    return (
      '<div class="screen-toolbar"><div class="ops">' +
      '<button type="button" class="hy-btn hy-btn--primary" data-asr-new>新增营养评估</button>' +
      '</div></div>' +
      '<div class="hy-table-wrap"><table class="hy-table hy-table--sticky-ends screen-table"><thead><tr>' +
      '<th style="width:160px">评估表</th>' +
      '<th style="width:72px">评估分数</th>' +
      '<th style="width:160px">评估结果</th>' +
      '<th style="width:150px">评估时间</th>' +
      '<th style="width:100px">评估科室</th>' +
      '<th style="width:80px">评估人</th>' +
      '<th style="width:80px">数据来源</th>' +
      '<th style="width:72px">状态</th>' +
      '<th style="width:80px">签名状态</th>' +
      '<th style="width:180px">操作</th>' +
      '</tr></thead><tbody>' +
      rows +
      '</tbody></table></div>'
    )
  }

  var ASR_FORM_ACTIONS = {
    back: 'data-asr-back',
    submit: 'data-asr-submit',
    signSubmit: 'data-asr-sign-submit',
  }

  function renderForm(patient) {
    var template = global.AssessmentMock.getTemplateById(state.templateId)
    if (!template) {
      resetForm('')
      return renderList(patient.id)
    }
    var scored = global.AssessmentMock.scoreAnswers(template, state.answers)
    return global.ScaleFormUI.renderFormPage({
      template: template,
      answers: state.answers,
      scored: scored,
      answerAttr: 'data-asr-answer',
      actionAttrs: ASR_FORM_ACTIONS,
    })
  }

  function renderDetail(patient) {
    var record = global.AssessmentMock.getRecordById(patient.id, state.recordId)
    var template = record ? global.AssessmentMock.getTemplateById(record.templateId) : null
    if (!record || !template) {
      state.mode = 'list'
      return renderList(patient.id)
    }
    var scored = global.AssessmentMock.scoreAnswers(template, record.answers || {})
    var rows = scored.detail
      .map(function (d) {
        return (
          '<tr><td>' +
          d.label +
          '</td><td>' +
          d.optionLabel +
          '</td><td>' +
          d.score +
          '</td></tr>'
        )
      })
      .join('')
    return (
      '<div class="screen-toolbar"><div><div class="screen-title">评估详情 · ' +
      record.templateName +
      '</div><div class="screen-hint">' +
      record.surveyTime +
      ' · ' +
      record.operator +
      ' · ' +
      (record.signed ? '已签名' : '未签名') +
      '</div></div><div class="ops">' +
      '<button type="button" class="hy-btn hy-btn--ghost" data-asr-back>返回</button> ' +
      '<button type="button" class="hy-btn hy-btn--secondary" data-asr-print="' +
      record.id +
      '">打印</button></div></div>' +
      '<div class="screen-detail-result risk-' +
      record.risk +
      '"><div><span class="label">总分</span><b>' +
      record.score +
      '</b> 分</div><div class="advice">' +
      record.result +
      '</div></div>' +
      '<div class="hy-table-wrap" style="margin-top:12px"><table class="hy-table"><thead><tr><th>条目</th><th>选择</th><th style="width:80px">得分</th></tr></thead><tbody>' +
      rows +
      '</tbody></table></div>'
    )
  }

  function isFormEditing() {
    return state.mode === 'form' && !!state.templateId
  }

  function isFormIncomplete() {
    if (!isFormEditing()) return false
    var template = global.AssessmentMock.getTemplateById(state.templateId)
    if (!template) return false
    return global.AssessmentMock.validateAnswers(template, state.answers).length > 0
  }

  function openLeaveConfirm(onConfirm) {
    global.ScaleFormUI.openLeaveConfirm({
      incomplete: isFormIncomplete(),
      modalId: 'asr-confirm-modal',
      onConfirm: onConfirm,
    })
  }

  function discardForm() {
    state.mode = 'list'
    state.recordId = ''
    state.templateId = ''
    state.answers = {}
  }

  function leaveForm(rerender) {
    discardForm()
    rerender()
  }

  function requestLeaveForm(onConfirm) {
    if (!isFormEditing()) {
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
    state.mode = 'list'
    state.recordId = ''
    rerender()
  }

  function submit(patient, withSign, rerender) {
    var template = global.AssessmentMock.getTemplateById(state.templateId)
    if (!template) return
    var missing = global.AssessmentMock.validateAnswers(template, state.answers)
    if (missing.length) {
      toast('请完成必填项', 'warning')
      return
    }
    var scored = global.AssessmentMock.scoreAnswers(template, state.answers)
    var scoreText =
      scored.scoreUnit && scored.scoreUnit !== '分'
        ? String(scored.score) + scored.scoreUnit
        : scored.score
    global.AssessmentMock.addRecord(patient.id, {
      id: global.AssessmentMock.nextNo(),
      templateId: template.id,
      templateName: template.name,
      surveyTime: nowStr(),
      operator:
        (global.HySession && global.HySession.userName) || '演示',
      dept: patient.dept,
      score: scoreText,
      result: scored.result,
      risk: scored.risk,
      source: '本系统',
      status: '完成',
      signed: !!withSign,
      answers: global.AssessmentMock.clone(state.answers),
    })
    patient.assess = template.name + ' · ' + scoreText + ' · ' + scored.result
    toast(withSign ? '已签名并提交' : '评估已提交')
    leaveForm(rerender)
  }

  function render(patient) {
    if (state.mode === 'form') return renderForm(patient)
    if (state.mode === 'detail') return renderDetail(patient)
    return renderList(patient.id)
  }

  function updateFormLive(bodyEl) {
    if (state.mode !== 'form') return
    var template = global.AssessmentMock.getTemplateById(state.templateId)
    if (!template) return
    var root = bodyEl || document.getElementById('tab-body')
    if (!root) return
    var layout = root.querySelector('.screen-form-layout')
    var main = root.querySelector('.screen-form-main')
    if (!layout || !main) return

    var scored = global.AssessmentMock.scoreAnswers(template, state.answers)
    global.ScaleFormUI.syncOptions(main, state.answers, 'data-asr-answer')
    global.ScaleFormUI.replaceScorePanel(
      layout,
      template,
      scored,
      state.answers,
      ASR_FORM_ACTIONS,
    )
  }

  function applyAnswer(itemId, value, bodyEl) {
    if (!itemId) return
    state.answers[itemId] = value
    updateFormLive(bodyEl)
  }

  function bind(bodyEl, patient, rerender) {
    if (!bodyEl || bodyEl._asrBound) return
    bodyEl._asrBound = true

    bodyEl.addEventListener('click', function (e) {
      var picked = global.ScaleFormUI.pickOptionFromEvent(e, bodyEl, 'data-asr-answer')
      if (picked) {
        if (picked.type === 'checkbox') return
        picked.input.checked = true
        applyAnswer(picked.itemId, picked.value, bodyEl)
        return
      }
      if (e.target.closest('[data-asr-new]')) {
        openTplModal(patient, rerender)
        return
      }
      if (e.target.closest('[data-asr-back]')) {
        handleBack(rerender)
        return
      }
      var view = e.target.closest('[data-asr-view]')
      if (view) {
        state.mode = 'detail'
        state.recordId = view.getAttribute('data-asr-view')
        rerender()
        return
      }
      var sign = e.target.closest('[data-asr-sign]')
      if (sign) {
        var rec = global.AssessmentMock.getRecordById(
          patient.id,
          sign.getAttribute('data-asr-sign'),
        )
        if (rec) {
          rec.signed = true
          toast('签名成功')
          rerender()
        }
        return
      }
      if (e.target.closest('[data-asr-void]')) {
        global.HyWidgets.confirmDanger('作废', '该评估记录', function () {
          toast('已作废该评估记录（原型）', 'warning')
        })
        return
      }
      if (e.target.closest('[data-asr-print]')) {
        toast('已调用打印预览（原型）', 'info')
        return
      }
      if (e.target.closest('[data-asr-submit]')) {
        submit(patient, false, rerender)
        return
      }
      if (e.target.closest('[data-asr-sign-submit]')) {
        submit(patient, true, rerender)
        return
      }
    })

    bodyEl.addEventListener('change', function (e) {
      var ans = e.target.getAttribute('data-asr-answer')
      if (!ans) return
      if (e.target.type === 'checkbox') {
        state.answers[ans] = global.ScaleFormUI.collectCheckboxValues(
          bodyEl,
          ans,
          'data-asr-answer',
        )
        updateFormLive(bodyEl)
        return
      }
      applyAnswer(ans, e.target.value, bodyEl)
    })
  }

  function resetToList() {
    if (state.mode !== 'form' && state.mode !== 'detail') state.mode = 'list'
  }

  global.PatientAssessUI = {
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
