;(function () {
  var tabs = [
    { key: 'timeline', label: '病历总览' },
    { key: 'history', label: '病史' },
    { key: 'screen', label: '营养筛查' },
    { key: 'assess', label: '营养评估' },
    { key: 'diagnosis', label: '营养诊断' },
    { key: 'treat', label: '营养治疗' },
    { key: 'round', label: '查房' },
    { key: 'consult', label: '会诊' },
    { key: 'monitor', label: '营养监测' },
    { key: 'edu', label: '营养宣教' },
    { key: 'lab', label: '检验检查' },
  ]

  var screenState = {
    mode: 'list',
    templateId: '',
    recordId: '',
    answers: {},
  }
  var currentPatient = null
  var currentTab = 'screen'

  function param(name) {
    var m = new RegExp('[?&]' + name + '=([^&]*)').exec(location.search)
    return m ? decodeURIComponent(m[1]) : ''
  }

  function riskTag(risk) {
    if (risk === 'high') return '<span class="hy-tag hy-tag--risk-high">高风险</span>'
    if (risk === 'mid') return '<span class="hy-tag hy-tag--risk-mid">中风险</span>'
    return '<span class="hy-tag hy-tag--risk-low">低风险</span>'
  }

  function toast(msg, type) {
    if (window.HyWidgets && window.HyWidgets.toast) {
      window.HyWidgets.toast(msg, type || 'success')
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

  function resetScreenForm(templateId, patient) {
    screenState.mode = templateId ? 'form' : 'list'
    screenState.templateId = templateId || ''
    screenState.recordId = ''
    screenState.answers = {}
    if (templateId === 'nrs2002') {
      screenState.answers = {
        nutritionScore: '',
        diseaseScore: '',
        ageScore: patient && patient.age >= 70 ? '1' : '0',
      }
    }
    if (templateId === 'nrs2002-inpatient') {
      screenState.answers = {
        diseaseScore: '',
        anthroScore: '',
        weightLossScore: '',
        intakeReduceScore: '',
        ageScore: patient && patient.age >= 70 ? '1' : '0',
      }
    }
  }

  function openTplModal() {
    window.ScaleFormUI.openTplPicker({
      modalId: 'scr-tpl-modal',
      title: '选择筛查量表',
      pickAttr: 'data-scr-pick',
      closeAttr: 'data-scr-modal-close',
      emptyText: '未找到匹配的筛查量表',
      getTemplates: function () {
        return window.ScreeningMock.getTemplates()
      },
      onPick: function (id) {
        resetScreenForm(id, currentPatient)
        render('screen')
      },
    })
  }

  function renderPlaceholder(label) {
    return (
      '<div class="detail-placeholder"><p>「' +
      label +
      '」待补充</p>' +
      '<button type="button" class="hy-btn hy-btn--secondary" data-tab="screen">营养筛查</button> ' +
      '<button type="button" class="hy-btn hy-btn--ghost" data-tab="assess">营养评估</button></div>'
    )
  }

  function statusHtml(r) {
    if (r.status === '待审核') return '<span class="scr-status is-pending">待审核</span>'
    return '<span class="scr-status is-done">完成</span>'
  }

  function renderScreenList(patientId) {
    var records = window.ScreeningMock.getRecords(patientId)
    var rows =
      records.length === 0
        ? '<tr><td colspan="10" class="screen-empty">暂无筛查记录，可点击「新增营养筛查」</td></tr>'
        : records
            .map(function (r) {
              return (
                '<tr>' +
                '<td class="ellipsis" title="' +
                r.templateName +
                '">' +
                r.templateName +
                '</td>' +
                '<td><b>' +
                r.score +
                '</b></td>' +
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
                  ? '<button type="button" class="hy-btn hy-btn--link hy-btn--sm" data-scr-sign="' +
                    r.id +
                    '">签名</button>'
                  : '') +
                '<button type="button" class="hy-btn hy-btn--link hy-btn--sm" data-scr-view="' +
                r.id +
                '">详情</button>' +
                '<button type="button" class="hy-btn hy-btn--link hy-btn--sm" data-scr-print="' +
                r.id +
                '">打印</button>' +
                (window.HyWidgets && window.HyWidgets.linkBtn
                  ? window.HyWidgets.linkBtn('data-scr-void', r.id, '作废')
                  : '<button type="button" class="hy-btn hy-btn--link hy-btn--danger hy-btn--sm" data-scr-void="' +
                    r.id +
                    '">作废</button>') +
                '</div></td></tr>'
              )
            })
            .join('')

    return (
      '<div class="screen-toolbar">' +
      '<div class="ops">' +
      '<button type="button" class="hy-btn hy-btn--primary" data-scr-new>新增营养筛查</button> ' +
      '<button type="button" class="hy-btn hy-btn--ghost" data-scr-sync-all>同步数据</button>' +
      '</div></div>' +
      '<div class="hy-table-wrap"><table class="hy-table hy-table--sticky-ends screen-table"><thead><tr>' +
      '<th style="width:150px">筛查表</th>' +
      '<th style="width:72px">筛查分数</th>' +
      '<th style="width:240px">筛查结果</th>' +
      '<th style="width:150px">筛查时间</th>' +
      '<th style="width:90px">筛查科室</th>' +
      '<th style="width:80px">筛查人</th>' +
      '<th style="width:80px">数据来源</th>' +
      '<th style="width:72px">状态</th>' +
      '<th style="width:80px">签名状态</th>' +
      '<th style="width:180px">操作</th>' +
      '</tr></thead><tbody>' +
      rows +
      '</tbody></table></div>'
    )
  }

  var SCR_FORM_ACTIONS = {
    back: 'data-scr-back',
    submit: 'data-scr-submit',
    signSubmit: 'data-scr-sign-submit',
  }

  function renderScreenForm(patient) {
    var template = window.ScreeningMock.getTemplateById(screenState.templateId)
    if (!template) {
      resetScreenForm('')
      return renderScreenList(patient.id)
    }
    var scored = window.ScreeningMock.scoreAnswers(template, screenState.answers)
    return window.ScaleFormUI.renderFormPage({
      template: template,
      answers: screenState.answers,
      scored: scored,
      answerAttr: 'data-scr-answer',
      actionAttrs: SCR_FORM_ACTIONS,
    })
  }

  function renderScreenDetail(patient) {
    var record = window.ScreeningMock.getRecordById(patient.id, screenState.recordId)
    var template = record ? window.ScreeningMock.getTemplateById(record.templateId) : null
    if (!record || !template) {
      screenState.mode = 'list'
      return renderScreenList(patient.id)
    }
    var scored = window.ScreeningMock.scoreAnswers(template, record.answers || {})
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
      '<div class="screen-toolbar"><div><div class="screen-title">筛查详情 · ' +
      record.templateName +
      '</div><div class="screen-hint">' +
      record.surveyTime +
      ' · ' +
      record.operator +
      ' · ' +
      (record.signed ? '已签名' : '未签名') +
      '</div></div><div class="ops">' +
      '<button type="button" class="hy-btn hy-btn--ghost" data-scr-back>返回</button> ' +
      '<button type="button" class="hy-btn hy-btn--secondary" data-scr-print="' +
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

  function renderScreen(patient) {
    if (screenState.mode === 'form') return renderScreenForm(patient)
    if (screenState.mode === 'detail') return renderScreenDetail(patient)
    return renderScreenList(patient.id)
  }

  function updateScreenFormLive() {
    if (screenState.mode !== 'form') return
    var template = window.ScreeningMock.getTemplateById(screenState.templateId)
    if (!template) return
    var layout = document.querySelector('#tab-body .screen-form-layout')
    var main = document.querySelector('#tab-body .screen-form-main')
    var panel = layout && layout.querySelector('.screen-score-panel')
    if (!layout || !main || !panel) return

    var scrollTop = main.scrollTop
    var scored = window.ScreeningMock.scoreAnswers(template, screenState.answers)

    window.ScaleFormUI.syncOptions(main, screenState.answers, 'data-scr-answer')
    window.ScaleFormUI.replaceScorePanel(
      layout,
      template,
      scored,
      screenState.answers,
      SCR_FORM_ACTIONS,
    )

    main.scrollTop = scrollTop
  }

  function isScreenFormEditing() {
    return screenState.mode === 'form' && !!screenState.templateId
  }

  function isScreenFormIncomplete() {
    if (!isScreenFormEditing()) return false
    var template = window.ScreeningMock.getTemplateById(screenState.templateId)
    if (!template) return false
    return window.ScreeningMock.validateAnswers(template, screenState.answers).length > 0
  }

  function openLeaveConfirm(onConfirm) {
    window.ScaleFormUI.openLeaveConfirm({
      incomplete: isScreenFormIncomplete(),
      modalId: 'scr-confirm-modal',
      onConfirm: onConfirm,
    })
  }

  function discardScreenForm() {
    screenState.mode = 'list'
    screenState.recordId = ''
    screenState.templateId = ''
    screenState.answers = {}
  }

  function leaveScreenForm() {
    discardScreenForm()
    render('screen')
  }

  function requestLeaveScreenForm(onConfirm) {
    if (!isScreenFormEditing()) {
      if (onConfirm) onConfirm()
      return
    }
    openLeaveConfirm(function () {
      discardScreenForm()
      if (onConfirm) onConfirm()
    })
  }

  function handleScreenBack() {
    if (isScreenFormEditing()) {
      requestLeaveScreenForm(function () {
        render('screen')
      })
      return
    }
    screenState.mode = 'list'
    screenState.recordId = ''
    render('screen')
  }

  function submitScreen(patient, withSign) {
    var template = window.ScreeningMock.getTemplateById(screenState.templateId)
    if (!template) return
    var missing = window.ScreeningMock.validateAnswers(template, screenState.answers)
    if (missing.length) {
      toast('请完成必填项', 'warning')
      return
    }
    var scored = window.ScreeningMock.scoreAnswers(template, screenState.answers)
    var record = {
      id: window.ScreeningMock.nextScrNo(),
      templateId: template.id,
      templateName: template.name,
      surveyTime: nowStr(),
      operator:
        (window.HySession && window.HySession.userName) || '演示',
      dept: patient.dept,
      score: scored.score,
      result: scored.result,
      risk: scored.risk,
      source: '本系统',
      status: '完成',
      signed: !!withSign,
      synced: false,
      anthropometry: null,
      answers: window.ScreeningMock.clone(screenState.answers),
    }
    window.ScreeningMock.addRecord(patient.id, record)
    patient.screen = template.name + ' · ' + scored.score + '分'
    if (scored.risk) patient.risk = scored.risk
    toast(withSign ? '已签名并提交' : '筛查已提交')
    screenState.mode = 'list'
    screenState.recordId = ''
    screenState.templateId = ''
    screenState.answers = {}
    render('screen')
  }

  function bindScreenEvents(patient) {
    var bodyEl = document.getElementById('tab-body')
    if (!bodyEl) return

    bodyEl.addEventListener('click', function (e) {
      var picked = window.ScaleFormUI.pickOptionFromEvent(e, bodyEl, 'data-scr-answer')
      if (picked) {
        // 复选框交给原生勾选 + change 同步，避免 preventDefault/二次取反导致无法选中
        if (picked.type === 'checkbox') return
        e.preventDefault()
        picked.input.checked = true
        screenState.answers[picked.itemId] = picked.value
        try {
          picked.input.focus({ preventScroll: true })
        } catch (err) {
          /* ignore */
        }
        updateScreenFormLive()
        return
      }
      if (e.target.closest('[data-scr-new]')) {
        openTplModal()
        return
      }
      if (e.target.closest('[data-scr-sync-all]')) {
        toast('已同步院方筛查数据（原型）', 'info')
        return
      }
      if (e.target.closest('[data-scr-back]')) {
        handleScreenBack()
        return
      }
      var view = e.target.closest('[data-scr-view]')
      if (view) {
        screenState.mode = 'detail'
        screenState.recordId = view.getAttribute('data-scr-view')
        render('screen')
        return
      }
      var sign = e.target.closest('[data-scr-sign]')
      if (sign) {
        var rec = window.ScreeningMock.getRecordById(patient.id, sign.getAttribute('data-scr-sign'))
        if (rec) {
          rec.signed = true
          toast('签名成功')
          render('screen')
        }
        return
      }
      var voidBtn = e.target.closest('[data-scr-void]')
      if (voidBtn) {
        window.HyWidgets.confirmDanger('作废', '该筛查记录', function () {
          toast('已作废该筛查记录（原型）', 'warning')
        })
        return
      }
      if (e.target.closest('[data-scr-print]')) {
        toast('已调用打印预览（原型）', 'info')
        return
      }
      if (e.target.closest('[data-scr-submit]')) {
        submitScreen(patient, false)
        return
      }
      if (e.target.closest('[data-scr-sign-submit]')) {
        submitScreen(patient, true)
        return
      }
    })

    bodyEl.addEventListener(
      'change',
      function (e) {
        var ans = e.target.getAttribute('data-scr-answer')
        if (!ans) return
        if (e.target.type === 'checkbox') {
          screenState.answers[ans] = window.ScaleFormUI.collectCheckboxValues(
            bodyEl,
            ans,
            'data-scr-answer',
          )
        } else {
          screenState.answers[ans] = e.target.value
        }
        try {
          e.target.focus({ preventScroll: true })
        } catch (err) {
          /* ignore */
        }
        updateScreenFormLive()
      },
      true
    )
  }

  function renderHeader(patient) {
    var tags = (patient.tags || [])
      .map(function (t) {
        return '<span class="hy-tag hy-tag--primary">' + t + '</span>'
      })
      .join('')
    var sexClass = patient.sex === '女' ? 'is-female' : 'is-male'
    return (
      '<section class="hy-panel"><div class="hy-panel__body is-padded">' +
      '<div class="detail-header">' +
      '<div class="detail-profile">' +
      '<img class="patient-avatar ' +
      sexClass +
      '" src="' +
      window.patientAvatarSrc(patient) +
      '" alt="' +
      patient.name +
      '头像" width="56" height="56" />' +
      '<div class="detail-profile__main">' +
      '<div class="detail-who">' +
      '<h2>' +
      patient.name +
      '</h2>' +
      '<span>' +
      patient.sex +
      '</span>' +
      '<span>' +
      window.formatPatientAge(patient) +
      '</span>' +
      '<span>' +
      (patient.height || '-') +
      'cm</span>' +
      '<span>' +
      (patient.weight || '-') +
      'kg</span>' +
      '<span>BMI ' +
      (patient.bmi || '-') +
      '</span>' +
      riskTag(patient.risk) +
      tags +
      '</div>' +
      '<div class="detail-meta">' +
      '<span><em>住院号：</em>' +
      patient.hospNo +
      '</span>' +
      '<span><em>科室：</em>' +
      patient.dept +
      '</span>' +
      '<span><em>病区/床号：</em>' +
      patient.ward +
      ' / ' +
      patient.bed +
      '</span>' +
      '<span><em>入院诊断：</em>' +
      (patient.admitDiagnosis || patient.diagnosis || '-') +
      '</span>' +
      '<span><em>管理人：</em>' +
      patient.manager +
      '</span></div></div></div>' +
      '<div class="ops detail-ops">' +
      '<button type="button" class="hy-btn hy-btn--ghost" id="btn-ai">华医 AI</button>' +
      '<button type="button" class="hy-btn hy-btn--ghost" id="btn-tools">营养工具</button>' +
      '<button type="button" class="hy-btn hy-btn--ghost" id="btn-bill">账单打印</button>' +
      '<button type="button" class="hy-btn hy-btn--secondary" id="btn-recharge">充值</button>' +
      '<button type="button" class="hy-btn hy-btn--ghost" id="btn-edit">编辑</button>' +
      '<a class="hy-btn hy-btn--ghost" href="patients-in.html">返回列表</a>' +
      '</div></div></div></section>'
    )
  }

  function switchTab(next) {
    if (!next || next === currentTab) return
    var go = function () {
      if (next === 'screen' && screenState.mode !== 'form' && screenState.mode !== 'detail') {
        screenState.mode = 'list'
      }
      if (next === 'assess') window.PatientAssessUI.resetToList()
      if (next === 'diagnosis') window.PatientDiagnosisUI.resetToList()
      if (next === 'treat') window.PatientTherapyUI.resetToList()
      if (next === 'round') window.PatientRoundsUI.resetToList()
      if (next === 'consult') window.PatientConsultUI.resetToList()
      if (next === 'edu') window.PatientEduUI.resetToList()
      if (next === 'timeline' && window.PatientTimelineUI) window.PatientTimelineUI.resetView()
      if (next === 'monitor' && window.PatientMonitorUI) window.PatientMonitorUI.resetView()
      render(next)
    }
    if (currentTab === 'screen' && isScreenFormEditing()) {
      requestLeaveScreenForm(go)
      return
    }
    if (currentTab === 'assess' && window.PatientAssessUI.isFormEditing()) {
      window.PatientAssessUI.requestLeaveForm(go)
      return
    }
    if (currentTab === 'diagnosis' && window.PatientDiagnosisUI.isFormEditing()) {
      window.PatientDiagnosisUI.requestLeaveForm(go)
      return
    }
    if (currentTab === 'treat' && window.PatientTherapyUI && window.PatientTherapyUI.isFormEditing()) {
      window.PatientTherapyUI.requestLeaveForm(go)
      return
    }
    if (currentTab === 'round' && window.PatientRoundsUI && window.PatientRoundsUI.isFormEditing()) {
      window.PatientRoundsUI.requestLeaveForm(go)
      return
    }
    if (currentTab === 'consult' && window.PatientConsultUI && window.PatientConsultUI.isFormEditing()) {
      window.PatientConsultUI.requestLeaveForm(go)
      return
    }
    if (currentTab === 'edu' && window.PatientEduUI && window.PatientEduUI.isFormEditing()) {
      window.PatientEduUI.requestLeaveForm(go)
      return
    }
    go()
  }

  function render(tab) {
    var id = param('id') || 'p1'
    var patient = window.getInpatientById(id)
    currentPatient = patient
    var root = document.getElementById('detail-root')
    if (!patient) {
      root.innerHTML =
        '<section class="hy-panel"><div class="hy-panel__body is-padded"><p>未找到该患者。</p>' +
        '<p style="margin-top:12px"><a class="hy-btn hy-btn--primary" href="patients-in.html">返回在院患者</a></p></div></section>'
      return
    }

    if (tab === 'overview') tab = 'timeline'
    currentTab = tab

    var tabBtns = tabs
      .map(function (t) {
        return (
          '<button type="button" data-tab="' +
          t.key +
          '" class="' +
          (t.key === tab ? 'is-active' : '') +
          '">' +
          t.label +
          '</button>'
        )
      })
      .join('')

    var body = ''
    if (tab === 'timeline') body = window.PatientTimelineUI.render(patient)
    else if (tab === 'history') body = window.PatientHistoryUI.render(patient)
    else if (tab === 'screen') body = renderScreen(patient)
    else if (tab === 'assess') body = window.PatientAssessUI.render(patient)
    else if (tab === 'diagnosis') body = window.PatientDiagnosisUI.render(patient)
    else if (tab === 'treat') body = window.PatientTherapyUI.render(patient)
    else if (tab === 'round') body = window.PatientRoundsUI.render(patient)
    else if (tab === 'consult') body = window.PatientConsultUI.render(patient)
    else if (tab === 'edu') body = window.PatientEduUI.render(patient)
    else if (tab === 'monitor') body = window.PatientMonitorUI.render(patient)
    else if (tab === 'lab') body = window.PatientLabUI.render(patient)
    else {
      var label = (tabs.find(function (t) {
        return t.key === tab
      }) || { label: tab }).label
      body = renderPlaceholder(label)
    }

    var assessMode = tab === 'assess' ? window.PatientAssessUI.getMode() : ''
    var treatMode = tab === 'treat' ? window.PatientTherapyUI.getMode() : ''
    var isFormLayout =
      (tab === 'screen' && (screenState.mode === 'form' || screenState.mode === 'detail')) ||
      (tab === 'assess' && (assessMode === 'form' || assessMode === 'detail')) ||
      tab === 'diagnosis' ||
      tab === 'round' ||
      tab === 'consult' ||
      tab === 'edu' ||
      tab === 'lab' ||
      (tab === 'treat' && (treatMode === 'order' || treatMode === 'settings-form'))

    root.innerHTML =
      renderHeader(patient) +
      '<section class="hy-panel">' +
      '<div class="hy-panel__body is-padded">' +
      '<div class="hy-tabs hy-tabs--scroll" id="detail-tabs">' +
      tabBtns +
      '</div><div id="tab-body"' +
      (isFormLayout ? ' class="is-screen-form"' : '') +
      '>' +
      body +
      '</div></div></section>'

    document.getElementById('detail-tabs').addEventListener('click', function (e) {
      var btn = e.target.closest('[data-tab]')
      if (!btn) return
      switchTab(btn.getAttribute('data-tab'))
    })

    document.getElementById('tab-body').addEventListener('click', function (e) {
      var btn = e.target.closest('[data-tab]')
      if (!btn) return
      switchTab(btn.getAttribute('data-tab'))
    })

    ;['btn-ai', 'btn-tools', 'btn-bill', 'btn-recharge', 'btn-edit'].forEach(function (bid) {
      var el = document.getElementById(bid)
      if (!el) return
      el.addEventListener('click', function () {
        toast(el.textContent + '（原型演示）', 'info')
      })
    })

    var backList = root.querySelector('a[href="patients-in.html"]')
    if (backList) {
      backList.addEventListener('click', function (e) {
        if (
          !isScreenFormEditing() &&
          !(window.PatientAssessUI && window.PatientAssessUI.isFormEditing()) &&
          !(window.PatientDiagnosisUI && window.PatientDiagnosisUI.isFormEditing()) &&
          !(window.PatientTherapyUI && window.PatientTherapyUI.isFormEditing()) &&
          !(window.PatientRoundsUI && window.PatientRoundsUI.isFormEditing()) &&
          !(window.PatientConsultUI && window.PatientConsultUI.isFormEditing()) &&
          !(window.PatientEduUI && window.PatientEduUI.isFormEditing())
        ) {
          return
        }
        e.preventDefault()
        var href = backList.getAttribute('href')
        var goList = function () {
          location.href = href
        }
        if (isScreenFormEditing()) requestLeaveScreenForm(goList)
        else if (window.PatientAssessUI && window.PatientAssessUI.isFormEditing()) {
          window.PatientAssessUI.requestLeaveForm(goList)
        } else if (window.PatientDiagnosisUI && window.PatientDiagnosisUI.isFormEditing()) {
          window.PatientDiagnosisUI.requestLeaveForm(goList)
        } else if (window.PatientRoundsUI && window.PatientRoundsUI.isFormEditing()) {
          window.PatientRoundsUI.requestLeaveForm(goList)
        } else if (window.PatientConsultUI && window.PatientConsultUI.isFormEditing()) {
          window.PatientConsultUI.requestLeaveForm(goList)
        } else if (window.PatientEduUI && window.PatientEduUI.isFormEditing()) {
          window.PatientEduUI.requestLeaveForm(goList)
        } else window.PatientTherapyUI.requestLeaveForm(goList)
      })
    }

    if (tab === 'timeline') {
      window.PatientTimelineUI.bind(document.getElementById('tab-body'), patient, function () {
        render('timeline')
      })
    }
    if (tab === 'history') {
      window.PatientHistoryUI.bind(document.getElementById('tab-body'), patient, function () {
        render('history')
      })
    }
    if (tab === 'screen') bindScreenEvents(patient)
    if (tab === 'assess') {
      window.PatientAssessUI.bind(document.getElementById('tab-body'), patient, function () {
        render('assess')
      })
    }
    if (tab === 'diagnosis') {
      window.PatientDiagnosisUI.bind(document.getElementById('tab-body'), patient, function () {
        render('diagnosis')
      })
    }
    if (tab === 'treat') {
      window.PatientTherapyUI.bind(document.getElementById('tab-body'), patient, function () {
        render('treat')
      })
    }
    if (tab === 'round') {
      window.PatientRoundsUI.bind(document.getElementById('tab-body'), patient, function () {
        render('round')
      })
    }
    if (tab === 'consult') {
      window.PatientConsultUI.bind(document.getElementById('tab-body'), patient, function () {
        render('consult')
      })
    }
    if (tab === 'edu') {
      window.PatientEduUI.bind(document.getElementById('tab-body'), patient, function () {
        render('edu')
      })
    }
    if (tab === 'monitor') {
      window.PatientMonitorUI.bind(document.getElementById('tab-body'), patient, function () {
        render('monitor')
      })
    }
    if (tab === 'lab') {
      window.PatientLabUI.bind(document.getElementById('tab-body'), patient, function () {
        render('lab')
      })
    }
  }

  document.addEventListener('DOMContentLoaded', function () {
    var tab = param('tab') || 'screen'
    if (tab === 'overview') tab = 'timeline'
    if (tab === 'screen') screenState.mode = 'list'
    if (tab === 'assess') window.PatientAssessUI.resetToList()
    if (tab === 'diagnosis') window.PatientDiagnosisUI.resetToList()
    if (tab === 'treat') window.PatientTherapyUI.resetToList()
    if (tab === 'round') {
      window.PatientRoundsUI.resetToList()
      window.PatientRoundsUI.consumeActionParam()
    }
    if (tab === 'consult') {
      window.PatientConsultUI.resetToList()
      window.PatientConsultUI.consumeActionParam()
    }
    if (tab === 'edu') window.PatientEduUI.resetToList()
    if (tab === 'timeline' && window.PatientTimelineUI) window.PatientTimelineUI.resetView()
    if (tab === 'monitor' && window.PatientMonitorUI) window.PatientMonitorUI.resetView()
    if (tab === 'lab' && window.PatientLabUI) window.PatientLabUI.resetView()
    render(tab)
  })
})()
