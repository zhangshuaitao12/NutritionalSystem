/**
 * 患者详情 · 查房
 * 工具栏 + 左右分栏：左记录列表 / 右详情或新建
 * 支持模板、便捷选项、不良事件附件、下次查房计划
 */
;(function (global) {
  var state = {
    mode: 'empty', // empty | detail | form
    recordId: '',
    roundTime: '',
    content: '',
    quickSelected: {},
    adverseEvents: [],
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

  function todayDate() {
    return nowStr().slice(0, 10)
  }

  function resetDraft() {
    state.mode = 'empty'
    state.recordId = ''
    state.roundTime = ''
    state.content = ''
    state.quickSelected = {}
    state.adverseEvents = []
    state.dirty = false
  }

  function startNewForm() {
    state.mode = 'form'
    state.recordId = ''
    state.roundTime = nowStr().slice(0, 16)
    state.content = ''
    state.quickSelected = {}
    state.adverseEvents = []
    state.dirty = false
  }

  function openDetail(recordId) {
    state.mode = 'detail'
    state.recordId = recordId || ''
    state.roundTime = ''
    state.content = ''
    state.quickSelected = {}
    state.adverseEvents = []
    state.dirty = false
  }

  function isFormEditing() {
    return state.mode === 'form'
  }

  function hasDraftContent() {
    if (!isFormEditing()) return false
    return (
      !!String(state.content || '').trim() ||
      Object.keys(state.quickSelected).some(function (k) {
        return state.quickSelected[k]
      }) ||
      (state.adverseEvents && state.adverseEvents.length > 0)
    )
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
        modalId: 'round-confirm-modal',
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

  function panelFooter(btnsHtml) {
    return (
      '<div class="round-panel-footer"><div class="round-panel-footer__actions">' +
      btnsHtml +
      '</div></div>'
    )
  }

  function selectedQuickLabels() {
    return global.RoundsMock.getQuickOptions()
      .filter(function (o) {
        return state.quickSelected[o.id]
      })
      .map(function (o) {
        return o.label
      })
  }

  function renderPlanBar(patient) {
    var plan = global.RoundsMock.getPlan(patient.id)
    if (!plan || !plan.active) {
      return (
        '<div class="round-plan-bar"><span>未设置查房计划</span>' +
        '<button type="button" class="hy-btn hy-btn--link hy-btn--sm" data-round-plan>设置查房计划</button></div>'
      )
    }
    var rule =
      plan.mode === 'interval' && plan.intervalDays
        ? '每 ' + plan.intervalDays + ' 天查房'
        : plan.remark || '已设计划'
    return (
      '<div class="round-plan-bar">' +
      '<span>下次查房：<b>' +
      escapeHtml(plan.nextDate || '-') +
      '</b></span>' +
      '<span>规则：<b>' +
      escapeHtml(rule) +
      '</b></span>' +
      '<button type="button" class="hy-btn hy-btn--link hy-btn--sm" data-round-plan>调整计划</button>' +
      (global.HyWidgets && global.HyWidgets.linkBtn
        ? global.HyWidgets.linkBtn({ attrs: 'data-round-stop-plan', text: '停止计划', danger: true })
        : '<button type="button" class="hy-btn hy-btn--link hy-btn--danger hy-btn--sm" data-round-stop-plan>停止计划</button>') +
      '</div>'
    )
  }

  function renderToolbar(patient) {
    return (
      '<div class="round-toolbar">' +
      '<div class="round-toolbar__ops">' +
      '<button type="button" class="hy-btn hy-btn--primary" data-round-new>新增查房</button>' +
      '<button type="button" class="hy-btn hy-btn--ghost" data-round-batch>批量查看</button>' +
      '<button type="button" class="hy-btn hy-btn--ghost" data-round-plan>设置查房计划</button>' +
      '</div>' +
      renderPlanBar(patient) +
      '</div>'
    )
  }

  function renderLeftList(patientId) {
    var records = global.RoundsMock.getRecords(patientId)
    var rows =
      records.length === 0
        ? '<div class="round-list-empty">暂无查房记录</div>'
        : records
            .map(function (r) {
              var active =
                state.mode !== 'form' && state.recordId === r.id ? ' is-active' : ''
              var status = r.draft
                ? '<span class="round-list-status is-draft">草稿</span>'
                : r.adverseEvents && r.adverseEvents.length
                  ? '<span class="round-list-status is-ae">含不良事件</span>'
                  : r.signed
                    ? '<span class="round-list-status is-done">已签名</span>'
                    : '<span class="round-list-status">已提交</span>'
              return (
                '<button type="button" class="round-list-item' +
                active +
                '" data-round-view="' +
                escapeAttr(r.id) +
                '">' +
                '<div class="round-list-item__top">' +
                '<div class="round-list-item__time">' +
                escapeHtml(r.roundTime) +
                '</div>' +
                status +
                '</div>' +
                '<div class="round-list-item__meta">' +
                '<span>' +
                escapeHtml(r.operator || '-') +
                '</span>' +
                '<span>' +
                (r.adverseEvents && r.adverseEvents.length
                  ? '附件 ' + r.adverseEvents.length
                  : '') +
                '</span></div></button>'
              )
            })
            .join('')

    return (
      '<aside class="round-split__list">' +
      '<div class="round-split__list-hd">' +
      '<div class="round-split__list-title">查房记录</div>' +
      '</div>' +
      '<div class="round-list-body">' +
      rows +
      '</div></aside>'
    )
  }

  function renderQuickBar(readonly) {
    var opts = global.RoundsMock.getQuickOptions()
    var checks = opts
      .map(function (o) {
        var checked = readonly
          ? false
          : !!state.quickSelected[o.id]
        if (readonly) {
          // detail 场景由调用方传入 labels；此处仅 form 用
        }
        return (
          '<label class="hy-checkbox"><input type="checkbox" data-round-quick="' +
          escapeAttr(o.id) +
          '"' +
          (checked ? ' checked' : '') +
          (readonly ? ' disabled' : '') +
          ' /><span class="hy-checkbox__box"></span>' +
          escapeHtml(o.label) +
          '</label>'
        )
      })
      .join('')

    return (
      '<div class="round-quick' +
      (readonly ? ' round-quick--readonly' : '') +
      '">' +
      '<span class="round-quick__label">便捷选项</span>' +
      checks +
      (readonly
        ? ''
        : '<span class="round-quick__ops"><button type="button" class="hy-btn hy-btn--link hy-btn--sm" data-round-edit-quick>维护</button></span>') +
      '</div>'
    )
  }

  function renderQuickBarFromLabels(labels) {
    var set = {}
    ;(labels || []).forEach(function (l) {
      set[l] = true
    })
    var opts = global.RoundsMock.getQuickOptions()
    var checks = opts
      .map(function (o) {
        return (
          '<label class="hy-checkbox"><input type="checkbox"' +
          (set[o.label] ? ' checked' : '') +
          ' disabled /><span class="hy-checkbox__box"></span>' +
          escapeHtml(o.label) +
          '</label>'
        )
      })
      .join('')
    return (
      '<div class="round-quick round-quick--readonly">' +
      '<span class="round-quick__label">便捷选项</span>' +
      checks +
      '</div>'
    )
  }

  function renderAeBlock(list, editable) {
    var items = list || []
    var cards =
      items.length === 0
        ? '<div class="round-ae-empty">暂无不良事件附件</div>'
        : '<div class="round-ae-list">' +
          items
            .map(function (ae, idx) {
              return (
                '<div class="round-ae-card">' +
                '<div><div class="round-ae-card__title">' +
                escapeHtml(ae.title) +
                '</div><div class="round-ae-card__meta">' +
                escapeHtml(ae.type || '-') +
                ' · ' +
                escapeHtml(ae.level || '-') +
                ' · ' +
                escapeHtml(ae.reportTime || '-') +
                '</div><div class="round-ae-card__meta">' +
                escapeHtml(ae.desc || '') +
                '</div></div>' +
                (editable
                  ? global.HyWidgets && global.HyWidgets.linkBtn
                    ? global.HyWidgets.linkBtn('data-round-ae-remove', idx, '移除')
                    : '<button type="button" class="hy-btn hy-btn--link hy-btn--danger hy-btn--sm" data-round-ae-remove="' +
                      idx +
                      '">移除</button>'
                  : '') +
                '</div>'
              )
            })
            .join('') +
          '</div>'

    return (
      '<div class="round-ae-block">' +
      '<div class="round-ae-block__hd">' +
      '<div class="round-ae-block__title">不良事件上报</div>' +
      (editable
        ? '<button type="button" class="hy-btn hy-btn--primary hy-btn--sm" data-round-ae-add>新增</button>'
        : '') +
      '</div>' +
      cards +
      '</div>'
    )
  }

  function renderEmptyRight() {
    return (
      '<div class="round-split__empty">' +
      '<p>暂无选中记录</p>' +
      '<button type="button" class="hy-btn hy-btn--primary" data-round-new>新增查房</button>' +
      '</div>'
    )
  }

  function renderForm() {
    var count = String(state.content || '').length
    return (
      '<div class="round-panel-page">' +
      '<div class="round-panel-hd">' +
      '<div><div class="screen-title">新建查房</div></div>' +
      '</div>' +
      '<div class="round-panel-body">' +
      '<div class="round-meta-row">' +
      '<span class="round-meta-row__label"><span class="is-required">*</span>查房时间</span>' +
      '<div id="round-time" data-hy-date data-placeholder="查房时间" data-value="' +
      escapeAttr(state.roundTime.slice(0, 10)) +
      '" style="width:160px"></div>' +
      '<div class="round-meta-row__ops">' +
      '<button type="button" class="hy-btn hy-btn--secondary" data-round-save-tpl>存为模板</button>' +
      '<button type="button" class="hy-btn hy-btn--primary" data-round-open-tpl>引入模板</button>' +
      '<button type="button" class="hy-btn hy-btn--primary" data-round-insert>插入诊疗数据</button>' +
      '</div></div>' +
      renderQuickBar(false) +
      '<div class="round-content">' +
      '<textarea class="hy-textarea" data-round-content rows="12" placeholder="请输入查房内容" maxlength="20000">' +
      escapeHtml(state.content) +
      '</textarea>' +
      '<span class="round-content__count">' +
      count +
      ' / 20000</span></div>' +
      renderAeBlock(state.adverseEvents, true) +
      '</div>' +
      panelFooter(
        '<button type="button" class="hy-btn hy-btn--ghost" data-round-back>返回</button>' +
          '<button type="button" class="hy-btn hy-btn--secondary" data-round-draft>暂存草稿</button>' +
          '<button type="button" class="hy-btn hy-btn--primary" data-round-submit>提交</button>',
      ) +
      '</div>'
    )
  }

  function renderDetail(patient) {
    var record = global.RoundsMock.getRecordById(patient.id, state.recordId)
    if (!record) return renderEmptyRight()
    var ops =
      '<div class="ops round-panel-hd__ops">' +
      '<button type="button" class="hy-btn hy-btn--ghost hy-btn--sm" data-round-back>返回</button> ' +
      '<button type="button" class="hy-btn hy-btn--secondary hy-btn--sm" data-round-print>打印</button>'
    if (!record.signed && !record.draft) {
      ops +=
        ' <button type="button" class="hy-btn hy-btn--primary hy-btn--sm" data-round-sign="' +
        escapeAttr(record.id) +
        '">签名</button>'
    }
    ops += '</div>'

    return (
      '<div class="round-panel-page">' +
      '<div class="round-panel-hd">' +
      '<div><div class="screen-title">查房详情</div></div>' +
      ops +
      '</div>' +
      '<div class="round-panel-body">' +
      '<div class="round-detail-meta">' +
      '<div><span class="round-detail-meta__label">查房时间</span>' +
      escapeHtml(record.roundTime) +
      '</div>' +
      '<div><span class="round-detail-meta__label">查房人</span>' +
      escapeHtml(record.operator) +
      '</div>' +
      '<div><span class="round-detail-meta__label">状态</span>' +
      (record.draft ? '草稿' : record.signed ? '已签名' : '已提交') +
      '</div></div>' +
      renderQuickBarFromLabels(record.quickOptions || []) +
      '<pre class="round-detail-text">' +
      escapeHtml(record.content || '-') +
      '</pre>' +
      renderAeBlock(record.adverseEvents || [], false) +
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
      '<div class="round-shell">' +
      renderToolbar(patient) +
      '<div class="round-split">' +
      renderLeftList(patient.id) +
      '<section class="round-split__main">' +
      renderRight(patient) +
      '</section></div></div>'
    )
  }

  function syncContentFromDom(root) {
    var ta = root.querySelector('[data-round-content]')
    if (ta) state.content = ta.value || ''
    var dateVal = global.HyWidgets && global.HyWidgets.getValue
      ? global.HyWidgets.getValue('round-time')
      : ''
    if (dateVal) {
      var timePart = (state.roundTime || nowStr()).slice(11, 16) || '09:00'
      state.roundTime = dateVal + ' ' + timePart
    }
  }

  function afterSubmitPromptPlan(patient, rerender) {
    var modal = ensureModal('round-after-plan-modal')
    var closeIcon = global.hyIcon ? global.hyIcon('close', 16) : '×'
    modal.innerHTML =
      '<div class="hy-modal__dialog hy-modal__dialog--sm" role="dialog" aria-modal="true">' +
      '<div class="hy-modal__header"><h3 class="hy-modal__title">设置下次查房</h3>' +
      '<button type="button" class="hy-modal__close" data-close aria-label="关闭">' +
      closeIcon +
      '</button></div>' +
      '<div class="hy-modal__body"><p style="margin:0 0 12px;font-size:13px;color:var(--hy-color-text-secondary)">查房已提交，是否设置下次查房规则？系统将按规则自动生成查房任务。</p>' +
      '<div class="round-form-grid">' +
      '<div class="round-field"><label class="round-field__label">下次查房日期</label>' +
      '<div id="after-next-date" data-hy-date data-placeholder="日期" data-value="' +
      escapeAttr(todayDate()) +
      '"></div></div>' +
      '<div class="round-field"><label class="round-field__label">定期规则（天）</label>' +
      '<label class="hy-input"><input id="after-interval" type="number" min="1" placeholder="留空则仅一次" value="1" /></label></div>' +
      '</div></div>' +
      '<div class="hy-modal__footer">' +
      '<button type="button" class="hy-btn hy-btn--ghost" data-skip>暂不设置</button>' +
      '<button type="button" class="hy-btn hy-btn--primary" data-ok>保存计划</button>' +
      '</div></div>'
    modal.hidden = false
    if (global.HyWidgets && global.HyWidgets.autoMount) global.HyWidgets.autoMount(modal)

    modal.onclick = function (e) {
      if (e.target === modal || e.target.closest('[data-close]') || e.target.closest('[data-skip]')) {
        closeModal(modal)
        return
      }
      if (e.target.closest('[data-ok]')) {
        var nextDate =
          (global.HyWidgets && global.HyWidgets.getValue('after-next-date')) || todayDate()
        var intervalInput = document.getElementById('after-interval')
        var days = intervalInput && intervalInput.value ? parseInt(intervalInput.value, 10) : 0
        var plan = {
          active: true,
          nextDate: nextDate,
          mode: days > 0 ? 'interval' : 'once',
          intervalDays: days > 0 ? days : null,
          remark: days > 0 ? '每 ' + days + ' 天查房' : '指定下次查房',
        }
        global.RoundsMock.setPlan(patient.id, plan)
        toast('查房计划已保存')
        closeModal(modal)
        rerender()
      }
    }
  }

  function submit(patient, asDraft, rerender) {
    var root = document.getElementById('tab-body')
    if (root) syncContentFromDom(root)
    if (!asDraft && !String(state.content || '').trim()) {
      toast('请填写查房内容', 'warning')
      return
    }
    var labels = selectedQuickLabels()
    var rec = global.RoundsMock.addRecord(patient.id, {
      id: global.RoundsMock.nextRoundNo(),
      roundTime: state.roundTime || nowStr(),
      operator: (global.HySession && global.HySession.userName) || '演示',
      dept: patient.dept,
      content: String(state.content || '').trim(),
      quickOptions: labels,
      signed: false,
      draft: !!asDraft,
      status: asDraft ? '草稿' : '完成',
      adverseEvents: global.RoundsMock.clone(state.adverseEvents || []),
      source: '本系统',
    })
    if (!asDraft) {
      global.RoundsMock.markTaskDone(patient.id, {
        roundTime: rec.roundTime,
        content: rec.content,
      })
      toast('查房已提交')
      openDetail(rec.id)
      rerender()
      afterSubmitPromptPlan(patient, rerender)
    } else {
      toast('草稿已暂存')
      openDetail(rec.id)
      rerender()
    }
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
      modalId: 'round-clinical-modal',
      // 查房可引用营养诊断（诊断模块自身会排除该 Tab）
      excludeTabs: [],
      existingText: state.content || '',
      onConfirm: function (fresh) {
        var existing = String(state.content || '').trim()
        var joined = (fresh || []).join('\n\n')
        state.content = existing ? existing + '\n\n' + joined : joined
        state.dirty = true
        rerender()
      },
    })
  }

  function openTplPicker(rerender) {
    if (!global.TplModalUI) return
    global.TplModalUI.openImport({
      modalId: 'round-tpl-modal',
      title: '引入查房模板',
      getList: function (scope) {
        return global.RoundsMock.getTemplates(scope)
      },
      getById: function (id) {
        return global.RoundsMock.getTemplateById(id)
      },
      matchKeyword: function (t, kw) {
        return (
          String(t.name || '').toLowerCase().indexOf(kw) >= 0 ||
          String(t.category || '').toLowerCase().indexOf(kw) >= 0 ||
          String(t.desc || '').toLowerCase().indexOf(kw) >= 0 ||
          String(t.content || '').toLowerCase().indexOf(kw) >= 0
        )
      },
      renderDetail: function (tpl) {
        if (!tpl) return global.TplModalUI.renderDetailShell({})
        return global.TplModalUI.renderDetailShell({
          name: tpl.name,
          desc: tpl.desc || '-',
          bodyHtml: global.TplModalUI.renderPreviewBlock(
            '查房内容',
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
      toast('请先填写查房内容', 'warning')
      return
    }
    if (!global.TplModalUI) return
    var cats = global.RoundsMock.getCategories()
    global.TplModalUI.openSave({
      modalId: 'round-save-tpl-modal',
      title: '存为模板',
      categories: cats,
      defaultCategory: cats.indexOf('个人常用') >= 0 ? '个人常用' : cats[0] || '',
      onConfirm: function (form) {
        global.RoundsMock.addTemplate({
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

  function openQuickMaintain(rerender) {
    var draft = global.RoundsMock.getAllQuickOptions()
    var modal = ensureModal('round-quick-modal')
    var closeIcon = global.hyIcon ? global.hyIcon('close', 16) : '×'

    function paint() {
      modal.innerHTML =
        '<div class="hy-modal__dialog" role="dialog" aria-modal="true">' +
        '<div class="hy-modal__header"><h3 class="hy-modal__title">维护便捷选项</h3>' +
        '<button type="button" class="hy-modal__close" data-close aria-label="关闭">' +
        closeIcon +
        '</button></div>' +
        '<div class="hy-modal__body">' +
        '<div class="round-opt-edit-list">' +
        draft
          .map(function (o, i) {
            return (
              '<div class="round-opt-edit-row">' +
              '<label class="hy-checkbox hy-checkbox--solo"><input type="checkbox" data-en="' +
              i +
              '"' +
              (o.enabled !== false ? ' checked' : '') +
              ' /><span class="hy-checkbox__box"></span></label>' +
              '<label class="hy-input"><input data-label="' +
              i +
              '" value="' +
              escapeAttr(o.label) +
              '" /></label>' +
              '<button type="button" class="hy-btn hy-btn--link hy-btn--sm" data-del="' +
              i +
              '">删除</button></div>'
            )
          })
          .join('') +
        '</div>' +
        '<button type="button" class="hy-btn hy-btn--ghost hy-btn--sm" style="margin-top:10px" data-add>新增选项</button>' +
        '</div>' +
        '<div class="hy-modal__footer">' +
        '<button type="button" class="hy-btn hy-btn--ghost" data-close>取消</button>' +
        '<button type="button" class="hy-btn hy-btn--primary" data-ok>保存</button></div></div>'
      modal.hidden = false
    }

    function syncInputs() {
      draft.forEach(function (o, i) {
        var en = modal.querySelector('[data-en="' + i + '"]')
        var lab = modal.querySelector('[data-label="' + i + '"]')
        if (en) o.enabled = !!en.checked
        if (lab) o.label = lab.value
      })
    }

    modal.onclick = function (e) {
      if (e.target === modal || e.target.closest('[data-close]')) {
        closeModal(modal)
        return
      }
      if (e.target.closest('[data-add]')) {
        syncInputs()
        draft.push({ id: 'q_' + Date.now(), label: '新选项', enabled: true })
        paint()
        return
      }
      var del = e.target.closest('[data-del]')
      if (del) {
        var delIdx = parseInt(del.getAttribute('data-del'), 10)
        global.HyWidgets.confirmDanger('删除', '该选项', function () {
          syncInputs()
          draft.splice(delIdx, 1)
          paint()
        })
        return
      }
      if (e.target.closest('[data-ok]')) {
        syncInputs()
        var cleaned = draft
          .map(function (o) {
            return {
              id: o.id,
              label: String(o.label || '').trim(),
              enabled: o.enabled !== false,
            }
          })
          .filter(function (o) {
            return o.label
          })
        if (!cleaned.length) {
          toast('至少保留一个选项', 'warning')
          return
        }
        global.RoundsMock.setQuickOptions(cleaned)
        toast('便捷选项已更新')
        closeModal(modal)
        rerender()
      }
    }
    paint()
  }

  function openAeForm(rerender) {
    var modal = ensureModal('round-ae-modal')
    var closeIcon = global.hyIcon ? global.hyIcon('close', 16) : '×'
    modal.innerHTML =
      '<div class="hy-modal__dialog" role="dialog" aria-modal="true">' +
      '<div class="hy-modal__header"><h3 class="hy-modal__title">不良事件上报</h3>' +
      '<button type="button" class="hy-modal__close" data-close aria-label="关闭">' +
      closeIcon +
      '</button></div>' +
      '<div class="hy-modal__body"><div class="round-form-grid">' +
      '<div class="round-field round-field--full"><label class="round-field__label"><span class="is-required">*</span>事件标题</label>' +
      '<label class="hy-input" style="width:100%"><input id="ae-title" placeholder="事件标题" /></label></div>' +
      '<div class="round-field"><label class="round-field__label">事件类型</label>' +
      '<div id="ae-type" data-hy-select data-placeholder="类型" data-options=\'[{"label":"肠内相关","value":"肠内相关"},{"label":"肠外相关","value":"肠外相关"},{"label":"配制相关","value":"配制相关"},{"label":"其它","value":"其它"}]\' data-value="肠内相关"></div></div>' +
      '<div class="round-field"><label class="round-field__label">严重程度</label>' +
      '<div id="ae-level" data-hy-select data-placeholder="程度" data-options=\'[{"label":"一般","value":"一般"},{"label":"严重","value":"严重"},{"label":"死亡","value":"死亡"}]\' data-value="一般"></div></div>' +
      '<div class="round-field round-field--full"><label class="round-field__label"><span class="is-required">*</span>事件描述</label>' +
      '<textarea class="hy-textarea" id="ae-desc" rows="4" placeholder="请描述不良事件经过与处理"></textarea></div>' +
      '</div></div>' +
      '<div class="hy-modal__footer">' +
      '<button type="button" class="hy-btn hy-btn--ghost" data-close>取消</button>' +
      '<button type="button" class="hy-btn hy-btn--primary" data-ok>附到查房记录</button></div></div>'
    modal.hidden = false
    if (global.HyWidgets && global.HyWidgets.autoMount) global.HyWidgets.autoMount(modal)

    modal.onclick = function (e) {
      if (e.target === modal || e.target.closest('[data-close]')) {
        closeModal(modal)
        return
      }
      if (e.target.closest('[data-ok]')) {
        var title = (document.getElementById('ae-title').value || '').trim()
        var desc = (document.getElementById('ae-desc').value || '').trim()
        if (!title || !desc) {
          toast('请填写标题与描述', 'warning')
          return
        }
        state.adverseEvents.push({
          id: global.RoundsMock.nextAeNo(),
          title: title,
          type: (global.HyWidgets && global.HyWidgets.getValue('ae-type')) || '其它',
          level: (global.HyWidgets && global.HyWidgets.getValue('ae-level')) || '一般',
          desc: desc,
          reportTime: nowStr(),
        })
        state.dirty = true
        toast('已附到查房记录')
        closeModal(modal)
        rerender()
      }
    }
  }

  function openPlanModal(patient, rerender) {
    var plan = global.RoundsMock.getPlan(patient.id) || {}
    var modal = ensureModal('round-plan-modal')
    var closeIcon = global.hyIcon ? global.hyIcon('close', 16) : '×'
    modal.innerHTML =
      '<div class="hy-modal__dialog hy-modal__dialog--sm" role="dialog" aria-modal="true">' +
      '<div class="hy-modal__header"><h3 class="hy-modal__title">设置查房计划</h3>' +
      '<button type="button" class="hy-modal__close" data-close aria-label="关闭">' +
      closeIcon +
      '</button></div>' +
      '<div class="hy-modal__body"><div class="round-form-grid">' +
      '<div class="round-field"><label class="round-field__label"><span class="is-required">*</span>下次查房日期</label>' +
      '<div id="plan-next-date" data-hy-date data-placeholder="日期" data-value="' +
      escapeAttr(plan.nextDate || todayDate()) +
      '"></div></div>' +
      '<div class="round-field"><label class="round-field__label">定期间隔（天）</label>' +
      '<label class="hy-input"><input id="plan-interval" type="number" min="1" placeholder="留空则仅一次" value="' +
      escapeAttr(plan.intervalDays != null ? plan.intervalDays : '1') +
      '" /></label></div>' +
      '<div class="round-field round-field--full"><label class="round-field__label">备注</label>' +
      '<label class="hy-input" style="width:100%"><input id="plan-remark" placeholder="可选" value="' +
      escapeAttr(plan.remark || '') +
      '" /></label></div>' +
      '</div></div>' +
      '<div class="hy-modal__footer">' +
      '<button type="button" class="hy-btn hy-btn--ghost" data-close>取消</button>' +
      '<button type="button" class="hy-btn hy-btn--primary" data-ok>保存</button></div></div>'
    modal.hidden = false
    if (global.HyWidgets && global.HyWidgets.autoMount) global.HyWidgets.autoMount(modal)

    modal.onclick = function (e) {
      if (e.target === modal || e.target.closest('[data-close]')) {
        closeModal(modal)
        return
      }
      if (e.target.closest('[data-ok]')) {
        var nextDate =
          (global.HyWidgets && global.HyWidgets.getValue('plan-next-date')) || todayDate()
        var daysRaw = document.getElementById('plan-interval').value
        var days = daysRaw ? parseInt(daysRaw, 10) : 0
        var remark = (document.getElementById('plan-remark').value || '').trim()
        global.RoundsMock.setPlan(patient.id, {
          active: true,
          nextDate: nextDate,
          mode: days > 0 ? 'interval' : 'once',
          intervalDays: days > 0 ? days : null,
          remark: remark || (days > 0 ? '每 ' + days + ' 天查房' : '指定下次查房'),
        })
        toast('查房计划已保存')
        closeModal(modal)
        rerender()
      }
    }
  }

  function bind(root, patient, rerender) {
    if (!root || root._roundBound) return
    root._roundBound = true
    if (global.HyWidgets && global.HyWidgets.autoMount) {
      global.HyWidgets.autoMount(root)
    }

    root.addEventListener('click', function (e) {
      if (e.target.closest('[data-round-new]')) {
        var goNew = function () {
          startNewForm()
          rerender()
        }
        if (isFormEditing() && hasDraftContent()) {
          requestLeaveForm(goNew)
        } else {
          goNew()
        }
        return
      }

      var view = e.target.closest('[data-round-view]')
      if (view) {
        var goView = function () {
          openDetail(view.getAttribute('data-round-view'))
          rerender()
        }
        if (isFormEditing() && hasDraftContent()) requestLeaveForm(goView)
        else goView()
        return
      }

      if (e.target.closest('[data-round-back]')) {
        if (isFormEditing()) {
          requestLeaveForm(function () {
            rerender()
          })
        } else {
          resetDraft()
          rerender()
        }
        return
      }

      if (e.target.closest('[data-round-submit]')) {
        submit(patient, false, rerender)
        return
      }
      if (e.target.closest('[data-round-draft]')) {
        submit(patient, true, rerender)
        return
      }
      if (e.target.closest('[data-round-open-tpl]')) {
        openTplPicker(rerender)
        return
      }
      if (e.target.closest('[data-round-save-tpl]')) {
        openSaveTpl(rerender)
        return
      }
      if (e.target.closest('[data-round-insert]')) {
        openClinicalPicker(patient, rerender)
        return
      }
      if (e.target.closest('[data-round-edit-quick]')) {
        openQuickMaintain(rerender)
        return
      }
      if (e.target.closest('[data-round-ae-add]')) {
        openAeForm(rerender)
        return
      }
      var aeRm = e.target.closest('[data-round-ae-remove]')
      if (aeRm) {
        var idx = parseInt(aeRm.getAttribute('data-round-ae-remove'), 10)
        global.HyWidgets.confirmDanger('移除', '该不良事件', function () {
          state.adverseEvents.splice(idx, 1)
          state.dirty = true
          rerender()
        })
        return
      }
      if (e.target.closest('[data-round-plan]')) {
        openPlanModal(patient, rerender)
        return
      }
      if (e.target.closest('[data-round-stop-plan]')) {
        global.HyWidgets.confirmDanger({
          action: '停止',
          title: '停止查房计划',
          message: '确定停止该患者的查房计划吗？停止后不再自动生成任务。',
          okText: '确认停止',
          onConfirm: function () {
            global.RoundsMock.stopPlan(patient.id)
            toast('已停止查房计划', 'warning')
            rerender()
          },
        })
        return
      }
      if (e.target.closest('[data-round-batch]')) {
        toast('批量查看（原型演示）', 'info')
        return
      }
      if (e.target.closest('[data-round-print]')) {
        toast('已调用打印预览（原型）', 'info')
        return
      }
      var sign = e.target.closest('[data-round-sign]')
      if (sign) {
        global.RoundsMock.updateRecord(patient.id, sign.getAttribute('data-round-sign'), {
          signed: true,
        })
        toast('签名成功')
        rerender()
      }
    })

    root.addEventListener('change', function (e) {
      var q = e.target.getAttribute('data-round-quick')
      if (q) {
        state.quickSelected[q] = !!e.target.checked
        state.dirty = true
      }
    })

    root.addEventListener('input', function (e) {
      if (e.target.getAttribute('data-round-content') != null) {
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
    if (action === 'new') {
      startNewForm()
      if (history.replaceState) {
        var url = location.href.replace(/([?&])action=[^&]*&?/, '$1').replace(/[?&]$/, '')
        history.replaceState(null, '', url)
      }
    }
  }

  global.PatientRoundsUI = {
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
