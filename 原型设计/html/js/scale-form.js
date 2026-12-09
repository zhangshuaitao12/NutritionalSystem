/**
 * 量表填写公共组件（筛查 / 评估共用）
 *
 * 布局约定（勿改结构）：
 * 1. 标题栏：量表全称 + 参考来源
 * 2. 左侧：题目表单（题干 + nrs-option 单选）
 * 3. 右侧：评分 + 全部结论（高亮当前）+ 操作按钮
 * 4. 离开未提交填写页：二次确认
 *
 * 样式类：.screen-form-* / .nrs-* / .screen-score-*（见 css/components.css）
 */
;(function (global) {
  function escapeAttr(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/"/g, '&quot;')
      .replace(/</g, '&lt;')
  }

  function refSourceHint(template) {
    var raw = (template && (template.refSource || template.source)) || ''
    if (!raw) return ''
    return raw.indexOf('参考来源') === 0 ? raw : '参考来源：' + raw
  }

  function formActionsHtml(actionAttrs) {
    var a = actionAttrs || {}
    return (
      '<div class="screen-form-actions">' +
      '<button type="button" class="hy-btn hy-btn--ghost" ' +
      (a.back || 'data-scale-back') +
      '>返回</button>' +
      '<button type="button" class="hy-btn hy-btn--secondary" ' +
      (a.submit || 'data-scale-submit') +
      '>确认</button>' +
      '<button type="button" class="hy-btn hy-btn--primary" ' +
      (a.signSubmit || 'data-scale-sign-submit') +
      '>签名并提交</button>' +
      '</div>'
    )
  }

  function isConclusionActive(rule, scored, answers) {
    if (typeof rule.match === 'function') {
      try {
        return !!rule.match(scored.score, answers || {}, scored)
      } catch (e) {
        return !!rule.match(scored.score)
      }
    }
    if (rule.result != null) return String(rule.result) === String(scored.result)
    return String(rule.text) === String(scored.result)
  }

  function renderConclusionRules(template, scored, answers) {
    var rules =
      template.resultRules && template.resultRules.length
        ? template.resultRules
        : [{ text: scored.result || '-', result: scored.result }]
    var icon = global.hyIcon ? global.hyIcon('check', 14) : '✓'
    return (
      '<div class="screen-score-panel__label">结论</div>' +
      '<div class="screen-score-panel__rules">' +
      rules
        .map(function (rule) {
          var active = isConclusionActive(rule, scored, answers)
          return (
            '<div class="screen-score-rule' +
            (active ? ' is-active' : '') +
            '">' +
            (active
              ? '<span class="nrs-check">' + icon + '</span>'
              : '<span class="screen-score-rule__dot"></span>') +
            '<span>' +
            rule.text +
            '</span></div>'
          )
        })
        .join('') +
      '</div>'
    )
  }

  function renderScorePanel(template, scored, answers, actionAttrs) {
    var unit = scored.scoreUnit || '分'
    return (
      '<aside class="screen-score-panel risk-' +
      (scored.risk || 'low') +
      '">' +
      '<div class="screen-score-panel__body">' +
      '<div class="screen-score-panel__label">评分</div>' +
      '<div class="screen-score-panel__score"><b>' +
      scored.score +
      '</b><span>' +
      unit +
      '</span></div>' +
      renderConclusionRules(template, scored, answers) +
      '</div>' +
      formActionsHtml(actionAttrs) +
      '</aside>'
    )
  }

  function selectedSet(answers, itemId) {
    var val = answers && answers[itemId]
    if (Array.isArray(val)) return val
    if (val == null || val === '') return []
    return [String(val)]
  }

  function renderCheckboxOptions(item, answers, attr) {
    var selected = selectedSet(answers, item.id)
    function optHtml(o) {
      var on = selected.indexOf(String(o.value)) >= 0
      return (
        '<label class="hy-checkbox nrs-check-option' +
        (on ? ' is-checked' : '') +
        '"><input type="checkbox" name="' +
        escapeAttr(item.id) +
        '" value="' +
        escapeAttr(o.value) +
        '" ' +
        attr +
        '="' +
        escapeAttr(item.id) +
        '"' +
        (on ? ' checked' : '') +
        ' /><span class="hy-checkbox__box"></span><span class="nrs-check-option__text">' +
        o.label +
        '</span></label>'
      )
    }
    if (item.optionGroups && item.optionGroups.length) {
      return item.optionGroups
        .map(function (g) {
          return (
            '<div class="nrs-check-group">' +
            '<div class="nrs-check-group__title">' +
            (g.title || '') +
            '</div>' +
            '<div class="nrs-check-group__options">' +
            (g.options || []).map(optHtml).join('') +
            '</div></div>'
          )
        })
        .join('')
    }
    return (
      '<div class="nrs-check-group__options">' +
      (item.options || []).map(optHtml).join('') +
      '</div>'
    )
  }

  function renderRadioOptions(item, answers, attr) {
    return (item.options || [])
      .map(function (o) {
        var checked = String((answers && answers[item.id]) || '') === String(o.value)
        return (
          '<label class="nrs-option' +
          (checked ? ' is-checked' : '') +
          '"><input type="radio" name="' +
          escapeAttr(item.id) +
          '" value="' +
          escapeAttr(o.value) +
          '" ' +
          attr +
          '="' +
          escapeAttr(item.id) +
          '"' +
          (checked ? ' checked' : '') +
          ' /><span class="nrs-option__radio"></span><span class="nrs-option__text">' +
          o.label +
          '</span></label>'
        )
      })
      .join('')
  }

  function renderQuestionBlocks(template, answers, answerAttr) {
    var attr = answerAttr || 'data-scale-answer'
    var blocks = []
    ;(template.sections || []).forEach(function (sec) {
      ;(sec.items || []).forEach(function (item) {
        var title = (item.label && String(item.label).trim()) || sec.title
        var opts =
          item.type === 'checkbox'
            ? renderCheckboxOptions(item, answers, attr)
            : renderRadioOptions(item, answers, attr)
        blocks.push(
          '<section class="screen-section nrs-section">' +
            '<h4 class="nrs-section__title">' +
            (item.required ? '<i>*</i>' : '') +
            title +
            '</h4>' +
            '<div class="nrs-section__options' +
            (item.type === 'checkbox' ? ' is-checkboxes' : '') +
            '">' +
            opts +
            '</div></section>',
        )
      })
    })
    return blocks.join('')
  }

  function renderToolbar(template) {
    return (
      '<div class="screen-toolbar">' +
      '<div class="screen-toolbar__main">' +
      '<div class="screen-title">' +
      (template.fullName || template.name || '') +
      '</div>' +
      '<div class="screen-hint">' +
      refSourceHint(template) +
      '</div></div></div>'
    )
  }

  /**
   * 完整填写页骨架
   * @param {object} opts
   * @param {object} opts.template
   * @param {object} opts.answers
   * @param {object} opts.scored  { score, scoreUnit?, result, risk, detail? }
   * @param {string} [opts.answerAttr]  如 data-scr-answer / data-asr-answer
   * @param {object} [opts.actionAttrs] { back, submit, signSubmit }
   */
  function renderFormPage(opts) {
    var o = opts || {}
    var template = o.template
    var answers = o.answers || {}
    var scored = o.scored || { score: 0, result: '-', risk: 'low' }
    return (
      '<div class="screen-form-page">' +
      renderToolbar(template) +
      '<div class="screen-form-layout">' +
      '<div class="screen-form-main">' +
      renderQuestionBlocks(template, answers, o.answerAttr) +
      '</div>' +
      renderScorePanel(template, scored, answers, o.actionAttrs) +
      '</div></div>'
    )
  }

  function syncOptions(mainEl, answers, answerAttr) {
    if (!mainEl) return
    var attr = answerAttr || 'data-scale-answer'
    var inputs = mainEl.querySelectorAll('[' + attr + ']')
    for (var i = 0; i < inputs.length; i++) {
      var input = inputs[i]
      var key = input.getAttribute(attr)
      var on = false
      if (input.type === 'checkbox') {
        on = selectedSet(answers, key).indexOf(String(input.value)) >= 0
      } else {
        on = String((answers && answers[key]) || '') === String(input.value)
      }
      input.checked = on
      var label = input.closest('.nrs-option, .nrs-check-option')
      if (label) label.classList.toggle('is-checked', on)
    }
  }

  function collectCheckboxValues(rootEl, itemId, answerAttr) {
    var attr = answerAttr || 'data-scale-answer'
    var list = []
    if (!rootEl) return list
    var inputs = rootEl.querySelectorAll('input[type="checkbox"][' + attr + '="' + itemId + '"]')
    for (var i = 0; i < inputs.length; i++) {
      if (inputs[i].checked) list.push(inputs[i].value)
    }
    return list
  }

  function toggleCheckboxAnswer(answers, itemId, value, checked) {
    var list = selectedSet(answers, itemId).slice()
    var idx = list.indexOf(String(value))
    if (checked && idx < 0) list.push(String(value))
    if (!checked && idx >= 0) list.splice(idx, 1)
    answers[itemId] = list
    return list
  }

  function replaceScorePanel(layoutEl, template, scored, answers, actionAttrs) {
    if (!layoutEl) return
    var oldPanel = layoutEl.querySelector('.screen-score-panel')
    if (!oldPanel) return
    var wrap = document.createElement('div')
    wrap.innerHTML = renderScorePanel(template, scored, answers, actionAttrs)
    if (wrap.firstChild) layoutEl.replaceChild(wrap.firstChild, oldPanel)
  }

  function pickOptionFromEvent(e, rootEl, answerAttr) {
    if (!rootEl || !rootEl.querySelector('.screen-form-layout')) return null
    var attr = answerAttr || 'data-scale-answer'
    var checkOpt = e.target.closest('.nrs-check-option')
    if (checkOpt) {
      var box = checkOpt.querySelector('input[type="checkbox"][' + attr + ']')
      if (!box) return null
      return {
        type: 'checkbox',
        itemId: box.getAttribute(attr),
        value: box.value,
        input: box,
        option: checkOpt,
      }
    }
    var opt = e.target.closest('.nrs-option')
    if (!opt) return null
    var radio = opt.querySelector('input[type="radio"][' + attr + ']')
    if (!radio) return null
    return {
      type: 'radio',
      itemId: radio.getAttribute(attr),
      value: radio.value,
      radio: radio,
      input: radio,
      option: opt,
    }
  }

  function leaveMessage(incomplete) {
    return incomplete
      ? '题目尚未录入完成，离开后当前填写内容将丢失，是否确认离开？'
      : '量表已填写但尚未提交，离开后当前填写内容将丢失，是否确认离开？'
  }

  /**
   * 离开填写页二次确认
   * @param {object} opts { incomplete, onConfirm, modalId }
   */
  function openLeaveConfirm(opts) {
    var o = opts || {}
    var modalId = o.modalId || 'scale-leave-confirm'
    var modal = document.getElementById(modalId)
    if (!modal) {
      modal = document.createElement('div')
      modal.id = modalId
      modal.className = 'hy-modal'
      modal.hidden = true
      document.body.appendChild(modal)
    }
    var closeIcon = global.hyIcon ? global.hyIcon('close', 16) : '×'
    modal.innerHTML =
      '<div class="hy-modal__dialog hy-modal__dialog--sm" role="dialog" aria-modal="true">' +
      '<div class="hy-modal__header"><h3 class="hy-modal__title">确认离开</h3>' +
      '<button type="button" class="hy-modal__close" data-confirm-cancel aria-label="关闭">' +
      closeIcon +
      '</button></div>' +
      '<div class="hy-modal__body"><p>' +
      (o.message || leaveMessage(!!o.incomplete)) +
      '</p></div>' +
      '<div class="hy-modal__footer">' +
      '<button type="button" class="hy-btn hy-btn--ghost" data-confirm-cancel>取消</button>' +
      '<button type="button" class="hy-btn hy-btn--primary" data-confirm-ok>确认离开</button>' +
      '</div></div>'
    modal.hidden = false
    modal.onclick = function (e) {
      if (e.target === modal || e.target.closest('[data-confirm-cancel]')) {
        modal.hidden = true
        return
      }
      if (e.target.closest('[data-confirm-ok]')) {
        modal.hidden = true
        if (o.onConfirm) o.onConfirm()
      }
    }
  }

  var TPL_NAME_MAX = 14
  var TPL_DESC_MAX = 36

  function ellipsisText(str, max) {
    var s = String(str == null ? '' : str).trim()
    if (!s) return ''
    if (s.length <= max) return s
    return s.slice(0, max) + '…'
  }

  function uniqueCategories(templates) {
    var map = {}
    var list = []
    ;(templates || []).forEach(function (t) {
      var c = t.category || ''
      if (!c || map[c]) return
      map[c] = true
      list.push({ label: c, value: c })
    })
    return list
  }

  function filterTemplates(templates, category, keyword) {
    var cat = (category || '').trim()
    var kw = (keyword || '').trim().toLowerCase()
    return (templates || []).filter(function (t) {
      if (cat && String(t.category || '') !== cat) return false
      if (!kw) return true
      var hay = [t.name, t.fullName, t.desc, t.category].join(' ').toLowerCase()
      return hay.indexOf(kw) >= 0
    })
  }

  function renderTplCards(list, pickAttr, emptyText) {
    if (!list || !list.length) {
      return '<div class="screen-tpl-empty">' + (emptyText || '未找到匹配的量表') + '</div>'
    }
    return list
      .map(function (t) {
        var nameFull = t.name || t.fullName || ''
        var descFull = t.desc || ''
        var nameShow = ellipsisText(nameFull, TPL_NAME_MAX)
        var descShow = ellipsisText(descFull, TPL_DESC_MAX)
        return (
          '<button type="button" class="screen-tpl-card" ' +
          (pickAttr || 'data-scale-pick') +
          '="' +
          escapeAttr(t.id) +
          '">' +
          '<div class="screen-tpl-card__top">' +
          '<strong class="screen-tpl-card__name" data-tip="' +
          escapeAttr(nameFull) +
          '">' +
          nameShow +
          '</strong>' +
          '<span class="hy-tag hy-tag--primary screen-tpl-card__type">' +
          escapeAttr(t.category || '') +
          '</span></div>' +
          '<p class="screen-tpl-card__desc">' +
          descShow +
          '</p></button>'
        )
      })
      .join('')
  }

  /**
   * 量表选择弹框（筛查 / 评估共用）
   * @param {object} opts
   * @param {string} opts.modalId
   * @param {string} opts.title
   * @param {Function} opts.getTemplates
   * @param {string} [opts.pickAttr]
   * @param {string} [opts.closeAttr]
   * @param {string} [opts.emptyText]
   * @param {Function} opts.onPick  function(templateId)
   */
  function openTplPicker(opts) {
    var o = opts || {}
    var modalId = o.modalId || 'scale-tpl-modal'
    var pickAttr = o.pickAttr || 'data-scale-pick'
    var closeAttr = o.closeAttr || 'data-scale-modal-close'
    var categoryId = modalId + '-category'
    var keywordId = modalId + '-keyword'
    var gridId = modalId + '-grid'
    var templates = typeof o.getTemplates === 'function' ? o.getTemplates() : []
    var categories = uniqueCategories(templates)
    var closeIcon = global.hyIcon ? global.hyIcon('close', 16) : '×'

    var modal = document.getElementById(modalId)
    if (!modal) {
      modal = document.createElement('div')
      modal.id = modalId
      modal.className = 'hy-modal'
      modal.hidden = true
      document.body.appendChild(modal)
      modal.addEventListener('click', function (e) {
        var cfg = modal._tplPicker || {}
        var closeA = cfg.closeAttr || 'data-scale-modal-close'
        var pickA = cfg.pickAttr || 'data-scale-pick'
        if (e.target === modal || e.target.closest('[' + closeA + ']')) {
          modal.hidden = true
          return
        }
        var pick = e.target.closest('[' + pickA + ']')
        if (pick) {
          modal.hidden = true
          if (cfg.onPick) cfg.onPick(pick.getAttribute(pickA))
        }
      })
      modal.addEventListener('input', function (e) {
        var cfg = modal._tplPicker || {}
        if (!cfg.keywordId || e.target.id !== cfg.keywordId) return
        refreshTplGrid(modal)
      })
      modal.addEventListener('change', function (e) {
        var cfg = modal._tplPicker || {}
        if (!cfg.categoryId) return
        if (e.target.id !== cfg.categoryId && !e.target.closest('#' + cfg.categoryId)) return
        refreshTplGrid(modal)
      })
    }

    modal._tplPicker = {
      getTemplates: o.getTemplates,
      onPick: o.onPick,
      pickAttr: pickAttr,
      closeAttr: closeAttr,
      emptyText: o.emptyText,
      categoryId: categoryId,
      keywordId: keywordId,
      gridId: gridId,
    }

    modal.innerHTML =
      '<div class="hy-modal__dialog" role="dialog" aria-modal="true">' +
      '<div class="hy-modal__header"><h3 class="hy-modal__title">' +
      (o.title || '选择量表') +
      '</h3>' +
      '<button type="button" class="hy-modal__close" ' +
      closeAttr +
      ' aria-label="关闭">' +
      closeIcon +
      '</button></div>' +
      '<div class="hy-modal__body">' +
      '<div class="screen-tpl-filters">' +
      '<div id="' +
      categoryId +
      '" class="screen-tpl-category" data-hy-select data-placeholder="量表类型" data-clearable="true" data-options="' +
      escapeAttr(JSON.stringify(categories)) +
      '"></div>' +
      '<label class="hy-input screen-tpl-search"><input id="' +
      keywordId +
      '" type="search" placeholder="搜索量表名称、描述关键字" /></label>' +
      '</div>' +
      '<div class="screen-tpl-grid" id="' +
      gridId +
      '">' +
      renderTplCards(templates, pickAttr, o.emptyText) +
      '</div></div>' +
      '<div class="hy-modal__footer"><button type="button" class="hy-btn hy-btn--ghost" ' +
      closeAttr +
      '>取消</button></div></div>'

    modal.hidden = false
    if (global.HyWidgets && global.HyWidgets.autoMount) {
      global.HyWidgets.autoMount(modal)
    }
    var kw = document.getElementById(keywordId)
    if (kw) kw.focus()
  }

  function refreshTplGrid(modal) {
    var cfg = modal && modal._tplPicker
    if (!cfg) return
    var grid = document.getElementById(cfg.gridId)
    var kwEl = document.getElementById(cfg.keywordId)
    if (!grid) return
    var category =
      global.HyWidgets && global.HyWidgets.getValue
        ? global.HyWidgets.getValue(cfg.categoryId)
        : ''
    var list = filterTemplates(
      typeof cfg.getTemplates === 'function' ? cfg.getTemplates() : [],
      category,
      kwEl ? kwEl.value : '',
    )
    grid.innerHTML = renderTplCards(list, cfg.pickAttr, cfg.emptyText)
  }

  global.ScaleFormUI = {
    refSourceHint: refSourceHint,
    formActionsHtml: formActionsHtml,
    renderQuestionBlocks: renderQuestionBlocks,
    renderScorePanel: renderScorePanel,
    renderConclusionRules: renderConclusionRules,
    renderToolbar: renderToolbar,
    renderFormPage: renderFormPage,
    syncOptions: syncOptions,
    replaceScorePanel: replaceScorePanel,
    pickOptionFromEvent: pickOptionFromEvent,
    collectCheckboxValues: collectCheckboxValues,
    toggleCheckboxAnswer: toggleCheckboxAnswer,
    openLeaveConfirm: openLeaveConfirm,
    leaveMessage: leaveMessage,
    openTplPicker: openTplPicker,
    filterTemplates: filterTemplates,
    renderTplCards: renderTplCards,
    TPL_NAME_MAX: TPL_NAME_MAX,
    TPL_DESC_MAX: TPL_DESC_MAX,
  }
})(window)
