/**
 * 患者详情 · 营养宣教
 * 列表/详情：左右分栏；新增：整页（对齐营养治疗开嘱）
 */
;(function (global) {
  var NEW_TYPES = [
    { type: 'edu', label: '营养宣教' },
    { type: 'exercise', label: '运动指导' },
    { type: 'recipe', label: '食谱推荐' },
    { type: 'exchange', label: '食谱推荐-食物交换份法' },
    { type: 'pagoda', label: '膳食宝塔' },
  ]

  var MEAL_OPTS = [
    { label: '早餐', value: '早餐' },
    { label: '早加', value: '早加' },
    { label: '午餐', value: '午餐' },
    { label: '午加', value: '午加' },
    { label: '晚餐', value: '晚餐' },
    { label: '晚加', value: '晚加' },
  ]

  var SMART_MEAL_SLOTS = ['早餐', '早加', '午餐', '午加', '晚餐', '晚加']
  var SMART_MEAL_RATIO_DEFAULT = {
    早餐: 25,
    早加: 7,
    午餐: 29,
    午加: 5,
    晚餐: 29,
    晚加: 5,
  }
  /** 餐次占比色：同色相青绿阶，由深到浅区分早→晚 */
  var SMART_MEAL_COLORS = ['#066649', '#0b7d5c', '#00a478', '#2bb892', '#5ec4a0', '#9ad9c4']
  var SMART_NUTRIENT_OPTS = ['低嘌呤', '低钾', '低钠', '低GI']
  var SMART_NUTRIENT_LIMITS = ['不限', '限制钠', '限制钾', '限制磷', '限制嘌呤']
  var SMART_FOOD_CATS = ['海鲜', '内脏', '坚果', '乳制品', '豆类', '粗粮', '红肉', '禽肉', '蛋类', '水果']

  function defaultSmartState() {
    return {
      days: 3,
      noRepeat: true,
      kcal: 1800,
      proteinRatio: 15,
      carbRatio: 60,
      fatRatio: 25,
      meals: SMART_MEAL_SLOTS.slice(),
      mealRatios: Object.assign({}, SMART_MEAL_RATIO_DEFAULT),
      nutrients: ['低GI'],
      nutrientLimit: '不限',
      avoidFoods: [],
      avoidCats: [],
      preferFoods: [],
      preferCats: [],
    }
  }

  var state = {
    mode: 'empty', // empty | detail | form
    recordId: '',
    formType: 'edu',
    menuOpen: false,
    // edu
    eduName: '',
    eduDesc: '',
    eduContent: '',
    eduDept: '营养科',
    // exercise
    exerciseItems: [],
    exerciseWeight: 60,
    exerciseTitle: '',
    exerciseDept: '营养科',
    exerciseTypeId: '',
    exerciseKw: '',
    // recipe
    recipeMode: 'edit', // edit | smart-panel
    classicId: '',
    recipeDay: 1,
    recipeDays: 3,
    recipePlan: null,
    recipeTitle: '',
    recipeDept: '营养科',
    recipeCatalogTab: '膳食', // 膳食 | 食品（对齐开膳食医嘱）
    recipeKw: '',
    recipeFilterMore: false,
    recipeFilters: {},
    recommendOpen: true,
    recommendKw: '',
    smartOpen: false,
    smart: defaultSmartState(),
    // exchange
    exchTitle: '',
    exchDept: '营养科',
    exchKcal: 1800,
    exchP: 15,
    exchF: 25,
    exchC: 60,
    exchPortions: null,
    exchMeals: null,
    // pagoda
    pagodaId: '',
    pagodaTitle: '',
    pagodaDept: '营养科',
    pagodaLevels: null,
    pagodaActiveLevel: 0,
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

  function panelFooter(btnsHtml) {
    return (
      '<div class="edu-form-footer"><div class="edu-form-footer__actions">' +
      btnsHtml +
      '</div></div>'
    )
  }

  function renderRecommendFloat(patient) {
    var list = global.EduMock.getRecommendations(patient, {
      formType: state.formType,
      keyword: state.recommendKw,
    })
    var cards =
      list.length === 0
        ? '<div class="thr-tpl-side-empty">暂无匹配推荐</div>'
        : list
            .map(function (r) {
              return (
                '<div class="thr-rec-card">' +
                '<div class="edu-rec-card__top"><strong>' +
                escapeHtml(r.name) +
                '</strong></div>' +
                '<p>' +
                escapeHtml(r.reason) +
                '</p>' +
                '<div class="thr-rec-card__ops">' +
                '<button type="button" class="hy-btn hy-btn--primary hy-btn--sm" data-edu-rec-apply="' +
                escapeAttr(r.kind + ':' + r.refId) +
                '">应用</button></div></div>'
              )
            })
            .join('')
    return (
      '<div class="thr-recommend-float' +
      (state.recommendOpen ? ' is-open' : '') +
      '">' +
      '<button type="button" class="thr-recommend-float__tab" data-edu-toggle-recommend>智能推荐</button>' +
      '<div class="thr-recommend-float__panel">' +
      '<div class="thr-recommend-float__head"><strong>智能推荐</strong>' +
      '<button type="button" class="hy-modal__close" data-edu-toggle-recommend aria-label="关闭">×</button></div>' +
      '<label class="hy-input thr-recommend__search"><input data-edu-rec-kw placeholder="搜索推荐模板" value="' +
      escapeAttr(state.recommendKw) +
      '" /></label>' +
      '<div class="edu-rec-list">' +
      cards +
      '</div></div></div>'
    )
  }

  /** 新建页标题行：左标题 + 右操作（对齐新建运动指导，默认按钮高度） */
  function renderFormToolbar(title, opsHtml) {
    return (
      '<div class="screen-toolbar edu-form-toolbar">' +
      '<div class="screen-toolbar__main"><div class="screen-title">' +
      escapeHtml(title) +
      '</div></div>' +
      (opsHtml
        ? '<div class="ops edu-form-toolbar__ops">' + opsHtml + '</div>'
        : '') +
      '</div>'
    )
  }

  function tplToolbarBtns(opts) {
    opts = opts || {}
    var html =
      '<button type="button" class="hy-btn hy-btn--secondary" ' +
      (opts.saveAttr || 'data-edu-save-tpl') +
      '>存为模板</button>' +
      '<button type="button" class="hy-btn hy-btn--' +
      (opts.importPrimary === false ? 'secondary' : 'primary') +
      '" ' +
      (opts.importAttr || 'data-edu-open-tpl') +
      '>引入模板</button>'
    if (opts.extraHtml) html += opts.extraHtml
    return html
  }

  function formShell(title, bodyHtml, patient) {
    return (
      '<div class="screen-form-page edu-form-page thr-order-page">' +
      renderFormToolbar(title) +
      '<div class="edu-form-body">' +
      bodyHtml +
      '</div>' +
      formActions() +
      (patient ? renderRecommendFloat(patient) : '') +
      '</div>'
    )
  }

  function pad2(n) {
    return n < 10 ? '0' + n : '' + n
  }

  function formatRecipeIsoDate(d) {
    return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate())
  }

  function formatRecipeTabDate(d) {
    return (
      String(d.getFullYear()).slice(2) +
      '-' +
      pad2(d.getMonth() + 1) +
      '-' +
      pad2(d.getDate())
    )
  }

  function addRecipeDaysIso(startIso, days) {
    var d = new Date(startIso)
    if (isNaN(d.getTime())) d = new Date()
    d.setHours(0, 0, 0, 0)
    d.setDate(d.getDate() + (Number(days) || 1) - 1)
    return formatRecipeIsoDate(d)
  }

  function recipeDaysBetween(startIso, endIso) {
    var a = new Date(startIso)
    var b = new Date(endIso)
    if (isNaN(a.getTime()) || isNaN(b.getTime())) return 1
    var diff = Math.round((b - a) / 86400000) + 1
    return diff > 0 ? diff : 1
  }

  function emptyRecipeDays(n, startIso) {
    var count = Math.max(1, Math.min(30, Number(n) || 1))
    var start = startIso ? new Date(startIso) : new Date()
    if (isNaN(start.getTime())) start = new Date()
    start.setHours(0, 0, 0, 0)
    var days = []
    for (var i = 0; i < count; i++) {
      var d = new Date(start.getTime() + i * 86400000)
      days.push({
        day: i + 1,
        dateKey: formatRecipeIsoDate(d),
        dateLabel: formatRecipeTabDate(d),
        items: [],
      })
    }
    return days
  }

  function resizeRecipePlan(dayCount, startIso) {
    var keep = (state.recipePlan || []).map(function (d) {
      return d.items || []
    })
    var next = emptyRecipeDays(dayCount, startIso)
    for (var i = 0; i < next.length && i < keep.length; i++) {
      next[i].items = keep[i]
    }
    state.recipePlan = next
    state.recipeDays = next.length
    state.recipeDay = next[0] ? next[0].day : 1
  }

  /** 为已有方案日补齐/重打日期标签（引入模板、快捷生成后） */
  function stampRecipePlanDates(plan, startIso) {
    var list = plan || []
    var start = startIso ? new Date(startIso) : new Date()
    if (isNaN(start.getTime())) start = new Date()
    start.setHours(0, 0, 0, 0)
    list.forEach(function (d, i) {
      var dt = new Date(start.getTime() + i * 86400000)
      d.day = i + 1
      d.dateKey = formatRecipeIsoDate(dt)
      d.dateLabel = formatRecipeTabDate(dt)
    })
    return list
  }

  function resetDraft() {
    state.mode = 'empty'
    state.recordId = ''
    state.formType = 'edu'
    state.menuOpen = false
    state.eduName = ''
    state.eduDesc = ''
    state.eduContent = ''
    state.eduDept = '营养科'
    state.exerciseItems = []
    state.exerciseWeight = 60
    state.exerciseTitle = ''
    state.exerciseDept = '营养科'
    state.exerciseTypeId = ''
    state.exerciseKw = ''
    state.recipeMode = 'edit'
    state.classicId = ''
    state.recipeDay = 1
    state.recipeDays = 3
    state.recipePlan = null
    state.recipeTitle = ''
    state.recipeDept = '营养科'
    state.recipeCatalogTab = '膳食'
    state.recipeKw = ''
    state.recipeFilterMore = false
    state.recipeFilters = {}
    state.recommendOpen = true
    state.recommendKw = ''
    state.smartOpen = false
    state.smart = defaultSmartState()
    state.exchTitle = ''
    state.exchDept = '营养科'
    state.exchKcal = 1800
    state.exchP = 15
    state.exchF = 25
    state.exchC = 60
    state.exchPortions = null
    state.exchMeals = null
    state.pagodaId = ''
    state.pagodaTitle = ''
    state.pagodaDept = '营养科'
    state.pagodaLevels = null
    state.pagodaActiveLevel = 0
  }

  function startNewForm(type, patient) {
    resetDraft()
    state.mode = 'form'
    state.formType = type || 'edu'
    if (type === 'edu') {
      state.eduDept = (patient && patient.dept) || '营养科'
    }
    if (type === 'exercise') {
      state.exerciseWeight = (patient && patient.weight) || 60
      state.exerciseDept = (patient && patient.dept) || '营养科'
      state.exerciseTitle = ''
      state.exerciseTypeId = ''
      state.exerciseKw = ''
      state.exerciseItems = []
    }
    if (type === 'recipe') {
      state.recipeTitle = ''
      state.recipeDept = (patient && patient.dept) || '营养科'
      state.recipeDays = 3
      state.recipePlan = emptyRecipeDays(3)
      state.recipeDay = 1
      state.recipeCatalogTab = '膳食'
      state.recipeKw = ''
      state.recipeFilterMore = false
      state.recipeFilters = {}
      state.smartOpen = false
    }
    if (type === 'exchange') {
      state.exchDept = (patient && patient.dept) || '营养科'
      state.exchTitle = ''
      state.exchPortions = null
      state.exchMeals = null
      if (patient && patient.id) applyExchangeFromNutritionSetting(patient.id, { silent: true })
    }
    if (type === 'pagoda') {
      var matched = global.EduMock.matchPagoda(patient)
      state.pagodaDept = (patient && patient.dept) || '营养科'
      state.pagodaId = matched ? matched.id : 'pg-resident'
      state.pagodaTitle = matched ? matched.name : '膳食宝塔方案'
      state.pagodaLevels = matched
        ? JSON.parse(JSON.stringify(matched.levels || []))
        : []
      state.pagodaActiveLevel = 0
    }
  }

  function openDetail(recordId) {
    state.mode = 'detail'
    state.recordId = recordId || ''
    state.menuOpen = false
    state.formType = 'edu'
    state.eduName = ''
    state.eduDesc = ''
    state.eduContent = ''
    state.exerciseItems = []
    state.recipePlan = null
    state.recipeDay = 1
    state.exchPortions = null
    state.exchMeals = null
    state.pagodaTitle = ''
    state.pagodaLevels = null
    state.pagodaActiveLevel = 0
  }

  function isFormEditing() {
    return state.mode === 'form'
  }

  function hasDraftContent() {
    if (!isFormEditing()) return false
    if (state.formType === 'edu') {
      return !!(
        String(state.eduName || '').trim() ||
        String(state.eduDesc || '').trim() ||
        String(state.eduContent || '').replace(/<[^>]+>/g, '').trim()
      )
    }
    if (state.formType === 'exercise') {
      return !!(
        String(state.exerciseTitle || '').trim() ||
        (state.exerciseItems && state.exerciseItems.length)
      )
    }
    if (state.formType === 'recipe') {
      return !!(
        String(state.recipeTitle || '').trim() ||
        (state.recipePlan || []).some(function (d) {
          return d.items && d.items.length
        })
      )
    }
    if (state.formType === 'exchange') {
      return !!(
        String(state.exchTitle || '').trim() ||
        (global.EduMock.hasExchangePlan && global.EduMock.hasExchangePlan(state.exchMeals))
      )
    }
    if (state.formType === 'pagoda') {
      return !!(
        String(state.pagodaTitle || '').trim() ||
        (state.pagodaLevels && state.pagodaLevels.length)
      )
    }
    return false
  }

  function isFormIncomplete() {
    if (!isFormEditing()) return false
    if (state.formType === 'edu') {
      return !(
        String(state.eduName || '').trim() &&
        String(state.eduContent || '').replace(/<[^>]+>/g, '').trim()
      )
    }
    if (state.formType === 'exercise') {
      return !(
        String(state.exerciseTitle || '').trim() &&
        state.exerciseItems &&
        state.exerciseItems.length
      )
    }
    if (state.formType === 'recipe') {
      var hasLines = (state.recipePlan || []).some(function (d) {
        return d.items && d.items.length
      })
      return !(String(state.recipeTitle || '').trim() && hasLines)
    }
    if (state.formType === 'exchange') {
      return !(global.EduMock.hasExchangePlan && global.EduMock.hasExchangePlan(state.exchMeals))
    }
    if (state.formType === 'pagoda') {
      return !(
        String(state.pagodaTitle || '').trim() &&
        state.pagodaLevels &&
        state.pagodaLevels.length
      )
    }
    return false
  }

  function discardForm() {
    resetDraft()
  }

  function openLeaveConfirm(onConfirm) {
    if (global.ScaleFormUI && global.ScaleFormUI.openLeaveConfirm) {
      global.ScaleFormUI.openLeaveConfirm({
        incomplete: isFormIncomplete(),
        modalId: 'edu-confirm-modal',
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

  function countText(s, max) {
    var n = String(s || '').length
    return n + '/' + max
  }

  function renderLeftList(patientId) {
    var records = global.EduMock.getRecords(patientId)
    var rows =
      records.length === 0
        ? '<div class="edu-list-empty">暂无宣教记录</div>'
        : records
            .map(function (r) {
              var active =
                state.mode !== 'form' && state.recordId === r.id ? ' is-active' : ''
              return (
                '<button type="button" class="edu-list-item' +
                active +
                '" data-edu-view="' +
                escapeAttr(r.id) +
                '">' +
                '<div class="edu-list-item__top">' +
                '<div class="edu-list-item__name" title="' +
                escapeAttr(r.title) +
                '">' +
                escapeHtml(r.title) +
                '</div>' +
                '<span class="edu-list-item__type edu-list-item__type--' +
                escapeAttr(r.type) +
                '">' +
                escapeHtml(global.EduMock.typeMeta(r.type).short) +
                '</span></div>' +
                '<div class="edu-list-item__meta">' +
                '<span>' +
                escapeHtml(r.createdAt || '-') +
                '</span></div></button>'
              )
            })
            .join('')

    var menu =
      '<div class="edu-dropdown">' +
      '<button type="button" class="hy-btn hy-btn--primary hy-btn--sm" data-edu-menu-toggle>新增 ▾</button>' +
      '<div class="edu-dropdown__menu"' +
      (state.menuOpen ? '' : ' hidden') +
      ' data-edu-menu>' +
      NEW_TYPES.map(function (t) {
        return (
          '<button type="button" data-edu-new="' +
          escapeAttr(t.type) +
          '">' +
          escapeHtml(t.label) +
          '</button>'
        )
      }).join('') +
      '</div></div>'

    return (
      '<aside class="edu-split__list">' +
      '<div class="edu-split__list-hd">' +
      '<div class="edu-split__list-title">宣教记录</div>' +
      menu +
      '</div>' +
      '<div class="edu-list-body">' +
      rows +
      '</div></aside>'
    )
  }

  function renderEmptyRight() {
    return (
      '<div class="edu-split__empty">' +
      '<p>暂无选中记录</p>' +
      '<button type="button" class="hy-btn hy-btn--primary" data-edu-new="edu">新增营养宣教</button>' +
      '</div>'
    )
  }

  function formActions() {
    return panelFooter(
      '<button type="button" class="hy-btn hy-btn--ghost" data-edu-back>返回</button>' +
        '<button type="button" class="hy-btn hy-btn--primary" data-edu-submit>确认</button>',
    )
  }

  function eduDeptOptionsJson() {
    return '[{"label":"营养科","value":"营养科"},{"label":"内科","value":"内科"},{"label":"外科","value":"外科"},{"label":"ICU","value":"ICU"},{"label":"内分泌科","value":"内分泌科"}]'
  }

  function renderEduSummaryPanel(opts) {
    opts = opts || {}
    return (
      '<aside class="screen-score-panel thr-side-panel">' +
      '<div class="screen-score-panel__label">宣教汇总</div>' +
      '<div class="screen-score-panel__body">' +
      '<div class="thr-summary-row thr-summary-row--stack"><em><span class="is-required">*</span>宣教名称</em>' +
      '<label class="hy-input hy-input--block"><input data-edu-name maxlength="50" value="' +
      escapeAttr(state.eduName) +
      '" placeholder="请输入宣教名称" /><span class="hy-input__suffix edu-input-count" data-edu-name-count>' +
      countText(state.eduName, 50) +
      '</span></label></div>' +
      '<div class="thr-summary-row thr-summary-row--stack"><em>宣教描述</em>' +
      '<div class="edu-desc-box">' +
      '<textarea class="hy-textarea edu-desc-box__ta" data-edu-desc maxlength="50" rows="4" placeholder="请输入宣教描述">' +
      escapeHtml(state.eduDesc) +
      '</textarea>' +
      '<span class="edu-input-count edu-desc-box__count" data-edu-desc-count>' +
      countText(state.eduDesc, 50) +
      '</span></div></div>' +
      '<div class="thr-summary-rows">' +
      '<div class="thr-summary-row"><em>开具人</em><span>' +
      escapeHtml(opts.operator || '李营养（demo）') +
      '</span></div>' +
      '<div class="thr-summary-row"><em>开具科室</em>' +
      '<div id="edu-edu-dept" data-hy-select data-clearable="false" data-filterable="false" data-placeholder="开具科室" data-value="' +
      escapeAttr(state.eduDept || '营养科') +
      '" data-options=\'' +
      eduDeptOptionsJson() +
      "'></div></div>" +
      '</div></div>' +
      '<div class="screen-form-actions">' +
      '<button type="button" class="hy-btn hy-btn--ghost" data-edu-back>返回</button>' +
      '<button type="button" class="hy-btn hy-btn--primary" data-edu-submit>确认</button>' +
      '</div></aside>'
    )
  }

  function renderEduForm(patient) {
    return (
      '<div class="screen-form-page edu-form-page thr-order-page edu-edu-page">' +
      renderFormToolbar('新建营养宣教') +
      '<div class="screen-form-layout">' +
      '<div class="screen-form-main thr-order__main">' +
      '<div class="edu-section-title"><span>宣教内容</span>' +
      '<div class="edu-field__ops">' +
      tplToolbarBtns({
        saveAttr: 'data-edu-save-tpl',
        importAttr: 'data-edu-open-tpl',
      }) +
      '</div></div>' +
      '<div class="edu-rte edu-rte--fill">' +
      '<div class="edu-rte__toolbar">' +
      '<button type="button" data-edu-cmd="bold" title="加粗">B</button>' +
      '<button type="button" data-edu-cmd="italic" title="斜体"><i>I</i></button>' +
      '<button type="button" data-edu-cmd="insertUnorderedList" title="无序列表">•</button>' +
      '<button type="button" data-edu-cmd="insertOrderedList" title="有序列表">1.</button>' +
      '<button type="button" data-edu-insert-img title="插入图片">图</button>' +
      '</div>' +
      '<div class="edu-rte__body" data-edu-content contenteditable="true">' +
      (state.eduContent || '') +
      '</div></div></div>' +
      renderEduSummaryPanel({ operator: '李营养（demo）' }) +
      '</div>' +
      (patient ? renderRecommendFloat(patient) : '') +
      '</div>'
    )
  }

  var EX_FREQ_OPTS = [
    { label: '每天', value: 'day' },
    { label: '每周', value: 'week' },
    { label: '每月', value: 'month' },
  ]

  function exerciseFreqOptionsJson() {
    return escapeAttr(JSON.stringify(EX_FREQ_OPTS))
  }

  function exercisePeriodLabel(period) {
    if (global.EduMock.freqPeriodLabel) return global.EduMock.freqPeriodLabel(period)
    if (period === 'day') return '每天'
    if (period === 'month') return '每月'
    return '每周'
  }

  function exerciseSessionKcal(it) {
    var min = Number(it.durationMin != null ? it.durationMin : it.duration) || 0
    return global.EduMock.calcExerciseKcal(it.met, min, state.exerciseWeight || 60)
  }

  /** 方案 A：Σ(单次消耗 × 次数)，按各行自身周期合计 */
  function exerciseTotalKcal() {
    return (state.exerciseItems || []).reduce(function (sum, it) {
      var once = Number(it.kcal) || exerciseSessionKcal(it)
      var n = Math.max(1, Number(it.freqCount) || 1)
      return sum + once * n
    }, 0)
  }

  function recomputeExerciseKcals() {
    ;(state.exerciseItems || []).forEach(function (it) {
      if (it.durationMin == null && it.duration != null) it.durationMin = it.duration
      it.duration = it.durationMin
      it.kcal = exerciseSessionKcal(it)
    })
  }

  function normalizeExerciseItem(it) {
    var lib = it.exerciseId && global.EduMock.getExerciseById
      ? global.EduMock.getExerciseById(it.exerciseId)
      : null
    var hasFreq = it.freqPeriod != null || it.freqCount != null
    var hasDur = it.durationMin != null || it.duration != null
    var durationMin = hasDur
      ? Number(it.durationMin != null ? it.durationMin : it.duration) || 30
      : (lib && lib.durationMin) || 30
    var freqPeriod = hasFreq
      ? it.freqPeriod || 'week'
      : (lib && lib.freqPeriod) || 'week'
    var freqCount = hasFreq
      ? Math.max(1, Number(it.freqCount) || 1)
      : Math.max(1, (lib && lib.freqCount) || 3)
    return {
      exerciseId: it.exerciseId,
      name: it.name || (lib && lib.name) || '',
      met: it.met != null ? it.met : (lib && lib.met) || 3,
      typeId: it.typeId || (lib && lib.typeId) || '',
      typeName: it.typeName || (lib && lib.typeName) || '',
      freqPeriod: freqPeriod,
      freqCount: freqCount,
      durationMin: durationMin,
      duration: durationMin,
      freq: it.freq || '',
      kcal: 0,
    }
  }

  function exerciseCatalogTypeOptions() {
    return (global.EduMock.getExerciseTypes() || []).map(function (t) {
      return { label: t.name, value: t.id }
    })
  }

  function renderExerciseWorkspace() {
    var typeId = state.exerciseTypeId || ''
    var catalog = global.EduMock.searchExerciseLib({
      typeId: typeId,
      keyword: '',
    })
    var freqOptsJson = exerciseFreqOptionsJson()
    var catalogRows =
      catalog.length === 0
        ? '<div class="thr-diet-catalog__empty">无匹配运动项目</div>'
        : catalog
            .map(function (d) {
              return (
                '<div class="thr-diet-catalog__item">' +
                '<span class="thr-diet-catalog__name">' +
                escapeHtml(d.name) +
                '<em class="edu-ex-met">MET ' +
                escapeHtml(d.met) +
                '</em></span>' +
                '<button type="button" class="hy-btn hy-btn--primary hy-btn--icon hy-btn--sm" data-ex-add="' +
                escapeAttr(d.id) +
                '" aria-label="添加' +
                escapeAttr(d.name) +
                '">' +
                (global.hyIcon ? global.hyIcon('plus', 14) : '+') +
                '</button></div>'
              )
            })
            .join('')

    var rowsHtml =
      !(state.exerciseItems || []).length
        ? ''
        : state.exerciseItems
            .map(function (it, idx) {
              return (
                '<tr>' +
                '<td class="edu-ex-td-name" data-tip="' +
                escapeAttr(it.name || '') +
                '">' +
                escapeHtml(it.name) +
                '</td>' +
                '<td class="is-num edu-ex-td-met">' +
                escapeHtml(it.met) +
                '</td>' +
                '<td class="edu-ex-td-freq"><div id="edu-ex-row-freq-' +
                idx +
                '" data-hy-select data-clearable="false" data-filterable="false" data-ex-row-freq="' +
                idx +
                '" data-placeholder="频次" data-value="' +
                escapeAttr(it.freqPeriod || 'week') +
                '" data-options="' +
                freqOptsJson +
                '"></div></td>' +
                '<td class="edu-ex-td-count"><label class="hy-input hy-input--block"><input type="number" min="1" max="31" data-ex-count="' +
                idx +
                '" value="' +
                escapeAttr(it.freqCount || 3) +
                '" /><span class="hy-input__suffix">次</span></label></td>' +
                '<td class="edu-ex-td-dur"><label class="hy-input hy-input--block"><input type="number" min="1" data-ex-dur="' +
                idx +
                '" value="' +
                escapeAttr(it.durationMin != null ? it.durationMin : it.duration || 30) +
                '" /><span class="hy-input__suffix">min</span></label></td>' +
                '<td class="is-num edu-ex-td-kcal">' +
                escapeHtml(it.kcal) +
                '</td>' +
                '<td class="edu-ex-td-ops"><button type="button" class="hy-btn hy-btn--link hy-btn--danger hy-btn--sm" data-ex-remove="' +
                idx +
                '">移除</button></td></tr>'
              )
            })
            .join('')

    var tableInner =
      !(state.exerciseItems || []).length
        ? '<div class="thr-order-empty"><p>从左侧选择运动项目加入方案</p></div>'
        : '<div class="hy-table-wrap thr-diet-table-wrap">' +
          '<table class="hy-table hy-table--sticky-ends edu-ex-table"><thead><tr>' +
          '<th class="edu-ex-col-name">运动项目</th>' +
          '<th class="edu-ex-col-met is-num">MET</th>' +
          '<th class="edu-ex-col-freq">频次</th>' +
          '<th class="edu-ex-col-count">次数</th>' +
          '<th class="edu-ex-col-dur">min/次</th>' +
          '<th class="edu-ex-col-kcal is-num">单次消耗</th>' +
          '<th class="edu-ex-col-ops">操作</th>' +
          '</tr></thead><tbody>' +
          rowsHtml +
          '</tbody></table></div>'

    return (
      '<div class="thr-diet-workspace edu-ex-workspace">' +
      '<aside class="thr-diet-catalog edu-ex-catalog">' +
      '<div class="thr-diet-catalog__list">' +
      catalogRows +
      '</div></aside>' +
      '<div class="thr-diet-main">' +
      tableInner +
      '</div></div>'
    )
  }

  function renderExerciseSummaryPanel() {
    return (
      '<aside class="screen-score-panel thr-side-panel">' +
      '<div class="screen-score-panel__label">运动汇总</div>' +
      '<div class="screen-score-panel__body">' +
      '<div class="thr-summary-row thr-summary-row--stack"><em><span class="is-required">*</span>方案名称</em>' +
      '<label class="hy-input hy-input--block"><input data-ex-title maxlength="50" value="' +
      escapeAttr(state.exerciseTitle) +
      '" placeholder="请输入方案名称" /><span class="hy-input__suffix edu-input-count" data-ex-title-count>' +
      countText(state.exerciseTitle, 50) +
      '</span></label></div>' +
      '<div class="thr-summary-row thr-summary-row--stack"><em>体重</em>' +
      '<label class="hy-input hy-input--block"><input type="number" min="1" step="0.1" data-ex-weight value="' +
      escapeAttr(state.exerciseWeight) +
      '" /><span class="hy-input__suffix">kg</span></label></div>' +
      '<div class="thr-summary-rows">' +
      '<div class="thr-summary-row"><em>运动项目数</em><span>' +
      (state.exerciseItems || []).length +
      ' 项</span></div>' +
      '<div class="thr-summary-row"><em>运动消耗总量</em><span class="edu-ex-total-kcal"><b>' +
      exerciseTotalKcal() +
      '</b> kcal</span></div>' +
      '<div class="thr-summary-row"><em>开具人</em><span>李营养（demo）</span></div>' +
      '<div class="thr-summary-row"><em>开具科室</em>' +
      '<div id="edu-ex-dept" data-hy-select data-clearable="false" data-filterable="false" data-placeholder="开具科室" data-value="' +
      escapeAttr(state.exerciseDept || '营养科') +
      '" data-options=\'' +
      eduDeptOptionsJson() +
      "'></div></div>" +
      '</div></div>' +
      '<div class="screen-form-actions">' +
      '<button type="button" class="hy-btn hy-btn--ghost" data-edu-back>返回</button>' +
      '<button type="button" class="hy-btn hy-btn--primary" data-edu-submit>确认</button>' +
      '</div></aside>'
    )
  }

  function renderExerciseForm(patient) {
    recomputeExerciseKcals()
    return (
      '<div class="screen-form-page thr-order-page thr-diet-page edu-exercise-page">' +
      renderFormToolbar('新建运动指导') +
      '<div class="screen-form-layout">' +
      '<div class="thr-order__chrome">' +
      '<div class="thr-order__tools">' +
      '<div id="edu-ex-catalog-type" data-hy-select data-clearable="true" data-filterable="true" data-placeholder="运动类型" data-value="' +
      escapeAttr(state.exerciseTypeId) +
      '" data-options="' +
      escapeAttr(JSON.stringify(exerciseCatalogTypeOptions())) +
      '" style="width:200px"></div>' +
      '<div class="thr-order__tools-right">' +
      tplToolbarBtns({
        saveAttr: 'data-ex-save-tpl',
        importAttr: 'data-ex-open-tpl',
      }) +
      '</div></div></div>' +
      '<div class="screen-form-main thr-order__main">' +
      '<div class="thr-order__scroll">' +
      renderExerciseWorkspace() +
      '</div></div>' +
      renderExerciseSummaryPanel() +
      '</div>' +
      (patient ? renderRecommendFloat(patient) : '') +
      '</div>'
    )
  }

  function activeRecipeDay() {
    if (!state.recipePlan || !state.recipePlan.length) return { day: 1, items: [] }
    return (
      state.recipePlan.find(function (d) {
        return d.day === state.recipeDay
      }) || state.recipePlan[0]
    )
  }

  function dishToRecipeItem(dish, meal) {
    var ings = (dish.ingredients || [])
      .map(function (x) {
        return x.name + (x.amountG != null ? x.amountG + 'g' : '')
      })
      .join('、')
    var n = dish.nutrients || {}
    return {
      dishId: dish.id,
      meal: meal || (dish.mealTags && dish.mealTags[0]) || '午餐',
      dish: dish.name,
      kind: dish.kind || '膳食',
      unit: dish.unit || '份',
      food: ings || dish.name,
      amount: '1' + (dish.unit || '份'),
      qty: 1,
      energy: Math.round(n.energy || 0),
      protein: +(n.protein || 0).toFixed(1),
      fat: +(n.fat || 0).toFixed(1),
      carb: +(n.carb || 0).toFixed(1),
    }
  }

  function recipeCatalogList() {
    var list = global.EduMock.searchRecipeCatalog({
      tab: state.recipeCatalogTab,
      keyword: state.recipeKw,
    })
    var f = state.recipeFilters || {}
    var keys = [
      'category',
      'meal',
      'dishType',
      'nutritionTrait',
      'dietCrowd',
      'taste',
      'cuisine',
      'dietType',
      'cookMethod',
    ]
    var hasFilter = keys.some(function (k) {
      return !!f[k]
    })
    if (!hasFilter) return list
    return list.filter(function (d) {
      if (f.category && d.category !== f.category) return false
      if (f.meal && (d.mealTags || []).indexOf(f.meal) < 0 && d.meal !== f.meal) return false
      if (f.dishType && d.dishType !== f.dishType) return false
      if (f.nutritionTrait && (d.nutritionTraits || []).indexOf(f.nutritionTrait) < 0) return false
      if (f.dietCrowd && (d.dietCrowd || []).indexOf(f.dietCrowd) < 0) return false
      if (f.taste && d.taste !== f.taste) return false
      if (f.cuisine && d.cuisine !== f.cuisine) return false
      if (f.dietType && d.dietType !== f.dietType) return false
      if (f.cookMethod && d.cookMethod !== f.cookMethod) return false
      return true
    })
  }

  function recipeItemCount() {
    return (state.recipePlan || []).reduce(function (n, d) {
      return n + ((d.items && d.items.length) || 0)
    }, 0)
  }

  /** 当日食谱 → TherapyMock 营养素结构（对齐开嘱分析） */
  function recipeDayIntakeFull() {
    var day = global.EduMock.sumPlanNutrients([activeRecipeDay()])
    var n =
      global.TherapyMock && global.TherapyMock.emptyNutrients
        ? global.TherapyMock.emptyNutrients()
        : { energy: 0, protein: 0, fat: 0, carb: 0 }
    n.energy = day.energy
    n.protein = day.protein
    n.fat = day.fat
    n.carb = day.carb
    return n
  }

  function recipeMealEnergyMap() {
    var map = {
      早餐: 0,
      早加: 0,
      午餐: 0,
      午加: 0,
      晚餐: 0,
      晚加: 0,
      随医嘱: 0,
    }
    var day = activeRecipeDay()
    ;(day.items || []).forEach(function (it) {
      var m = it.meal || '午餐'
      if (map[m] == null) map[m] = 0
      map[m] += Number(it.energy) || 0
    })
    return map
  }

  function recipeTargets(patientId) {
    if (patientId && global.TherapyMock && global.TherapyMock.getActiveSetting) {
      var setting = global.TherapyMock.getActiveSetting(patientId)
      if (setting && setting.targets && Number(setting.targets.energy) > 0) {
        return setting.targets
      }
    }
    return { energy: 1800, protein: 70, fat: 60, carb: 250 }
  }

  function renderRecipeNutriBlock(patient) {
    var intake = recipeDayIntakeFull()
    var targets = recipeTargets(patient && patient.id)
    if (
      global.PatientTherapyUI &&
      typeof global.PatientTherapyUI.renderNutriCompareBlock === 'function'
    ) {
      return global.PatientTherapyUI.renderNutriCompareBlock(intake, targets).replace(
        'data-thr-open-analysis',
        'data-recipe-analysis',
      )
    }
    return (
      '<div class="thr-nutri-block">' +
      '<div class="thr-nutri-block__head">' +
      '<div class="thr-energy__title">营养素对照</div>' +
      '<button type="button" class="hy-btn hy-btn--primary hy-btn--sm" data-recipe-analysis>营养素分析</button>' +
      '</div>' +
      '<div class="thr-nutri-cards"></div></div>'
    )
  }

  function openRecipeAnalysis(patient) {
    if (!global.PatientTherapyUI || !global.PatientTherapyUI.openNutrientAnalysis) {
      toast('营养分析组件未加载', 'warning')
      return
    }
    global.PatientTherapyUI.openNutrientAnalysis(patient, {
      fromOrder: true,
      override: {
        channel: 'diet',
        mergeDraft: true,
        getDraftIntake: recipeDayIntakeFull,
        getDraftMealMap: recipeMealEnergyMap,
        getHasDraft: function () {
          return !!(activeRecipeDay().items && activeRecipeDay().items.length)
        },
      },
    })
  }

  function renderRecipeSummaryPanel(opts) {
    opts = opts || {}
    var readonly = !!opts.readonly
    var itemCount = opts.itemCount != null ? opts.itemCount : recipeItemCount()
    var dayCount = opts.dayCount != null ? opts.dayCount : (state.recipePlan || []).length
    var title = opts.title != null ? opts.title : state.recipeTitle
    var actions = readonly
      ? '<button type="button" class="hy-btn hy-btn--ghost" data-edu-back>返回</button>' +
        '<button type="button" class="hy-btn hy-btn--secondary" data-edu-print>打印</button>' +
        '<button type="button" class="hy-btn hy-btn--ghost" data-edu-delete="' +
        escapeAttr(opts.recordId || '') +
        '">删除</button>'
      : '<button type="button" class="hy-btn hy-btn--ghost" data-edu-back>返回</button>' +
        '<button type="button" class="hy-btn hy-btn--primary" data-edu-submit>确认</button>'
    return (
      '<aside class="screen-score-panel thr-side-panel">' +
      '<div class="screen-score-panel__label">食谱汇总</div>' +
      '<div class="screen-score-panel__body">' +
      (readonly
        ? ''
        : '<div class="thr-summary-row thr-summary-row--stack"><em><span class="is-required">*</span>食谱名称</em>' +
          '<label class="hy-input hy-input--block"><input data-recipe-title maxlength="50" value="' +
          escapeAttr(title) +
          '" placeholder="请输入食谱名称" /></label></div>') +
      '<div class="thr-summary-rows">' +
      '<div class="thr-summary-row"><em>菜品总数</em><span>' +
      itemCount +
      ' 种</span></div>' +
      '<div class="thr-summary-row"><em>方案天数</em><span>' +
      dayCount +
      ' 天</span></div>' +
      '<div class="thr-summary-row"><em>开具人</em><span>' +
      escapeHtml(opts.operator || '李营养（demo）') +
      '</span></div>' +
      (readonly
        ? '<div class="thr-summary-row"><em>开具科室</em><span>' +
          escapeHtml(opts.dept || state.recipeDept || '营养科') +
          '</span></div>'
        : '<div class="thr-summary-row"><em>开具科室</em>' +
          '<div id="edu-recipe-dept" data-hy-select data-clearable="false" data-filterable="false" data-placeholder="开具科室" data-value="' +
          escapeAttr(state.recipeDept || '营养科') +
          '" data-options=\'[{"label":"营养科","value":"营养科"},{"label":"内科","value":"内科"},{"label":"外科","value":"外科"},{"label":"ICU","value":"ICU"},{"label":"内分泌科","value":"内分泌科"}]\'></div></div>') +
      '</div></div>' +
      '<div class="screen-form-actions">' +
      actions +
      '</div></aside>'
    )
  }

  function renderRecipeDayTabs() {
    return (state.recipePlan || [])
      .map(function (d) {
        return (
          '<button type="button"' +
          (d.day === state.recipeDay ? ' class="is-active"' : '') +
          ' data-recipe-day="' +
          d.day +
          '">第' +
          escapeHtml(String(d.day)) +
          '日</button>'
        )
      })
      .join('')
  }

  function openRecipePlanModal(rerender) {
    syncSmartFromDom(document.getElementById('tab-body'))
    var plan = state.recipePlan || []
    var dayCount = plan.length || state.recipeDays || 1
    var startKey =
      (plan[0] && plan[0].dateKey) || formatRecipeIsoDate(new Date())

    var box = document.getElementById('edu-recipe-plan-modal')
    if (!box) {
      box = document.createElement('div')
      box.id = 'edu-recipe-plan-modal'
      box.className = 'hy-modal thr-modal'
      document.body.appendChild(box)
    }

    function close() {
      box.hidden = true
      box.innerHTML = ''
    }

    box.hidden = false
    box.innerHTML =
      '<div class="hy-modal__dialog hy-modal__dialog--sm" role="dialog" aria-modal="true">' +
      '<div class="hy-modal__header"><h3 class="hy-modal__title">调整方案</h3>' +
      '<button type="button" class="hy-modal__close" data-recipe-plan-close aria-label="关闭">×</button></div>' +
      '<div class="hy-modal__body thr-diet-date-body">' +
      '<div class="hy-field">' +
      '<span class="hy-field__label"><span class="is-required">*</span>方案天数</span>' +
      '<label class="hy-input hy-input--block">' +
      '<input id="edu-recipe-plan-days" type="number" min="1" max="30" value="' +
      dayCount +
      '" />' +
      '<span class="hy-input__suffix">天</span></label></div>' +
      '</div>' +
      '<div class="hy-modal__footer">' +
      '<button type="button" class="hy-btn hy-btn--ghost" data-recipe-plan-close>取消</button>' +
      '<button type="button" class="hy-btn hy-btn--primary" data-recipe-plan-ok>确定</button>' +
      '</div></div>'

    var daysInput = document.getElementById('edu-recipe-plan-days')
    if (daysInput) {
      daysInput.focus()
      daysInput.select()
    }

    box.onclick = function (e) {
      if (e.target === box || e.target.closest('[data-recipe-plan-close]')) {
        close()
        return
      }
      if (e.target.closest('[data-recipe-plan-ok]')) {
        var n = Math.max(
          1,
          Math.min(30, Number(daysInput && daysInput.value) || 1),
        )
        resizeRecipePlan(n, startKey)
        toast('已调整为 ' + (state.recipeDays || n) + ' 天方案')
        close()
        if (rerender) rerender()
      }
    }
  }

  function renderRecipeWorkspace(opts) {
    opts = opts || {}
    var readonly = !!opts.readonly
    var day = activeRecipeDay()
    var mealOptsJson = escapeAttr(JSON.stringify(MEAL_OPTS))
    var catalog = readonly ? [] : recipeCatalogList()
    var catalogRows =
      catalog.length === 0
        ? '<div class="thr-diet-catalog__empty">无匹配商品</div>'
        : catalog
            .map(function (d) {
              return (
                '<div class="thr-diet-catalog__item">' +
                '<span class="thr-diet-catalog__name">' +
                escapeHtml(d.name) +
                '</span>' +
                '<button type="button" class="hy-btn hy-btn--primary hy-btn--icon hy-btn--sm" data-recipe-add="' +
                escapeAttr(d.id) +
                '" aria-label="添加' +
                escapeAttr(d.name) +
                '">' +
                (global.hyIcon ? global.hyIcon('plus', 14) : '+') +
                '</button></div>'
              )
            })
            .join('')

    var rowsHtml =
      !(day.items || []).length
        ? ''
        : day.items
            .map(function (it, idx) {
              var kind = it.kind || '膳食'
              var unit = it.unit || (String(it.amount || '').replace(/[\d.]+/, '') || '份')
              var mealCell = readonly
                ? '<td>' + escapeHtml(it.meal) + '</td>'
                : '<td class="thr-diet-td-meal"><div id="edu-recipe-meal-' +
                  idx +
                  '" class="thr-diet-cell-select" data-hy-select data-clearable="false" data-filterable="false" data-recipe-meal="' +
                  idx +
                  '" data-value="' +
                  escapeAttr(it.meal) +
                  '" data-options="' +
                  mealOptsJson +
                  '"></div></td>'
              var qtyCell = readonly
                ? '<td class="thr-diet-num">' + escapeHtml(it.qty != null ? it.qty : 1) + '</td>'
                : '<td class="thr-diet-td-qty"><label class="hy-input thr-diet-qty"><input type="number" min="0.5" step="0.5" data-recipe-qty="' +
                  idx +
                  '" value="' +
                  escapeAttr(it.qty != null ? it.qty : 1) +
                  '" /></label></td>'
              var opsCell = readonly
                ? ''
                : '<td><div class="action-cell">' +
                  '<button type="button" class="hy-btn hy-btn--link hy-btn--sm" data-recipe-dup="' +
                  idx +
                  '">添加</button>' +
                  '<button type="button" class="hy-btn hy-btn--link hy-btn--sm" data-recipe-swap="' +
                  idx +
                  '">快捷换菜</button>' +
                  '<button type="button" class="hy-btn hy-btn--link hy-btn--danger hy-btn--sm" data-recipe-remove="' +
                  idx +
                  '">删除</button></div></td>'
              return (
                '<tr>' +
                mealCell +
                '<td><span class="hy-tag">' +
                escapeHtml(kind) +
                '</span></td>' +
                '<td class="thr-diet-td-name"><div class="thr-diet-namecell"><span class="thr-diet-namecell__text">' +
                escapeHtml(it.dish) +
                '</span></div></td>' +
                qtyCell +
                '<td class="tx-muted">' +
                escapeHtml(unit) +
                '</td>' +
                '<td class="thr-diet-ing" data-tip="' +
                escapeAttr(it.food || '') +
                '">' +
                escapeHtml(it.food || '-') +
                '</td>' +
                '<td class="thr-diet-num">' +
                escapeHtml(it.energy) +
                '</td>' +
                '<td class="thr-diet-num">' +
                escapeHtml(it.protein) +
                '</td>' +
                '<td class="thr-diet-num">' +
                escapeHtml(it.fat) +
                '</td>' +
                '<td class="thr-diet-num">' +
                escapeHtml(it.carb) +
                '</td>' +
                opsCell +
                '</tr>'
              )
            })
            .join('')

    var colCount = readonly ? 10 : 11
    var tableInner =
      !(day.items || []).length
        ? '<div class="thr-order-empty"><p>' +
          (readonly ? '暂无食谱明细' : '从左侧选择菜品/食品加入当日方案') +
          '</p></div>'
        : '<div class="hy-table-wrap thr-diet-table-wrap">' +
          '<table class="hy-table hy-table--sticky-ends"><thead><tr>' +
          '<th class="thr-diet-col-meal">餐次</th>' +
          '<th class="thr-diet-col-kind">分类</th>' +
          '<th class="thr-diet-col-name">品名</th>' +
          '<th class="thr-diet-col-qty">数量</th>' +
          '<th class="thr-diet-col-unit">规格</th>' +
          '<th class="thr-diet-col-ing">食材说明</th>' +
          '<th class="thr-diet-col-num">热量(kcal)</th>' +
          '<th class="thr-diet-col-num">蛋白质(g)</th>' +
          '<th class="thr-diet-col-num">脂肪(g)</th>' +
          '<th class="thr-diet-col-num">碳水化合物(g)</th>' +
          (readonly ? '' : '<th class="thr-diet-col-ops">操作</th>') +
          '</tr></thead><tbody>' +
          (rowsHtml ||
            '<tr><td colspan="' +
              colCount +
              '" class="screen-empty">暂无明细</td></tr>') +
          '</tbody></table></div>'

    var catalogBlock = readonly
      ? ''
      : '<aside class="thr-diet-catalog">' +
        '<div class="hy-tabs thr-diet-catalog__tabs">' +
        '<button type="button" data-recipe-cat="膳食"' +
        (state.recipeCatalogTab === '膳食' ? ' class="is-active"' : '') +
        '>膳食</button>' +
        '<button type="button" data-recipe-cat="食品"' +
        (state.recipeCatalogTab === '食品' ? ' class="is-active"' : '') +
        '>食品</button></div>' +
        '<div class="thr-diet-catalog__list">' +
        catalogRows +
        '</div></aside>'

    return (
      '<div class="thr-diet-workspace' +
      (readonly ? ' thr-diet-workspace--readonly' : '') +
      '">' +
      catalogBlock +
      '<div class="thr-diet-main">' +
      '<div class="thr-diet-daybar"><div class="hy-tabs thr-diet-daytabs">' +
      renderRecipeDayTabs() +
      '</div></div>' +
      tableInner +
      '</div></div>'
    )
  }

  function sumSmartMealRatios(meals, ratios) {
    return (meals || []).reduce(function (s, m) {
      return s + (Number(ratios && ratios[m]) || 0)
    }, 0)
  }

  /** 仅补齐缺省值，不强制归一（供手动调整） */
  function ensureSmartMealRatios(meals, ratios) {
    var out = Object.assign({}, ratios || {})
    ;(meals || []).forEach(function (m) {
      if (out[m] == null || out[m] === '') {
        out[m] = SMART_MEAL_RATIO_DEFAULT[m] != null ? SMART_MEAL_RATIO_DEFAULT[m] : 0
      } else {
        out[m] = Math.max(0, Number(out[m]) || 0)
      }
    })
    return out
  }

  /** 按权重归一到 100%（勾选餐次变化时用） */
  function normalizeSmartMealRatios(meals, ratios) {
    var selected = (meals || []).filter(Boolean)
    if (!selected.length) return Object.assign({}, ratios || {})
    var src = ratios || {}
    var sum = 0
    selected.forEach(function (m) {
      sum += Number(src[m]) || Number(SMART_MEAL_RATIO_DEFAULT[m]) || 0
    })
    var out = Object.assign({}, src)
    if (!(sum > 0)) {
      var eq = Math.round(1000 / selected.length) / 10
      selected.forEach(function (m, i) {
        out[m] =
          i === selected.length - 1
            ? Math.round((100 - eq * (selected.length - 1)) * 10) / 10
            : eq
      })
      return out
    }
    var acc = 0
    selected.forEach(function (m, i) {
      var raw = Number(src[m]) || Number(SMART_MEAL_RATIO_DEFAULT[m]) || 0
      if (i === selected.length - 1) {
        out[m] = Math.round((100 - acc) * 10) / 10
      } else {
        out[m] = Math.round((raw / sum) * 1000) / 10
        acc += out[m]
      }
    })
    return out
  }

  function applySmartFromNutritionSetting(patientId, opts) {
    opts = opts || {}
    var silent = !!opts.silent
    if (!patientId || !global.TherapyMock || !global.TherapyMock.getActiveSetting) {
      if (!silent) toast('暂无营养设定数据', 'warning')
      return false
    }
    var setting = global.TherapyMock.getActiveSetting(patientId)
    if (!setting || !setting.targets) {
      if (!silent) toast('暂无生效中的营养设定', 'warning')
      return false
    }
    var t = setting.targets
    state.smart.kcal = Math.round(Number(t.energy) || state.smart.kcal || 1800)
    state.smart.proteinRatio = Number(t.proteinRatio) || state.smart.proteinRatio
    state.smart.fatRatio = Number(t.fatRatio) || state.smart.fatRatio
    state.smart.carbRatio = Number(t.carbRatio) || state.smart.carbRatio
    var sum =
      Number(state.smart.proteinRatio) + Number(state.smart.fatRatio) + Number(state.smart.carbRatio)
    if (Math.abs(sum - 100) > 1) {
      state.smart.carbRatio = Math.round((100 - state.smart.proteinRatio - state.smart.fatRatio) * 10) / 10
    }
    return true
  }

  function renderSmartMealChecks() {
    var selected = state.smart.meals || []
    return SMART_MEAL_SLOTS.map(function (m) {
      var on = selected.indexOf(m) >= 0
      return (
        '<label class="hy-checkbox"><input type="checkbox" data-smart-meal value="' +
        escapeAttr(m) +
        '"' +
        (on ? ' checked' : '') +
        ' /><span class="hy-checkbox__box"></span><span>' +
        escapeHtml(m) +
        '</span></label>'
      )
    }).join('')
  }

  function renderSmartMealRatioBar() {
    var meals = state.smart.meals || []
    var ratios = ensureSmartMealRatios(meals, state.smart.mealRatios)
    state.smart.mealRatios = Object.assign({}, state.smart.mealRatios, ratios)
    if (!meals.length) {
      return '<div class="edu-smart-meal-bar edu-smart-meal-bar--empty">请先勾选餐次</div>'
    }
    var sum = Math.round(sumSmartMealRatios(meals, ratios) * 10) / 10
    var sumOk = Math.abs(sum - 100) <= 1
    var segs = meals
      .map(function (m) {
        var idx = SMART_MEAL_SLOTS.indexOf(m)
        var color = SMART_MEAL_COLORS[idx >= 0 ? idx : 0]
        var pct = Number(ratios[m]) || 0
        var showIn = pct >= 14
        return (
          '<div class="edu-smart-meal-bar__seg" data-smart-meal-seg="' +
          escapeAttr(m) +
          '" style="flex:' +
          Math.max(pct, 0) +
          ';background:' +
          color +
          '" title="' +
          escapeAttr(m + ' ' + pct + '%') +
          '">' +
          (showIn ? '<span data-smart-meal-seg-label="' + escapeAttr(m) + '">' + escapeHtml(m) + ' ' + pct + '%</span>' : '') +
          '</div>'
        )
      })
      .join('')
    var editors = meals
      .map(function (m) {
        var idx = SMART_MEAL_SLOTS.indexOf(m)
        var color = SMART_MEAL_COLORS[idx >= 0 ? idx : 0]
        var pct = Number(ratios[m]) || 0
        return (
          '<label class="edu-smart-meal-edit">' +
          '<i style="background:' +
          color +
          '"></i>' +
          '<span class="edu-smart-meal-edit__name">' +
          escapeHtml(m) +
          '</span>' +
          '<span class="hy-input edu-smart-meal-edit__input"><input type="number" min="0" max="100" step="0.1" data-smart-meal-ratio="' +
          escapeAttr(m) +
          '" value="' +
          escapeAttr(pct) +
          '" /></span>' +
          '<span class="edu-smart-meal-edit__unit">%</span></label>'
        )
      })
      .join('')
    return (
      '<div class="edu-smart-meal-ratio">' +
      '<div class="edu-smart-meal-bar">' +
      segs +
      '</div>' +
      '<div class="edu-smart-meal-edits">' +
      editors +
      '</div>' +
      '<div class="edu-smart-meal-sum' +
      (sumOk ? ' is-ok' : ' is-warn') +
      '" data-smart-meal-sum>合计 <b>' +
      sum +
      '</b>%' +
      (sumOk ? '' : '（须为 100%）') +
      '</div></div>'
    )
  }

  function renderSmartNutrientChecks() {
    var selected = state.smart.nutrients || []
    return SMART_NUTRIENT_OPTS.map(function (n) {
      var on = selected.indexOf(n) >= 0
      return (
        '<label class="hy-checkbox"><input type="checkbox" data-smart-nutrient value="' +
        escapeAttr(n) +
        '"' +
        (on ? ' checked' : '') +
        ' /><span class="hy-checkbox__box"></span><span>' +
        escapeHtml(n) +
        '</span></label>'
      )
    }).join('')
  }

  function renderSmartTagField(label, id, values, placeholder) {
    return (
      '<div class="hy-field">' +
      '<span class="hy-field__label">' +
      escapeHtml(label) +
      '</span>' +
      '<div id="' +
      escapeAttr(id) +
      '" data-hy-tags data-placeholder="' +
      escapeAttr(placeholder || '回车添加') +
      '" data-value=\'' +
      JSON.stringify(values || []).replace(/'/g, '&#39;') +
      "'></div></div>"
    )
  }

  function renderSmartCatField(label, id, values) {
    var opts = SMART_FOOD_CATS.map(function (c) {
      return { label: c, value: c }
    })
    return (
      '<div class="hy-field">' +
      '<span class="hy-field__label">' +
      escapeHtml(label) +
      '</span>' +
      '<div id="' +
      escapeAttr(id) +
      '" data-hy-multiselect data-placeholder="请选择" data-value=\'' +
      JSON.stringify(values || []).replace(/'/g, '&#39;') +
      "' data-options='" +
      JSON.stringify(opts).replace(/'/g, '&#39;') +
      "'></div></div>"
    )
  }

  function refreshSmartMealBar(modal) {
    if (!modal) return
    var box = modal.querySelector('[data-smart-meal-bar]')
    if (box) box.innerHTML = renderSmartMealRatioBar()
  }

  function syncSmartMealRatiosFromInputs(modal) {
    if (!modal) return
    if (!state.smart.mealRatios) state.smart.mealRatios = {}
    modal.querySelectorAll('[data-smart-meal-ratio]').forEach(function (input) {
      var m = input.getAttribute('data-smart-meal-ratio')
      if (!m) return
      state.smart.mealRatios[m] = Math.max(0, Number(input.value) || 0)
    })
  }

  function updateSmartMealBarVisual(modal) {
    if (!modal) return
    var meals = state.smart.meals || []
    var ratios = state.smart.mealRatios || {}
    meals.forEach(function (m) {
      var pct = Number(ratios[m]) || 0
      var seg = modal.querySelector('[data-smart-meal-seg="' + m + '"]')
      if (seg) {
        seg.style.flex = String(Math.max(pct, 0))
        seg.setAttribute('title', m + ' ' + pct + '%')
        var label = seg.querySelector('[data-smart-meal-seg-label="' + m + '"]')
        if (pct >= 14) {
          if (!label) {
            label = document.createElement('span')
            label.setAttribute('data-smart-meal-seg-label', m)
            seg.appendChild(label)
          }
          label.textContent = m + ' ' + pct + '%'
        } else if (label) {
          label.remove()
        }
      }
    })
    var sum = Math.round(sumSmartMealRatios(meals, ratios) * 10) / 10
    var sumOk = Math.abs(sum - 100) <= 1
    var sumEl = modal.querySelector('[data-smart-meal-sum]')
    if (sumEl) {
      sumEl.classList.toggle('is-ok', sumOk)
      sumEl.classList.toggle('is-warn', !sumOk)
      sumEl.innerHTML =
        '合计 <b>' + sum + '</b>%' + (sumOk ? '' : '（须为 100%）')
    }
  }

  function refreshSmartNoRepeatRow(modal) {
    if (!modal) return
    var row = modal.querySelector('[data-smart-norepeat-row]')
    if (!row) return
    var days = Number(state.smart.days) || 1
    row.hidden = days <= 1
  }

  function syncSmartFromModal(modal) {
    if (!modal) return
    var days = modal.querySelector('[data-smart-days]')
    if (days) state.smart.days = Math.max(1, Math.min(14, Number(days.value) || 1))
    var noRepeat = modal.querySelector('[data-smart-norepeat]')
    if (noRepeat) state.smart.noRepeat = !!noRepeat.checked
    var kcal = modal.querySelector('[data-smart-kcal]')
    if (kcal) state.smart.kcal = Number(kcal.value) || 0
    var p = modal.querySelector('[data-smart-p]')
    var f = modal.querySelector('[data-smart-f]')
    var c = modal.querySelector('[data-smart-c]')
    if (p) state.smart.proteinRatio = Number(p.value) || 0
    if (f) state.smart.fatRatio = Number(f.value) || 0
    if (c) state.smart.carbRatio = Number(c.value) || 0
    state.smart.meals = Array.prototype.map
      .call(modal.querySelectorAll('[data-smart-meal]:checked'), function (el) {
        return el.value
      })
      .filter(Boolean)
    syncSmartMealRatiosFromInputs(modal)
    state.smart.mealRatios = ensureSmartMealRatios(state.smart.meals, state.smart.mealRatios)
    state.smart.nutrients = Array.prototype.map.call(
      modal.querySelectorAll('[data-smart-nutrient]:checked'),
      function (el) {
        return el.value
      },
    )
    if (global.HyWidgets && global.HyWidgets.getValue) {
      if (modal.querySelector('#edu-smart-nutrient-limit')) {
        var lim = global.HyWidgets.getValue('edu-smart-nutrient-limit')
        state.smart.nutrientLimit = lim || '不限'
      }
      ;[
        ['edu-smart-avoid-foods', 'avoidFoods'],
        ['edu-smart-avoid-cats', 'avoidCats'],
        ['edu-smart-prefer-foods', 'preferFoods'],
        ['edu-smart-prefer-cats', 'preferCats'],
      ].forEach(function (pair) {
        if (!modal.querySelector('#' + pair[0])) return
        var list = global.HyWidgets.getValue(pair[0])
        state.smart[pair[1]] = Array.isArray(list) ? list.slice() : []
      })
    }
  }

  function renderSmartGenModalBody() {
    var days = Number(state.smart.days) || 1
    var hasSettingBtn =
      global.TherapyMock && typeof global.TherapyMock.getActiveSetting === 'function'
    return (
      '<div class="edu-smart-section">' +
      '<div class="edu-section-title"><span>营养计划</span>' +
      (hasSettingBtn
        ? '<button type="button" class="hy-btn hy-btn--link hy-btn--sm" data-smart-from-setting>从营养设定带入</button>'
        : '') +
      '</div>' +
      '<div class="hy-field-grid hy-field-grid--4 edu-smart-plan-grid">' +
      '<label class="hy-field"><span class="hy-field__label">总能量 <i class="is-required">*</i></span>' +
      '<span class="hy-input hy-input--block"><input type="number" data-smart-kcal value="' +
      escapeAttr(state.smart.kcal) +
      '" /><span class="hy-input__suffix">kcal</span></span></label>' +
      fieldNum('蛋白质占比', 'data-smart-p', state.smart.proteinRatio, '%') +
      fieldNum('碳水化合物占比', 'data-smart-c', state.smart.carbRatio, '%') +
      fieldNum('脂肪占比', 'data-smart-f', state.smart.fatRatio, '%') +
      '</div>' +
      '<div class="hy-field edu-smart-field-block">' +
      '<span class="hy-field__label">餐次</span>' +
      '<div class="edu-smart-checks">' +
      renderSmartMealChecks() +
      '</div></div>' +
      '<div class="hy-field edu-smart-field-block">' +
      '<span class="hy-field__label">餐次占比</span>' +
      '<div data-smart-meal-bar>' +
      renderSmartMealRatioBar() +
      '</div></div></div>' +
      '<div class="edu-smart-section">' +
      '<div class="edu-section-title"><span>菜品条件</span></div>' +
      '<div class="hy-field edu-smart-field-block">' +
      '<span class="hy-field__label">营养特性</span>' +
      '<div class="edu-smart-checks">' +
      renderSmartNutrientChecks() +
      '</div></div>' +
      '<div class="hy-field-grid hy-field-grid--4 edu-smart-dish-grid">' +
      fieldSelect('营养素限制', 'edu-smart-nutrient-limit', state.smart.nutrientLimit || '不限', SMART_NUTRIENT_LIMITS) +
      '</div>' +
      '<div class="hy-field-grid edu-smart-tag-grid">' +
      renderSmartTagField('禁忌食物', 'edu-smart-avoid-foods', state.smart.avoidFoods, '回车添加') +
      renderSmartCatField('禁忌食物类', 'edu-smart-avoid-cats', state.smart.avoidCats) +
      renderSmartTagField('优先推荐食物', 'edu-smart-prefer-foods', state.smart.preferFoods, '回车添加') +
      renderSmartCatField('优先推荐食物类', 'edu-smart-prefer-cats', state.smart.preferCats) +
      '</div></div>' +
      '<div class="edu-smart-section edu-smart-section--last">' +
      '<div class="edu-section-title"><span>方案天数</span></div>' +
      '<div class="edu-smart-days-row">' +
      fieldNum('天数', 'data-smart-days', state.smart.days, '天') +
      '<div class="edu-smart-norepeat-wrap" data-smart-norepeat-row' +
      (days <= 1 ? ' hidden' : '') +
      '><label class="hy-checkbox"><input type="checkbox" data-smart-norepeat' +
      (state.smart.noRepeat ? ' checked' : '') +
      ' /><span class="hy-checkbox__box"></span><span>每天不重样</span></label></div>' +
      '</div></div>'
    )
  }

  function openSmartGenModal(rerender, patient) {
    if (!state.smart) state.smart = defaultSmartState()
    if (!state.smart.meals) state.smart.meals = SMART_MEAL_SLOTS.slice()
    if (!state.smart.mealRatios) state.smart.mealRatios = Object.assign({}, SMART_MEAL_RATIO_DEFAULT)
    if (!Array.isArray(state.smart.nutrients)) state.smart.nutrients = []
    ;['avoidFoods', 'avoidCats', 'preferFoods', 'preferCats'].forEach(function (k) {
      if (!Array.isArray(state.smart[k])) state.smart[k] = []
    })
    if (patient && patient.id && !(Number(state.smart.kcal) > 0)) {
      applySmartFromNutritionSetting(patient.id, { silent: true })
    }

    var box = document.getElementById('edu-smart-gen-modal')
    if (!box) {
      box = document.createElement('div')
      box.id = 'edu-smart-gen-modal'
      box.className = 'hy-modal thr-modal'
      document.body.appendChild(box)
    }
    box.innerHTML =
      '<div class="hy-modal__dialog edu-smart-dialog" role="dialog" aria-modal="true">' +
      '<div class="hy-modal__header"><h3 class="hy-modal__title">快捷生成食谱</h3>' +
      '<button type="button" class="hy-modal__close" data-smart-close aria-label="关闭">×</button></div>' +
      '<div class="hy-modal__body">' +
      renderSmartGenModalBody() +
      '</div>' +
      '<div class="hy-modal__footer">' +
      '<button type="button" class="hy-btn hy-btn--ghost" data-smart-close>取消</button>' +
      '<button type="button" class="hy-btn hy-btn--primary" data-smart-gen>生成食谱</button>' +
      '</div></div>'
    box.hidden = false
    if (global.HyWidgets && global.HyWidgets.autoMount) {
      global.HyWidgets.autoMount(box)
    }

    box.onclick = function (e) {
      if (e.target === box || e.target.closest('[data-smart-close]')) {
        box.hidden = true
        state.smartOpen = false
        return
      }
      if (e.target.closest('[data-smart-from-setting]')) {
        if (!applySmartFromNutritionSetting(patient && patient.id)) return
        var kcalEl = box.querySelector('[data-smart-kcal]')
        var pEl = box.querySelector('[data-smart-p]')
        var fEl = box.querySelector('[data-smart-f]')
        var cEl = box.querySelector('[data-smart-c]')
        if (kcalEl) kcalEl.value = state.smart.kcal
        if (pEl) pEl.value = state.smart.proteinRatio
        if (fEl) fEl.value = state.smart.fatRatio
        if (cEl) cEl.value = state.smart.carbRatio
        toast('已从营养设定带入')
        return
      }
      if (e.target.closest('[data-smart-gen]')) {
        syncSmartFromModal(box)
        if (!(Number(state.smart.kcal) > 0)) {
          toast('请填写总能量', 'warning')
          return
        }
        var ratioSum =
          Number(state.smart.proteinRatio) +
          Number(state.smart.fatRatio) +
          Number(state.smart.carbRatio)
        if (Math.abs(ratioSum - 100) > 1) {
          toast('三大营养素占比须合计 100%', 'warning')
          return
        }
        if (!(state.smart.meals && state.smart.meals.length)) {
          toast('请至少选择一个餐次', 'warning')
          return
        }
        var mealSum = sumSmartMealRatios(state.smart.meals, state.smart.mealRatios)
        if (Math.abs(mealSum - 100) > 1) {
          toast('餐次占比合计须为 100%', 'warning')
          return
        }
        if (state.smart.days <= 1) state.smart.noRepeat = false
        var gen = global.EduMock.generateSmartRecipe(state.smart)
        state.recipeTitle = state.recipeTitle || gen.title
        state.recipePlan = stampRecipePlanDates(gen.plan, formatRecipeIsoDate(new Date()))
        state.recipeDays = state.recipePlan.length
        state.recipeDay = state.recipePlan[0] ? state.recipePlan[0].day : 1
        state.smartOpen = false
        box.hidden = true
        toast(
          '已生成 ' +
            state.recipeDays +
            ' 日食谱' +
            (state.smart.days > 1 && state.smart.noRepeat ? '（每天不重样）' : ''),
        )
        if (rerender) rerender()
      }
    }
    box.onchange = function (e) {
      if (e.target && e.target.matches('[data-smart-meal]')) {
        syncSmartMealRatiosFromInputs(box)
        state.smart.meals = Array.prototype.map
          .call(box.querySelectorAll('[data-smart-meal]:checked'), function (el) {
            return el.value
          })
          .filter(Boolean)
        var src = Object.assign({}, SMART_MEAL_RATIO_DEFAULT, state.smart.mealRatios)
        state.smart.mealRatios = normalizeSmartMealRatios(state.smart.meals, src)
        refreshSmartMealBar(box)
        return
      }
      if (e.target && e.target.matches('[data-smart-days]')) {
        state.smart.days = Math.max(1, Math.min(14, Number(e.target.value) || 1))
        refreshSmartNoRepeatRow(box)
      }
    }
    box.oninput = function (e) {
      if (!(e.target && e.target.matches('[data-smart-meal-ratio]'))) return
      syncSmartMealRatiosFromInputs(box)
      updateSmartMealBarVisual(box)
    }
  }

  function renderRecipeFilterBar() {
    if (!state.recipeFilterMore || !global.TherapyMock || !global.TherapyMock.getDietFilterOptions) {
      return ''
    }
    var opts = global.TherapyMock.getDietFilterOptions()
    var filters = state.recipeFilters || {}
    var filterSelect = function (id, key, values) {
      var field =
        (global.TherapyMock.DIET_FILTER_FIELDS || []).find(function (f) {
          return f.key === key
        }) || { label: key }
      var optList = [{ label: '全部', value: '' }].concat(
        (values || []).map(function (v) {
          return { label: v, value: v }
        }),
      )
      return (
        '<div class="thr-diet-filter__item" data-hy-select data-clearable="true" data-filterable="false" id="' +
        id +
        '" data-placeholder="请选择' +
        escapeAttr(field.label || key) +
        '" data-value="' +
        escapeAttr(filters[key] || '') +
        '" data-options=\'' +
        JSON.stringify(optList).replace(/'/g, '&#39;') +
        "' data-recipe-filter=\"" +
        escapeAttr(key) +
        '"></div>'
      )
    }
    return (
      '<div class="thr-diet-filters thr-diet-filters--top">' +
      filterSelect('edu-recipe-f-category', 'category', opts.category) +
      filterSelect('edu-recipe-f-meal', 'meal', opts.meal) +
      filterSelect('edu-recipe-f-dishType', 'dishType', opts.dishType) +
      filterSelect('edu-recipe-f-nutritionTrait', 'nutritionTrait', opts.nutritionTrait) +
      filterSelect('edu-recipe-f-dietCrowd', 'dietCrowd', opts.dietCrowd) +
      filterSelect('edu-recipe-f-taste', 'taste', opts.taste) +
      filterSelect('edu-recipe-f-cuisine', 'cuisine', opts.cuisine) +
      filterSelect('edu-recipe-f-dietType', 'dietType', opts.dietType) +
      filterSelect('edu-recipe-f-cookMethod', 'cookMethod', opts.cookMethod) +
      '</div>'
    )
  }

  function renderRecipeForm(patient) {
    if (!state.recipePlan || !state.recipePlan.length) {
      state.recipePlan = [{ day: 1, items: [] }]
      state.recipeDay = 1
    }

    return (
      '<div class="screen-form-page thr-order-page thr-diet-page edu-recipe-page">' +
      renderFormToolbar('新建食谱推荐') +
      '<div class="screen-form-layout">' +
      '<div class="thr-order__chrome">' +
      '<div class="thr-order__tools">' +
      '<label class="hy-input thr-search"><input data-recipe-kw placeholder="商品名称" value="' +
      escapeAttr(state.recipeKw) +
      '" /></label>' +
      '<button type="button" class="hy-btn hy-btn--primary" data-recipe-search>搜索</button>' +
      '<button type="button" class="hy-btn hy-btn--link hy-btn--sm" data-recipe-more-filter>' +
      (state.recipeFilterMore ? '收起筛选' : '高级搜索') +
      '</button>' +
      '<div class="thr-order__tools-right">' +
      '<button type="button" class="hy-btn hy-btn--secondary" data-recipe-adjust-plan>调整方案</button>' +
      tplToolbarBtns({
        saveAttr: 'data-recipe-save-tpl',
        importAttr: 'data-recipe-open-tpl',
        importPrimary: false,
        extraHtml:
          '<button type="button" class="hy-btn hy-btn--primary" data-smart-toggle>快捷生成</button>',
      }) +
      '</div></div>' +
      renderRecipeFilterBar() +
      '</div>' +
      '<div class="screen-form-main thr-order__main">' +
      '<div class="thr-order__scroll">' +
      renderRecipeWorkspace({ readonly: false }) +
      '</div>' +
      renderRecipeNutriBlock(patient) +
      '</div>' +
      renderRecipeSummaryPanel({ readonly: false }) +
      '</div>' +
      renderRecommendFloat(patient) +
      '</div>'
    )
  }

  function prepareRecipeDetailPlan(record) {
    state.recipePlan = (record && record.plan) || []
    if (
      !state.recipeDay ||
      !(state.recipePlan || []).some(function (d) {
        return d.day === state.recipeDay
      })
    ) {
      state.recipeDay = (state.recipePlan[0] && state.recipePlan[0].day) || 1
    }
  }

  function fieldNum(label, attr, val, suffix) {
    return (
      '<label class="hy-field"><span class="hy-field__label">' +
      escapeHtml(label) +
      '</span><span class="hy-input hy-input--block"><input type="number" ' +
      attr +
      ' value="' +
      escapeAttr(val) +
      '" />' +
      (suffix ? '<span class="hy-input__suffix">' + escapeHtml(suffix) + '</span>' : '') +
      '</span></label>'
    )
  }

  function fieldSelect(label, id, value, options) {
    var opts = options.map(function (o) {
      return { label: o, value: o }
    })
    return (
      '<div class="hy-field"><span class="hy-field__label">' +
      escapeHtml(label) +
      '</span><div id="' +
      id +
      '" data-hy-select data-clearable="false" data-filterable="false" data-value="' +
      escapeAttr(value) +
      '" data-options=\'' +
      JSON.stringify(opts).replace(/'/g, '&#39;') +
      "'></div></div>"
    )
  }

  function renderExchangeSummaryPanel() {
    var hasPlan = global.EduMock.hasExchangePlan && global.EduMock.hasExchangePlan(state.exchMeals)
    var p = state.exchPortions
    var totals = hasPlan && p && p.totals ? p.totals : null
    function nutriCell(val, unit) {
      if (totals == null) return '<span class="is-muted">-</span>'
      return '<span><b>' + escapeHtml(String(val)) + '</b> ' + unit + '</span>'
    }
    return (
      '<aside class="screen-score-panel thr-side-panel">' +
      '<div class="screen-score-panel__label">交换份汇总</div>' +
      '<div class="screen-score-panel__body">' +
      '<div class="thr-summary-row thr-summary-row--stack"><em><span class="is-required">*</span>方案名称</em>' +
      '<label class="hy-input hy-input--block"><input data-exch-title maxlength="50" value="' +
      escapeAttr(state.exchTitle) +
      '" placeholder="请输入方案名称" /><span class="hy-input__suffix edu-input-count" data-exch-title-count>' +
      countText(state.exchTitle, 50) +
      '</span></label></div>' +
      '<div class="thr-summary-rows">' +
      '<div class="thr-summary-row"><em>目标热量</em><span>' +
      escapeHtml(state.exchKcal) +
      ' kcal</span></div>' +
      '<div class="thr-summary-row"><em>合计能量</em>' +
      nutriCell(totals && totals.energy, 'kcal') +
      '</div>' +
      '<div class="thr-summary-row"><em>蛋白质</em>' +
      nutriCell(totals && totals.protein, 'g') +
      '</div>' +
      '<div class="thr-summary-row"><em>脂肪</em>' +
      nutriCell(totals && totals.fat, 'g') +
      '</div>' +
      '<div class="thr-summary-row"><em>碳水化合物</em>' +
      nutriCell(totals && totals.carb, 'g') +
      '</div>' +
      '<div class="thr-summary-row"><em>开具人</em><span>李营养（demo）</span></div>' +
      '<div class="thr-summary-row"><em>开具科室</em>' +
      '<div id="edu-exch-dept" data-hy-select data-clearable="false" data-filterable="false" data-placeholder="开具科室" data-value="' +
      escapeAttr(state.exchDept || '营养科') +
      '" data-options=\'' +
      eduDeptOptionsJson() +
      "'></div></div>" +
      '</div></div>' +
      '<div class="screen-form-actions">' +
      '<button type="button" class="hy-btn hy-btn--ghost" data-edu-back>返回</button>' +
      '<button type="button" class="hy-btn hy-btn--primary" data-edu-submit>确认</button>' +
      '</div></aside>'
    )
  }

  /** 将 P/F/C 规范为合计 100%（优先用碳水补足） */
  function normalizeExchangeRatioState() {
    var p = Number(state.exchP)
    var f = Number(state.exchF)
    var c = Number(state.exchC)
    if (!isFinite(p) || p < 0) p = 15
    if (!isFinite(f) || f < 0) f = 25
    if (!isFinite(c) || c < 0) c = 60
    var sum = +(p + f + c).toFixed(2)
    if (Math.abs(sum - 100) > 1) {
      c = Math.max(0, +(100 - p - f).toFixed(1))
      sum = +(p + f + c).toFixed(2)
      if (Math.abs(sum - 100) > 1) {
        p = 15
        f = 25
        c = 60
      }
    }
    state.exchP = p
    state.exchF = f
    state.exchC = c
  }

  function renderExchangePortionRowsHtml(portions) {
    return ((portions && portions.rows) || [])
      .map(function (r, idx) {
        return (
          '<tr><td>' +
          escapeHtml(r.name) +
          '</td><td class="is-num"><label class="hy-input hy-input--block"><input type="number" min="0" step="1" data-exch-serv="' +
          idx +
          '" value="' +
          escapeAttr(r.servings) +
          '" /></label></td>' +
          '<td class="is-num" data-exch-cell-e="' +
          idx +
          '">' +
          r.energy +
          '</td><td class="is-num" data-exch-cell-p="' +
          idx +
          '">' +
          r.protein +
          '</td><td class="is-num" data-exch-cell-f="' +
          idx +
          '">' +
          r.fat +
          '</td><td class="is-num" data-exch-cell-c="' +
          idx +
          '">' +
          r.carb +
          '</td></tr>'
        )
      })
      .join('')
  }

  function syncExchangeParamsFields(modal) {
    if (!modal) return
    var kcal = modal.querySelector('[data-exch-kcal]')
    var p = modal.querySelector('[data-exch-p]')
    var f = modal.querySelector('[data-exch-f]')
    var c = modal.querySelector('[data-exch-c]')
    if (kcal) state.exchKcal = Number(kcal.value) || 1800
    if (p) state.exchP = Number(p.value)
    if (f) state.exchF = Number(f.value)
    if (c) state.exchC = Number(c.value)
    if (!isFinite(state.exchP)) state.exchP = 15
    if (!isFinite(state.exchF)) state.exchF = 25
    if (!isFinite(state.exchC)) state.exchC = 60
  }

  function recomputeExchangePortionTotals() {
    if (!state.exchPortions || !state.exchPortions.rows) return
    state.exchPortions.totals = {
      energy: state.exchPortions.rows.reduce(function (s, r) {
        return s + (Number(r.energy) || 0)
      }, 0),
      protein: +state.exchPortions.rows
        .reduce(function (s, r) {
          return s + (Number(r.protein) || 0)
        }, 0)
        .toFixed(1),
      fat: +state.exchPortions.rows
        .reduce(function (s, r) {
          return s + (Number(r.fat) || 0)
        }, 0)
        .toFixed(1),
      carb: +state.exchPortions.rows
        .reduce(function (s, r) {
          return s + (Number(r.carb) || 0)
        }, 0)
        .toFixed(1),
    }
    state.exchPortions.actualRatios = global.EduMock.exchangeActualRatios(
      state.exchPortions.totals,
    )
    state.exchPortions.ratios = {
      protein: state.exchP,
      fat: state.exchF,
      carb: state.exchC,
    }
  }

  function syncExchangeParamsFromModal(modal) {
    if (!modal) return
    syncExchangeParamsFields(modal)
    if (!state.exchPortions) {
      state.exchPortions = global.EduMock.calcExchangePortions(
        state.exchKcal,
        state.exchP,
        state.exchF,
        state.exchC,
      )
    }
    modal.querySelectorAll('[data-exch-serv]').forEach(function (input) {
      var idx = Number(input.getAttribute('data-exch-serv'))
      var row = state.exchPortions.rows[idx]
      if (!row) return
      row.servings = Number(input.value) || 0
      var base = global.EduMock.getFoodExchangeTypes().find(function (t) {
        return t.key === row.key
      })
      if (!base) return
      row.energy = Math.round(row.servings * base.energy)
      row.protein = +(row.servings * base.protein).toFixed(1)
      row.fat = +(row.servings * base.fat).toFixed(1)
      row.carb = +(row.servings * base.carb).toFixed(1)
    })
    recomputeExchangePortionTotals()
  }

  function renderExchangeParamsFootHtml() {
    var p = state.exchPortions || {}
    var totals = p.totals || { energy: 0, protein: 0, fat: 0, carb: 0 }
    var actual = p.actualRatios || global.EduMock.exchangeActualRatios(totals)
    var target =
      (p.ratios && p.ratios.protein != null
        ? p.ratios.protein
        : state.exchP) +
      '/' +
      (p.ratios && p.ratios.fat != null ? p.ratios.fat : state.exchF) +
      '/' +
      (p.ratios && p.ratios.carb != null ? p.ratios.carb : state.exchC)
    var actualText = actual.protein + '/' + actual.fat + '/' + actual.carb
    return (
      '<div class="edu-exch-params__foot" data-exch-portion-foot>' +
      '<div>合计 <b>' +
      escapeHtml(String(totals.energy)) +
      '</b> kcal · 蛋白 <b>' +
      escapeHtml(String(totals.protein)) +
      '</b> g · 脂肪 <b>' +
      escapeHtml(String(totals.fat)) +
      '</b> g · 碳水 <b>' +
      escapeHtml(String(totals.carb)) +
      '</b> g</div>' +
      '<div class="edu-exch-params__ratio">目标供能比 ' +
      escapeHtml(String(target)) +
      ' · 实际 ' +
      escapeHtml(actualText) +
      '</div></div>'
    )
  }

  function refreshExchangeParamsModalFoot(modal) {
    if (!modal) return
    var foot = modal.querySelector('[data-exch-portion-foot]')
    if (!foot) return
    var wrap = document.createElement('div')
    wrap.innerHTML = renderExchangeParamsFootHtml()
    foot.replaceWith(wrap.firstChild)
  }

  function refreshExchangeParamsModalTable(modal) {
    if (!modal) return
    var wrap = modal.querySelector('[data-exch-portion-table]')
    if (!wrap) return
    wrap.innerHTML =
      '<table class="hy-table"><thead><tr>' +
      '<th>食物类型</th><th style="width:88px" class="is-num">份数</th>' +
      '<th style="width:88px" class="is-num">能量</th><th style="width:72px" class="is-num">蛋白</th>' +
      '<th style="width:72px" class="is-num">脂肪</th><th style="width:72px" class="is-num">碳水</th>' +
      '</tr></thead><tbody>' +
      renderExchangePortionRowsHtml(state.exchPortions) +
      '</tbody></table>'
    refreshExchangeParamsModalFoot(modal)
  }

  function applyExchangeFromNutritionSetting(patientId, opts) {
    opts = opts || {}
    var silent = !!opts.silent
    if (!patientId || !global.TherapyMock || !global.TherapyMock.getActiveSetting) {
      if (!silent) toast('暂无营养设定数据', 'warning')
      return false
    }
    var setting = global.TherapyMock.getActiveSetting(patientId)
    if (!setting || !setting.targets) {
      if (!silent) toast('暂无生效中的营养设定', 'warning')
      return false
    }
    var t = setting.targets
    state.exchKcal = Math.round(Number(t.energy) || 1800)
    state.exchP = Number(t.proteinRatio)
    state.exchF = Number(t.fatRatio)
    state.exchC = Number(t.carbRatio)
    normalizeExchangeRatioState()
    return true
  }

  function fillExchangeParamsModalFields(modal) {
    if (!modal) return
    var kcal = modal.querySelector('[data-exch-kcal]')
    var p = modal.querySelector('[data-exch-p]')
    var f = modal.querySelector('[data-exch-f]')
    var c = modal.querySelector('[data-exch-c]')
    if (kcal) kcal.value = state.exchKcal
    if (p) p.value = state.exchP
    if (f) f.value = state.exchF
    if (c) c.value = state.exchC
  }

  function openExchangeParamsModal(rerender, patient) {
    normalizeExchangeRatioState()
    if (!state.exchPortions) {
      state.exchPortions = global.EduMock.calcExchangePortions(
        state.exchKcal,
        state.exchP,
        state.exchF,
        state.exchC,
      )
    }
    var box = document.getElementById('edu-exch-params-modal')
    if (!box) {
      box = document.createElement('div')
      box.id = 'edu-exch-params-modal'
      box.className = 'hy-modal thr-modal'
      document.body.appendChild(box)
    }
    var hasSettingBtn =
      patient &&
      patient.id &&
      global.TherapyMock &&
      typeof global.TherapyMock.getActiveSetting === 'function'
    box.innerHTML =
      '<div class="hy-modal__dialog edu-exch-params-dialog" role="dialog" aria-modal="true">' +
      '<div class="hy-modal__header"><h3 class="hy-modal__title">快捷生成</h3>' +
      '<button type="button" class="hy-modal__close" data-exch-params-close aria-label="关闭">×</button></div>' +
      '<div class="hy-modal__body">' +
      '<div class="edu-cond-grid">' +
      fieldNum('目标热量', 'data-exch-kcal', state.exchKcal, 'kcal') +
      fieldNum('蛋白质供能比', 'data-exch-p', state.exchP, '%') +
      fieldNum('脂肪供能比', 'data-exch-f', state.exchF, '%') +
      fieldNum('碳水供能比', 'data-exch-c', state.exchC, '%') +
      '</div>' +
      '<div class="edu-exch-params__actions">' +
      (hasSettingBtn
        ? '<button type="button" class="hy-btn hy-btn--ghost hy-btn--sm" data-exch-from-setting>从营养设定带入</button>'
        : '') +
      '<button type="button" class="hy-btn hy-btn--secondary hy-btn--sm" data-exch-calc>计算每日建议份数</button>' +
      '</div>' +
      '<div class="edu-section-title"><span>类型份数</span></div>' +
      renderExchangeParamsFootHtml() +
      '<div class="hy-table-wrap" data-exch-portion-table>' +
      '<table class="hy-table"><thead><tr>' +
      '<th>食物类型</th><th style="width:88px" class="is-num">份数</th>' +
      '<th style="width:88px" class="is-num">能量</th><th style="width:72px" class="is-num">蛋白</th>' +
      '<th style="width:72px" class="is-num">脂肪</th><th style="width:72px" class="is-num">碳水</th>' +
      '</tr></thead><tbody>' +
      renderExchangePortionRowsHtml(state.exchPortions) +
      '</tbody></table></div></div>' +
      '<div class="hy-modal__footer">' +
      '<button type="button" class="hy-btn hy-btn--ghost" data-exch-params-close>取消</button>' +
      '<button type="button" class="hy-btn hy-btn--primary" data-exch-params-ok>确定</button>' +
      '</div></div>'
    box.hidden = false
    if (global.HyWidgets && global.HyWidgets.autoMount) {
      global.HyWidgets.autoMount(box)
    }
    box.onclick = function (e) {
      if (e.target === box || e.target.closest('[data-exch-params-close]')) {
        box.hidden = true
        return
      }
      if (e.target.closest('[data-exch-from-setting]')) {
        if (!applyExchangeFromNutritionSetting(patient && patient.id)) return
        fillExchangeParamsModalFields(box)
        var v = global.EduMock.validateExchangeRatios(state.exchP, state.exchF, state.exchC)
        if (!v.ok) {
          toast(v.message, 'warning')
          return
        }
        state.exchPortions = global.EduMock.calcExchangePortions(
          state.exchKcal,
          state.exchP,
          state.exchF,
          state.exchC,
        )
        refreshExchangeParamsModalTable(box)
        toast('已从营养设定带入并计算')
        return
      }
      if (e.target.closest('[data-exch-calc]')) {
        syncExchangeParamsFields(box)
        var vr = global.EduMock.validateExchangeRatios(state.exchP, state.exchF, state.exchC)
        if (!vr.ok) {
          toast(vr.message, 'warning')
          return
        }
        if (!(Number(state.exchKcal) > 0)) {
          toast('请填写有效的目标热量', 'warning')
          return
        }
        state.exchPortions = global.EduMock.calcExchangePortions(
          state.exchKcal,
          state.exchP,
          state.exchF,
          state.exchC,
        )
        refreshExchangeParamsModalTable(box)
        toast('已计算每日建议份数')
        return
      }
      if (e.target.closest('[data-exch-params-ok]')) {
        syncExchangeParamsFromModal(box)
        var vok = global.EduMock.validateExchangeRatios(state.exchP, state.exchF, state.exchC)
        if (!vok.ok) {
          toast(vok.message, 'warning')
          return
        }
        if (!(state.exchPortions && state.exchPortions.rows && state.exchPortions.rows.length)) {
          toast('请先计算每日建议份数', 'warning')
          return
        }
        state.exchMeals = global.EduMock.buildExchangeMealList(state.exchPortions.rows)
        box.hidden = true
        toast('已生成食谱清单')
        if (rerender) rerender()
      }
    }
    box.onchange = function (e) {
      var input = e.target.closest('[data-exch-serv]')
      if (!input || !state.exchPortions) return
      var idx = Number(input.getAttribute('data-exch-serv'))
      var row = state.exchPortions.rows[idx]
      if (!row) return
      row.servings = Number(input.value) || 0
      var base = global.EduMock.getFoodExchangeTypes().find(function (t) {
        return t.key === row.key
      })
      if (!base) return
      row.energy = Math.round(row.servings * base.energy)
      row.protein = +(row.servings * base.protein).toFixed(1)
      row.fat = +(row.servings * base.fat).toFixed(1)
      row.carb = +(row.servings * base.carb).toFixed(1)
      var cellE = box.querySelector('[data-exch-cell-e="' + idx + '"]')
      var cellP = box.querySelector('[data-exch-cell-p="' + idx + '"]')
      var cellF = box.querySelector('[data-exch-cell-f="' + idx + '"]')
      var cellC = box.querySelector('[data-exch-cell-c="' + idx + '"]')
      if (cellE) cellE.textContent = row.energy
      if (cellP) cellP.textContent = row.protein
      if (cellF) cellF.textContent = row.fat
      if (cellC) cellC.textContent = row.carb
      recomputeExchangePortionTotals()
      refreshExchangeParamsModalFoot(box)
    }
  }

  function renderExchangeMealList(plan, opts) {
    opts = opts || {}
    var data = global.EduMock.normalizeExchangeMeals(plan)
    if (!data || !global.EduMock.hasExchangePlan(data)) {
      return opts.emptyHtml || '<div class="edu-exch-meal-hint">请先「快捷生成」食谱清单</div>'
    }
    var slots = data.mealSlots || global.EduMock.EXCHANGE_MEAL_SLOTS || []
    var head =
      '<th class="edu-exch-col-type">食物类型</th>' +
      '<th class="edu-exch-col-daily is-num">每日份数</th>' +
      slots
        .map(function (m) {
          return '<th class="edu-exch-col-meal is-num">' + escapeHtml(m) + '</th>'
        })
        .join('')
    var colgroup =
      '<colgroup><col class="edu-exch-col-type" /><col class="edu-exch-col-daily" />' +
      slots
        .map(function () {
          return '<col class="edu-exch-col-meal" />'
        })
        .join('') +
      '</colgroup>'
    var body = (data.rows || [])
      .map(function (r) {
        var meals = r.meals || {}
        return (
          '<tr><td data-tip="' +
          escapeAttr(r.typeName || '') +
          '">' +
          escapeHtml(r.typeName || '') +
          '</td><td class="is-num edu-exch-daily">' +
          escapeHtml(String(r.daily != null ? r.daily : '')) +
          '</td>' +
          slots
            .map(function (m) {
              var v = Number(meals[m]) || 0
              return (
                '<td class="is-num' +
                (v > 0 ? '' : ' is-muted') +
                '">' +
                (v > 0 ? escapeHtml(String(v)) : '-') +
                '</td>'
              )
            })
            .join('') +
          '</tr>'
        )
      })
      .join('')
    var guideRows = (data.guides || [])
      .map(function (g) {
        var meta = []
        if (g.gPerServing != null) meta.push(g.gPerServing + 'g/份')
        if (g.energy != null) meta.push(g.energy + ' kcal')
        if (g.protein != null) meta.push('蛋白 ' + g.protein + 'g')
        if (g.fat != null && Number(g.fat) > 0) meta.push('脂肪 ' + g.fat + 'g')
        if (g.carb != null && Number(g.carb) > 0) meta.push('碳水 ' + g.carb + 'g')
        var foods = (g.foods || [])
          .map(function (f) {
            return (
              '<span class="hy-tag">' +
              escapeHtml(f.name) +
              ' ' +
              escapeHtml(f.amount) +
              '</span>'
            )
          })
          .join('')
        return (
          '<tr><td data-tip="' +
          escapeAttr(g.typeName || '') +
          '">' +
          escapeHtml(g.typeName || '') +
          '</td><td class="edu-exch-guide-meta">' +
          escapeHtml(meta.join(' · ')) +
          '</td><td class="is-wrap"><div class="edu-exch-guide-tags">' +
          foods +
          '</div></td></tr>'
        )
      })
      .join('')

    return (
      '<div class="edu-exch-plan' +
      (opts.readonly ? ' is-readonly' : '') +
      '">' +
      '<div class="edu-exch-plan__block">' +
      '<div class="hy-table-wrap">' +
      '<table class="hy-table edu-exch-alloc-table">' +
      colgroup +
      '<thead><tr>' +
      head +
      '</tr></thead><tbody>' +
      body +
      '</tbody></table></div></div>' +
      '<div class="edu-exch-plan__block">' +
      '<div class="edu-section-title"><span>食物选择参考</span></div>' +
      '<div class="hy-table-wrap">' +
      '<table class="hy-table edu-exch-guide-table">' +
      '<colgroup><col class="edu-exch-col-type" /><col class="edu-exch-col-nutri" /><col /></colgroup>' +
      '<thead><tr>' +
      '<th class="edu-exch-col-type">食物类型</th>' +
      '<th class="edu-exch-col-nutri">每份</th>' +
      '<th>等量食物</th>' +
      '</tr></thead><tbody>' +
      guideRows +
      '</tbody></table></div></div></div>'
    )
  }

  function renderExchangeForm(patient) {
    if (state.exchMeals) {
      state.exchMeals = global.EduMock.normalizeExchangeMeals(state.exchMeals)
    }

    return (
      '<div class="screen-form-page edu-form-page thr-order-page edu-exch-page">' +
      renderFormToolbar('新建食谱 · 食物交换份法') +
      '<div class="screen-form-layout">' +
      '<div class="screen-form-main thr-order__main">' +
      '<div class="edu-section-title"><span>食谱清单</span>' +
      '<div class="edu-field__ops">' +
      tplToolbarBtns({
        saveAttr: 'data-exch-save-tpl',
        importAttr: 'data-exch-open-tpl',
        importPrimary: false,
        extraHtml:
          '<button type="button" class="hy-btn hy-btn--primary" data-exch-open-params>快捷生成</button>',
      }) +
      '</div></div>' +
      renderExchangeMealList(state.exchMeals) +
      '</div>' +
      renderExchangeSummaryPanel() +
      '</div>' +
      (patient ? renderRecommendFloat(patient) : '') +
      '</div>'
    )
  }

  function pagodaItemCount(levels) {
    if (global.EduMock && global.EduMock.countPagodaItems) {
      return global.EduMock.countPagodaItems(levels)
    }
    var n = 0
    ;(levels || []).forEach(function (lv) {
      n += (lv.items || []).length
    })
    return n
  }

  function formatPagodaCrowd(preset) {
    if (!preset) return '-'
    var age = ''
    if (preset.ageMin != null) {
      if (preset.ageMax != null && preset.ageMax <= 2) {
        age = ' · ' + (preset.ageMin === 0 ? '7~12月龄' : '13~24月龄')
      } else {
        age =
          ' · ' +
          preset.ageMin +
          (preset.ageMax != null ? '–' + preset.ageMax : '+') +
          ' 岁'
      }
    }
    return (preset.crowd || '') + age
  }

  function renderPagodaTower(levels, opts) {
    opts = opts || {}
    var active = opts.activeLevel
    var readonly = !!opts.readonly
    var list = levels || []
    if (!list.length) {
      return '<div class="edu-pagoda-tower edu-pagoda-tower--empty">暂无宝塔层级</div>'
    }
    return (
      '<div class="edu-pagoda-tower">' +
      list
        .map(function (lv, i) {
          var width = 42 + Math.round((i / Math.max(list.length - 1, 1)) * 58)
          var isActive = active === i
          return (
            '<button type="button" class="edu-pagoda-tower__band' +
            (isActive ? ' is-active' : '') +
            '"' +
            (readonly ? ' disabled' : ' data-pg-level="' + i + '"') +
            ' style="width:' +
            width +
            '%;background:' +
            escapeAttr(lv.color || 'var(--hy-color-primary)') +
            '">' +
            '<span class="edu-pagoda-tower__label">' +
            escapeHtml(lv.label || '') +
            '</span></button>'
          )
        })
        .join('') +
      '</div>'
    )
  }

  function renderPagodaLevelTable(levels, opts) {
    opts = opts || {}
    var active = opts.activeLevel
    var readonly = !!opts.readonly
    var rows = []
    ;(levels || []).forEach(function (lv, li) {
      ;(lv.items || []).forEach(function (it, ii) {
        var isActive = active === li
        var exchange =
          it.exchange == null || it.exchange === '' ? '-' : String(it.exchange)
        var note = it.note ? it.note : '-'
        var suggestCell = readonly
          ? '<td class="is-num">' +
            escapeHtml(String(it.suggest)) +
            ' ' +
            escapeHtml(it.unit || '克') +
            '</td>'
          : '<td><label class="hy-input hy-input--block"><input type="number" data-pg-suggest="' +
            li +
            '-' +
            ii +
            '" value="' +
            escapeAttr(it.suggest) +
            '" /><span class="hy-input__suffix">' +
            escapeHtml(it.unit || '克') +
            '</span></label></td>'
        rows.push(
          '<tr class="' +
            (isActive ? 'is-active' : '') +
            '"' +
            (readonly ? '' : ' data-pg-level-row="' + li + '"') +
            '>' +
            '<td class="edu-pagoda-td-name">' +
            escapeHtml(it.name) +
            '</td>' +
            suggestCell +
            '<td>' +
            escapeHtml(it.rangeLabel || '-') +
            '</td>' +
            '<td class="is-num">' +
            escapeHtml(exchange) +
            '</td>' +
            '<td class="edu-pagoda-td-note">' +
            escapeHtml(note) +
            '</td></tr>',
        )
      })
    })
    return (
      '<div class="hy-table-wrap edu-pagoda-table-wrap">' +
      '<table class="hy-table edu-pagoda-table"><thead><tr>' +
      '<th class="edu-pagoda-col-type">食物类型</th>' +
      '<th class="edu-pagoda-col-suggest">建议用量</th>' +
      '<th class="edu-pagoda-col-range">参考范围</th>' +
      '<th class="edu-pagoda-col-exch">每食物交换份量</th>' +
      '<th class="edu-pagoda-col-note">说明</th>' +
      '</tr></thead><tbody>' +
      (rows.length ? rows.join('') : '<tr><td colspan="5" class="screen-empty">暂无食物类型</td></tr>') +
      '</tbody></table></div>'
    )
  }

  function renderPagodaWorkspace(opts) {
    opts = opts || {}
    var levels = opts.levels || state.pagodaLevels || []
    var active = opts.activeLevel != null ? opts.activeLevel : state.pagodaActiveLevel
    return (
      '<div class="edu-pagoda-workspace">' +
      '<div class="edu-pagoda-workspace__body">' +
      '<div class="edu-pagoda-workspace__visual">' +
      renderPagodaTower(levels, { activeLevel: active, readonly: opts.readonly }) +
      '</div>' +
      '<div class="edu-pagoda-workspace__table">' +
      renderPagodaLevelTable(levels, { activeLevel: active, readonly: opts.readonly }) +
      '</div></div></div>'
    )
  }

  function renderPagodaSummaryPanel() {
    var presets = global.EduMock.getPagodaPresets()
    var opts = presets.map(function (p) {
      return { label: p.name, value: p.id }
    })
    var preset = global.EduMock.getPagodaById(state.pagodaId)
    var crowd = formatPagodaCrowd(preset)
    var levelCount = (state.pagodaLevels || []).length
    var itemCount = pagodaItemCount(state.pagodaLevels)
    return (
      '<aside class="screen-score-panel thr-side-panel">' +
      '<div class="screen-score-panel__label">宝塔汇总</div>' +
      '<div class="screen-score-panel__body">' +
      '<div class="thr-summary-row thr-summary-row--stack"><em><span class="is-required">*</span>方案名称</em>' +
      '<label class="hy-input hy-input--block"><input data-pg-title maxlength="50" value="' +
      escapeAttr(state.pagodaTitle) +
      '" placeholder="请输入方案名称" /><span class="hy-input__suffix edu-input-count" data-pg-title-count>' +
      countText(state.pagodaTitle, 50) +
      '</span></label></div>' +
      '<div class="thr-summary-row thr-summary-row--stack"><em>宝塔方案</em>' +
      '<div id="edu-pagoda-select" data-hy-select data-clearable="false" data-filterable="true" data-placeholder="搜索并选择宝塔方案" data-value="' +
      escapeAttr(state.pagodaId) +
      '" data-options=\'' +
      JSON.stringify(opts).replace(/'/g, '&#39;') +
      "'></div></div>" +
      '<div class="thr-summary-rows">' +
      '<div class="thr-summary-row"><em>适用人群</em><span>' +
      escapeHtml(crowd) +
      '</span></div>' +
      '<div class="thr-summary-row"><em>层级数</em><span>' +
      levelCount +
      ' 层</span></div>' +
      '<div class="thr-summary-row"><em>食物类型</em><span>' +
      itemCount +
      ' 项</span></div>' +
      '<div class="thr-summary-row"><em>开具人</em><span>李营养（demo）</span></div>' +
      '<div class="thr-summary-row"><em>开具科室</em>' +
      '<div id="edu-pagoda-dept" data-hy-select data-clearable="false" data-filterable="false" data-placeholder="开具科室" data-value="' +
      escapeAttr(state.pagodaDept || '营养科') +
      '" data-options=\'' +
      eduDeptOptionsJson() +
      "'></div></div>" +
      '</div></div>' +
      '<div class="screen-form-actions">' +
      '<button type="button" class="hy-btn hy-btn--ghost" data-edu-back>返回</button>' +
      '<button type="button" class="hy-btn hy-btn--primary" data-edu-submit>确认</button>' +
      '</div></aside>'
    )
  }

  function renderPagodaForm(patient) {
    return (
      '<div class="screen-form-page edu-form-page thr-order-page edu-pagoda-page">' +
      renderFormToolbar('新建膳食宝塔方案') +
      '<div class="screen-form-layout">' +
      '<div class="screen-form-main thr-order__main">' +
      '<div class="edu-pagoda-main">' +
      renderPagodaWorkspace({ readonly: false }) +
      '</div></div>' +
      renderPagodaSummaryPanel() +
      '</div>' +
      (patient ? renderRecommendFloat(patient) : '') +
      '</div>'
    )
  }

  function renderForm(patient) {
    if (state.formType === 'exercise') return renderExerciseForm(patient)
    if (state.formType === 'recipe') return renderRecipeForm(patient)
    if (state.formType === 'exchange') return renderExchangeForm(patient)
    if (state.formType === 'pagoda') return renderPagodaForm(patient)
    return renderEduForm(patient)
  }

  function renderDetail(patient) {
    var record = global.EduMock.getRecordById(patient.id, state.recordId)
    if (!record) return renderEmptyRight()
    var ops =
      '<div class="ops edu-panel-hd__ops">' +
      '<button type="button" class="hy-btn hy-btn--ghost hy-btn--sm" data-edu-back>返回</button> ' +
      '<button type="button" class="hy-btn hy-btn--secondary hy-btn--sm" data-edu-print>打印</button> ' +
      (global.HyWidgets && global.HyWidgets.linkBtn
        ? global.HyWidgets.linkBtn('data-edu-delete', record.id, '删除')
        : '<button type="button" class="hy-btn hy-btn--link hy-btn--danger hy-btn--sm" data-edu-delete="' +
          escapeAttr(record.id) +
          '">删除</button>') +
      '</div>'

    var body = ''
    if (record.type === 'edu') {
      body =
        '<div class="edu-detail-meta">' +
        '<div><span class="edu-detail-meta__label">宣教描述</span>' +
        escapeHtml(record.desc || '-') +
        '</div></div>' +
        '<div class="edu-section-title"><span>宣教内容</span></div>' +
        '<div class="edu-content-view">' +
        (record.content || '') +
        '</div>'
    } else if (record.type === 'exercise') {
      var exTotal =
        record.totalKcal != null
          ? record.totalKcal
          : (record.items || []).reduce(function (s, it) {
              var once = Number(it.kcal) || 0
              var n = Math.max(1, Number(it.freqCount) || 1)
              return s + once * n
            }, 0)
      body =
        '<div class="edu-detail-meta">' +
        '<div><span class="edu-detail-meta__label">体重</span>' +
        escapeHtml(record.weightKg != null ? record.weightKg : '-') +
        ' kg</div>' +
        '<div><span class="edu-detail-meta__label">运动消耗总量</span><b>' +
        escapeHtml(exTotal) +
        '</b> kcal</div></div>' +
        '<div class="hy-table-wrap"><table class="hy-table edu-ex-table"><thead><tr>' +
        '<th>运动项目</th><th class="is-num">MET</th><th>频次</th><th class="is-num">次数</th><th class="is-num">min/次</th><th class="is-num">单次消耗</th>' +
        '</tr></thead><tbody>' +
        (record.items || [])
          .map(function (it) {
            var mins = it.durationMin != null ? it.durationMin : it.duration
            return (
              '<tr><td>' +
              escapeHtml(it.name) +
              '</td><td class="is-num">' +
              escapeHtml(it.met) +
              '</td><td>' +
              escapeHtml(exercisePeriodLabel(it.freqPeriod || 'week')) +
              '</td><td class="is-num">' +
              escapeHtml(it.freqCount || '-') +
              '</td><td class="is-num">' +
              escapeHtml(mins) +
              '</td><td class="is-num">' +
              escapeHtml(it.kcal) +
              '</td></tr>'
            )
          })
          .join('') +
        '</tbody></table></div>'
    } else if (record.type === 'recipe') {
      prepareRecipeDetailPlan(record)
      var recipeNutri = global.EduMock.sumPlanNutrients(state.recipePlan || [])
      body =
        '<div class="edu-detail-meta">' +
        '<div><span class="edu-detail-meta__label">能量</span><b>' +
        escapeHtml(recipeNutri.energy) +
        '</b> kcal</div>' +
        '<div><span class="edu-detail-meta__label">蛋白质</span><b>' +
        escapeHtml(recipeNutri.protein) +
        '</b> g</div>' +
        '<div><span class="edu-detail-meta__label">脂肪</span><b>' +
        escapeHtml(recipeNutri.fat) +
        '</b> g</div>' +
        '<div><span class="edu-detail-meta__label">碳水化合物</span><b>' +
        escapeHtml(recipeNutri.carb) +
        '</b> g</div></div>' +
        '<div class="edu-recipe-detail">' +
        renderRecipeWorkspace({ readonly: true }) +
        '</div>'
    } else if (record.type === 'exchange') {
      body =
        '<div class="edu-detail-meta">' +
        '<div><span class="edu-detail-meta__label">目标热量</span><b>' +
        escapeHtml(record.kcal) +
        ' kcal</b></div>' +
        '<div><span class="edu-detail-meta__label">供能比 P/F/C</span>' +
        escapeHtml(record.ratios) +
        '</div></div>' +
        renderExchangeMealList(record.meals, { readonly: true, emptyHtml: '' })
    } else if (record.type === 'pagoda') {
      body = renderPagodaWorkspace({
        title: record.title || record.pagodaName || '膳食宝塔',
        levels: record.levels || [],
        activeLevel: null,
        readonly: true,
      })
    }

    return (
      '<div class="edu-panel-page">' +
      '<div class="edu-panel-hd">' +
      '<div><div class="screen-title">' +
      escapeHtml(record.title || '营养宣教详情') +
      '</div>' +
      '<div class="screen-hint">' +
      escapeHtml(record.createdAt || '-') +
      ' · ' +
      escapeHtml(record.operator || '-') +
      ' · ' +
      escapeHtml(record.dept || (patient && patient.dept) || '-') +
      '</div></div>' +
      ops +
      '</div>' +
      '<div class="edu-panel-body">' +
      body +
      '</div></div>'
    )
  }

  function render(patient) {
    if (state.mode === 'form') return renderForm(patient)
    var right = state.mode === 'detail' ? renderDetail(patient) : renderEmptyRight()
    return (
      '<div class="edu-split">' +
      renderLeftList(patient.id) +
      '<div class="edu-split__main">' +
      right +
      '</div></div>'
    )
  }

  function syncEduFromDom(bodyEl) {
    if (!bodyEl) return
    var name = bodyEl.querySelector('[data-edu-name]')
    var desc = bodyEl.querySelector('[data-edu-desc]')
    var content = bodyEl.querySelector('[data-edu-content]')
    if (name) state.eduName = name.value
    if (desc) state.eduDesc = desc.value
    if (content) state.eduContent = content.innerHTML
    if (global.HyWidgets && global.HyWidgets.getValue && bodyEl.querySelector('#edu-edu-dept')) {
      var deptVal = global.HyWidgets.getValue('edu-edu-dept')
      if (deptVal) state.eduDept = deptVal
    }
  }

  function syncExerciseFromDom(bodyEl) {
    if (!bodyEl) return
    var title = bodyEl.querySelector('[data-ex-title]')
    if (title) state.exerciseTitle = title.value
    var w = bodyEl.querySelector('[data-ex-weight]')
    if (w) state.exerciseWeight = Number(w.value) || 60
    if (global.HyWidgets && global.HyWidgets.getValue) {
      if (bodyEl.querySelector('#edu-ex-catalog-type')) {
        var catType = global.HyWidgets.getValue('edu-ex-catalog-type')
        state.exerciseTypeId = catType == null ? '' : String(catType)
      }
      if (bodyEl.querySelector('#edu-ex-dept')) {
        var deptVal = global.HyWidgets.getValue('edu-ex-dept')
        if (deptVal) state.exerciseDept = deptVal
      }
      ;(state.exerciseItems || []).forEach(function (it, idx) {
        var freqSel = global.HyWidgets.getValue('edu-ex-row-freq-' + idx)
        if (freqSel) it.freqPeriod = freqSel
      })
    }
    bodyEl.querySelectorAll('[data-ex-count]').forEach(function (input) {
      var idx = Number(input.getAttribute('data-ex-count'))
      if (!state.exerciseItems[idx]) return
      state.exerciseItems[idx].freqCount = Math.max(1, Number(input.value) || 1)
    })
    bodyEl.querySelectorAll('[data-ex-dur]').forEach(function (input) {
      var idx = Number(input.getAttribute('data-ex-dur'))
      if (!state.exerciseItems[idx]) return
      var min = Math.max(1, Number(input.value) || 1)
      state.exerciseItems[idx].durationMin = min
      state.exerciseItems[idx].duration = min
    })
    recomputeExerciseKcals()
  }

  function syncSmartFromDom(bodyEl) {
    if (!bodyEl) return
    var title = bodyEl.querySelector('[data-recipe-title]')
    if (title) state.recipeTitle = title.value
    var kw = bodyEl.querySelector('[data-recipe-kw]')
    if (kw) state.recipeKw = kw.value
    if (!global.HyWidgets || !global.HyWidgets.getValue) return
    if (bodyEl.querySelector('#edu-recipe-dept')) {
      var deptVal = global.HyWidgets.getValue('edu-recipe-dept')
      if (deptVal) state.recipeDept = deptVal
    }
    ;[
      ['edu-recipe-f-category', 'category'],
      ['edu-recipe-f-meal', 'meal'],
      ['edu-recipe-f-dishType', 'dishType'],
      ['edu-recipe-f-nutritionTrait', 'nutritionTrait'],
      ['edu-recipe-f-dietCrowd', 'dietCrowd'],
      ['edu-recipe-f-taste', 'taste'],
      ['edu-recipe-f-cuisine', 'cuisine'],
      ['edu-recipe-f-dietType', 'dietType'],
      ['edu-recipe-f-cookMethod', 'cookMethod'],
    ].forEach(function (pair) {
      if (!bodyEl.querySelector('#' + pair[0])) return
      var fv = global.HyWidgets.getValue(pair[0])
      if (!state.recipeFilters) state.recipeFilters = {}
      state.recipeFilters[pair[1]] = fv || ''
    })
    var day = activeRecipeDay()
    ;(day.items || []).forEach(function (it, idx) {
      var mealId = 'edu-recipe-meal-' + idx
      var mv = global.HyWidgets.getValue(mealId)
      if (mv) it.meal = mv
      var qtyInp = bodyEl.querySelector('[data-recipe-qty="' + idx + '"]')
      if (qtyInp) scaleItemNutrients(it, qtyInp.value)
    })
  }

  function scaleItemNutrients(it, qty) {
    if (!it._base) {
      it._base = {
        energy: Number(it.energy) || 0,
        protein: Number(it.protein) || 0,
        fat: Number(it.fat) || 0,
        carb: Number(it.carb) || 0,
      }
      it.qty = it.qty != null ? it.qty : 1
    }
    var q = Number(qty) || 1
    it.qty = q
    it.amount = q + '份'
    it.energy = Math.round(it._base.energy * q)
    it.protein = +(it._base.protein * q).toFixed(1)
    it.fat = +(it._base.fat * q).toFixed(1)
    it.carb = +(it._base.carb * q).toFixed(1)
  }

  function syncExchangeFromDom(bodyEl) {
    if (!bodyEl) return
    var title = bodyEl.querySelector('[data-exch-title]')
    if (title) state.exchTitle = title.value
    if (global.HyWidgets && global.HyWidgets.getValue && bodyEl.querySelector('#edu-exch-dept')) {
      var deptVal = global.HyWidgets.getValue('edu-exch-dept')
      if (deptVal) state.exchDept = deptVal
    }
  }

  function syncPagodaFromDom(bodyEl) {
    if (!bodyEl) return
    var title = bodyEl.querySelector('[data-pg-title]')
    if (title) state.pagodaTitle = title.value
    if (global.HyWidgets && global.HyWidgets.getValue && bodyEl.querySelector('#edu-pagoda-dept')) {
      var deptVal = global.HyWidgets.getValue('edu-pagoda-dept')
      if (deptVal) state.pagodaDept = deptVal
    }
    if (!state.pagodaLevels) return
    bodyEl.querySelectorAll('[data-pg-suggest]').forEach(function (input) {
      var key = String(input.getAttribute('data-pg-suggest') || '')
      var parts = key.split('-')
      var li = Number(parts[0])
      var ii = Number(parts[1])
      if (state.pagodaLevels[li] && state.pagodaLevels[li].items && state.pagodaLevels[li].items[ii]) {
        state.pagodaLevels[li].items[ii].suggest = Number(input.value) || 0
      }
    })
  }

  function syncDraftFromDom(bodyEl) {
    if (!isFormEditing() || !bodyEl) return
    if (state.formType === 'edu') syncEduFromDom(bodyEl)
    else if (state.formType === 'exercise') syncExerciseFromDom(bodyEl)
    else if (state.formType === 'recipe') syncSmartFromDom(bodyEl)
    else if (state.formType === 'exchange') syncExchangeFromDom(bodyEl)
    else if (state.formType === 'pagoda') syncPagodaFromDom(bodyEl)
  }

  function buildRecordPayload(patient) {
    var base = {
      createdAt: nowStr(),
      operator: '当前用户',
      dept: (patient && patient.dept) || '-',
    }
    if (state.formType === 'edu') {
      return Object.assign(base, {
        type: 'edu',
        title: String(state.eduName || '').trim(),
        desc: String(state.eduDesc || '').trim(),
        content: state.eduContent || '',
        dept: state.eduDept || base.dept,
      })
    }
    if (state.formType === 'exercise') {
      return Object.assign(base, {
        type: 'exercise',
        title: String(state.exerciseTitle || '').trim() || '运动指导方案',
        items: (state.exerciseItems || []).map(function (it) {
          return Object.assign({}, it, {
            weightKg: state.exerciseWeight,
            durationMin: it.durationMin != null ? it.durationMin : it.duration,
            duration: it.durationMin != null ? it.durationMin : it.duration,
            freqPeriod: it.freqPeriod || 'week',
            freqCount: it.freqCount || 3,
            freq:
              exercisePeriodLabel(it.freqPeriod) +
              (it.freqCount || 3) +
              '次',
          })
        }),
        totalKcal: exerciseTotalKcal(),
        weightKg: state.exerciseWeight,
        dept: state.exerciseDept || base.dept,
      })
    }
    if (state.formType === 'recipe') {
      return Object.assign(base, {
        type: 'recipe',
        title: String(state.recipeTitle || '').trim() || '食谱推荐',
        method: 'builder',
        classicId: state.classicId,
        days: (state.recipePlan || []).length,
        plan: state.recipePlan,
        conditions: state.smartOpen ? Object.assign({}, state.smart) : null,
        dept: state.recipeDept || base.dept,
      })
    }
    if (state.formType === 'exchange') {
      return Object.assign(base, {
        type: 'exchange',
        title: String(state.exchTitle || '').trim() || '食物交换份食谱',
        kcal: state.exchKcal,
        ratios: state.exchP + '/' + state.exchF + '/' + state.exchC,
        portions: state.exchPortions,
        meals: state.exchMeals || [],
        dept: state.exchDept || base.dept,
      })
    }
    if (state.formType === 'pagoda') {
      var preset = global.EduMock.getPagodaById(state.pagodaId)
      return Object.assign(base, {
        type: 'pagoda',
        title: String(state.pagodaTitle || '').trim() || (preset && preset.name) || '膳食宝塔方案',
        pagodaId: state.pagodaId,
        pagodaName: preset ? preset.name : '',
        levels: state.pagodaLevels,
        dept: state.pagodaDept || base.dept,
      })
    }
    return base
  }

  function validateBeforeSubmit() {
    if (state.formType === 'edu') {
      if (!String(state.eduName || '').trim()) {
        toast('请填写宣教名称', 'warning')
        return false
      }
      if (!String(state.eduContent || '').replace(/<[^>]+>/g, '').trim()) {
        toast('请填写宣教内容', 'warning')
        return false
      }
    }
    if (state.formType === 'exercise') {
      if (!String(state.exerciseTitle || '').trim()) {
        toast('请填写方案名称', 'warning')
        return false
      }
      if (!(state.exerciseItems && state.exerciseItems.length)) {
        toast('请至少添加一项运动', 'warning')
        return false
      }
    }
    if (state.formType === 'recipe') {
      if (!String(state.recipeTitle || '').trim()) {
        toast('请填写食谱名称', 'warning')
        return false
      }
      var hasLines = (state.recipePlan || []).some(function (d) {
        return d.items && d.items.length
      })
      if (!hasLines) {
        toast('请先添加菜品或快捷生成食谱', 'warning')
        return false
      }
    }
    if (state.formType === 'exchange') {
      if (!String(state.exchTitle || '').trim()) {
        toast('请填写方案名称', 'warning')
        return false
      }
      if (!(global.EduMock.hasExchangePlan && global.EduMock.hasExchangePlan(state.exchMeals))) {
        toast('请先快捷生成食谱清单', 'warning')
        return false
      }
    }
    if (state.formType === 'pagoda') {
      if (!String(state.pagodaTitle || '').trim()) {
        toast('请填写方案名称', 'warning')
        return false
      }
      if (!(state.pagodaLevels && state.pagodaLevels.length)) {
        toast('请完善宝塔层设置', 'warning')
        return false
      }
    }
    return true
  }

  function submitForm(patient, rerender) {
    if (!validateBeforeSubmit()) return
    var row = global.EduMock.addRecord(patient.id, buildRecordPayload(patient))
    openDetail(row.id)
    toast('已确认')
    rerender()
  }

  function handleBack(rerender) {
    if (!isFormEditing()) {
      resetDraft()
      rerender()
      return
    }
    requestLeaveForm(function () {
      rerender()
    })
  }

  function openTplPicker(rerender) {
    if (!global.TplModalUI) return
    global.TplModalUI.openImport({
      modalId: 'edu-tpl-modal',
      title: '引入宣教模板',
      getList: function (scope) {
        return global.EduMock.getTemplates(scope)
      },
      getById: function (id) {
        return global.EduMock.getTemplateById(id)
      },
      renderDetail: function (tpl) {
        if (!tpl) return global.TplModalUI.renderDetailShell({})
        return global.TplModalUI.renderDetailShell({
          name: tpl.name,
          desc: tpl.desc || '-',
          bodyHtml: global.TplModalUI.renderPreviewBlock(
            '宣教内容',
            '<div class="edu-tpl-preview">' + (tpl.content || '-') + '</div>',
          ),
        })
      },
      onImport: function (tpl, mode) {
        applyEduTemplate(tpl, mode === 'replace')
        toast('已引入模板「' + tpl.name + '」')
        rerender()
      },
    })
  }

  function normalizeRecipeTplDays(tpl) {
    if (!tpl) return []
    if (tpl.days && tpl.days.length) return tpl.days
    if (tpl.meals && tpl.meals.length) return tpl.meals
    return []
  }

  function fmtRecipeNum(n) {
    var v = Number(n)
    if (!isFinite(v)) return '-'
    return String(Math.round(v * 1000) / 1000)
  }

  function renderRecipeTplDayTable(items) {
    var total = { energy: 0, protein: 0, fat: 0, carb: 0 }
    var rows = (items || [])
      .map(function (it) {
        var e = Number(it.energy) || 0
        var p = Number(it.protein) || 0
        var c = Number(it.carb) || 0
        var f = Number(it.fat) || 0
        total.energy += e
        total.protein += p
        total.carb += c
        total.fat += f
        return (
          '<tr><td>' +
          escapeHtml(it.meal || '-') +
          '</td><td>' +
          escapeHtml(it.dish || '-') +
          '</td><td class="thr-diet-ing" data-tip="' +
          escapeAttr(it.food || '') +
          '">' +
          escapeHtml(it.food || '-') +
          '</td><td class="thr-diet-num">' +
          escapeHtml(it.amount != null ? it.amount : '-') +
          '</td><td class="thr-diet-num">' +
          fmtRecipeNum(e) +
          '</td><td class="thr-diet-num">' +
          fmtRecipeNum(p) +
          '</td><td class="thr-diet-num">' +
          fmtRecipeNum(c) +
          '</td><td class="thr-diet-num">' +
          fmtRecipeNum(f) +
          '</td></tr>'
        )
      })
      .join('')
    if (!rows) {
      rows = '<tr><td colspan="8" class="screen-empty">当日暂无明细</td></tr>'
    } else {
      rows +=
        '<tr class="thr-tpl-day-total"><td colspan="4">合计</td>' +
        '<td class="thr-diet-num">' +
        fmtRecipeNum(total.energy) +
        '</td><td class="thr-diet-num">' +
        fmtRecipeNum(total.protein) +
        '</td><td class="thr-diet-num">' +
        fmtRecipeNum(total.carb) +
        '</td><td class="thr-diet-num">' +
        fmtRecipeNum(total.fat) +
        '</td></tr>'
    }
    return (
      '<div class="hy-table-wrap thr-tpl-detail__table">' +
      '<table class="hy-table thr-tpl-diet-table"><thead><tr>' +
      '<th style="width:72px">餐次</th><th>菜名</th><th>食材名称</th>' +
      '<th style="width:96px">用量(g或ml)</th>' +
      '<th style="width:88px">能量(kcal)</th><th style="width:80px">蛋白质(g)</th>' +
      '<th style="width:80px">碳水(g)</th><th style="width:72px">脂肪(g)</th>' +
      '</tr></thead><tbody>' +
      rows +
      '</tbody></table></div>'
    )
  }

  function renderRecipeTplDetail(tpl, activeDay) {
    if (!tpl) {
      return global.TplModalUI
        ? global.TplModalUI.renderDetailShell({})
        : '<div class="thr-tpl-empty">暂未选择模板</div>'
    }
    var days = normalizeRecipeTplDays(tpl)
    var idx = activeDay != null ? activeDay : 0
    if (idx < 0 || idx >= days.length) idx = 0
    var tabs = days
      .map(function (d, i) {
        var label = d.label || '方案' + (d.day || i + 1)
        return (
          '<button type="button" class="thr-tpl-daytab thr-tpl-daytab--plain' +
          (i === idx ? ' is-active' : '') +
          '" data-edu-recipe-tpl-day="' +
          i +
          '">' +
          escapeHtml(label) +
          '</button>'
        )
      })
      .join('')
    var body =
      (days.length
        ? '<div class="thr-tpl-daytabs">' +
          tabs +
          '</div><div class="thr-tpl-day-panel">' +
          renderRecipeTplDayTable(days[idx].items) +
          '</div>'
        : '<div class="thr-tpl-empty">模板暂无食谱明细</div>')
    return (
      '<div class="thr-tpl-detail">' +
      '<h4 class="thr-tpl-detail__title">' +
      escapeHtml(tpl.name) +
      '</h4>' +
      '<div class="thr-tpl-detail__desc">模板描述：' +
      escapeHtml(tpl.desc || '-') +
      '</div>' +
      body +
      '</div>'
    )
  }

  function applyEduTemplate(tpl, replace) {
    if (!tpl) return false
    if (replace || !String(state.eduName || '').trim()) state.eduName = tpl.name
    if (replace || !String(state.eduDesc || '').trim()) {
      state.eduDesc = tpl.desc || tpl.name
    }
    var emptyContent = !String(state.eduContent || '').replace(/<[^>]+>/g, '').trim()
    if (replace || emptyContent) {
      state.eduContent = tpl.content || ''
    } else {
      state.eduContent = (state.eduContent || '') + (tpl.content || '')
    }
    return true
  }

  function applyRecommend(key, rerender) {
    var parts = String(key || '').split(':')
    var kind = parts[0]
    var refId = parts.slice(1).join(':')
    if (kind !== state.formType) {
      toast('请在对应类型开具页应用该推荐', 'warning')
      return
    }
    if (kind === 'edu') {
      var eduTpl = global.EduMock.getTemplateById(refId)
      if (!eduTpl) {
        toast('未找到宣教模板', 'warning')
        return
      }
      applyEduTemplate(eduTpl, true)
      toast('已应用「' + eduTpl.name + '」')
      rerender()
      return
    }
    if (kind === 'recipe') {
      var recipeTpl = global.EduMock.getRecipeTemplateById(refId)
      if (!recipeTpl) {
        toast('未找到食谱模板', 'warning')
        return
      }
      var ok = applyRecipeTemplate(recipeTpl, true)
      if (ok === false) return
      toast('已应用「' + recipeTpl.name + '」')
      rerender()
      return
    }
    if (kind === 'exercise') {
      var exTpl = global.EduMock.getExerciseTemplateById(refId)
      if (!exTpl) {
        toast('未找到运动方案', 'warning')
        return
      }
      applyExerciseTemplate(exTpl, true)
      toast('已应用「' + exTpl.name + '」')
      rerender()
      return
    }
    if (kind === 'exchange') {
      var exchTpl = global.EduMock.getExchangeTemplateById(refId)
      if (!exchTpl) {
        toast('未找到交换份方案', 'warning')
        return
      }
      applyExchangeTemplate(exchTpl)
      toast('已应用「' + exchTpl.name + '」')
      rerender()
      return
    }
    if (kind === 'pagoda') {
      var pg = global.EduMock.getPagodaById(refId)
      if (!pg) {
        toast('未找到宝塔方案', 'warning')
        return
      }
      state.pagodaId = pg.id
      state.pagodaTitle = pg.name || state.pagodaTitle || ''
      state.pagodaLevels = JSON.parse(JSON.stringify(pg.levels || []))
      state.pagodaActiveLevel = 0
      toast('已应用「' + pg.name + '」')
      rerender()
    }
  }

  function applyExerciseTemplate(tpl, replace) {
    if (!tpl) return false
    var rows = (tpl.items || []).map(function (it) {
      return normalizeExerciseItem(it)
    })
    if (!rows.length) {
      toast('模板暂无运动项目', 'warning')
      return false
    }
    recomputeExerciseKcals()
    rows.forEach(function (r) {
      r.kcal = exerciseSessionKcal(r)
    })
    if (replace || !(state.exerciseItems && state.exerciseItems.length)) {
      state.exerciseItems = rows
    } else {
      state.exerciseItems = state.exerciseItems.concat(rows)
    }
    recomputeExerciseKcals()
    if (replace || !String(state.exerciseTitle || '').trim()) {
      state.exerciseTitle = tpl.name
    }
    return true
  }

  function openExerciseSaveTpl(rerender) {
    syncExerciseFromDom(document.getElementById('tab-body'))
    if (!String(state.exerciseTitle || '').trim()) {
      toast('请先填写方案名称', 'warning')
      return
    }
    if (!(state.exerciseItems && state.exerciseItems.length)) {
      toast('请先添加运动项目', 'warning')
      return
    }
    if (!global.TplModalUI) return
    var cats = global.EduMock.EXERCISE_CATEGORIES || ['经典运动处方', '个人常用']
    global.TplModalUI.openSave({
      modalId: 'edu-exercise-save-tpl-modal',
      title: '存为运动模板',
      categories: cats,
      defaultCategory: '个人常用',
      defaultName: state.exerciseTitle || '',
      defaultDesc: '',
      nameMax: 50,
      descMax: 120,
      onConfirm: function (form) {
        if (global.EduMock.hasExerciseTemplateName(form.name)) {
          toast('模板名称已存在，请更换名称', 'warning')
          return false
        }
        global.EduMock.addExerciseTemplate({
          name: form.name,
          desc: form.desc,
          category: form.category,
          crowd: '',
          items: (state.exerciseItems || []).map(function (it) {
            return {
              exerciseId: it.exerciseId,
              name: it.name,
              met: it.met,
              typeId: it.typeId,
              typeName: it.typeName,
              freqPeriod: it.freqPeriod || 'week',
              freqCount: it.freqCount || 3,
              durationMin: it.durationMin || it.duration || 30,
              duration: it.durationMin || it.duration || 30,
              freq:
                exercisePeriodLabel(it.freqPeriod) +
                (it.freqCount || 3) +
                '次',
            }
          }),
          scope: 'personal',
        })
        toast('已存为个人模板：' + form.name)
        if (rerender) rerender()
      },
    })
  }

  function openExerciseTplPicker(rerender) {
    if (!global.TplModalUI) {
      toast('模板组件未加载', 'warning')
      return
    }
    global.TplModalUI.openImport({
      modalId: 'edu-exercise-tpl-modal',
      title: '引入运动处方模板',
      getList: function (scope) {
        return global.EduMock.getExerciseTemplates(scope)
      },
      getById: function (id) {
        return global.EduMock.getExerciseTemplateById(id)
      },
      renderDetail: function (tpl) {
        if (!tpl) return global.TplModalUI.renderDetailShell({})
        var w = state.exerciseWeight || 60
        var rows = (tpl.items || [])
          .map(function (it) {
            var period = exercisePeriodLabel(it.freqPeriod || 'week')
            var count = it.freqCount || 3
            var mins = it.durationMin != null ? it.durationMin : it.duration || 30
            var kcal = global.EduMock.calcExerciseKcal(it.met, mins, w)
            return (
              '<tr><td>' +
              escapeHtml(it.name) +
              '</td><td class="is-num">' +
              escapeHtml(it.met) +
              '</td><td>' +
              escapeHtml(period) +
              '</td><td class="is-num">' +
              escapeHtml(count) +
              '</td><td class="is-num">' +
              escapeHtml(mins) +
              '</td><td class="is-num">' +
              escapeHtml(kcal) +
              '</td></tr>'
            )
          })
          .join('')
        return global.TplModalUI.renderDetailShell({
          name: tpl.name,
          desc: tpl.desc || '-',
          bodyHtml: global.TplModalUI.renderPreviewBlock(
            '运动明细',
            '<div class="hy-table-wrap"><table class="hy-table"><thead><tr>' +
              '<th>运动名称</th><th style="width:64px" class="is-num">MET</th>' +
              '<th style="width:72px">频次</th><th style="width:64px" class="is-num">次数</th>' +
              '<th style="width:72px" class="is-num">min/次</th>' +
              '<th style="width:88px" class="is-num">单次消耗</th>' +
              '</tr></thead><tbody>' +
              (rows || '<tr><td colspan="6" class="screen-empty">暂无明细</td></tr>') +
              '</tbody></table></div>',
          ),
        })
      },
      onImport: function (tpl, mode) {
        var ok = applyExerciseTemplate(tpl, mode === 'replace')
        if (ok === false) return false
        toast('已引入模板「' + tpl.name + '」')
        if (rerender) rerender()
      },
    })
  }

  function applyExchangeTemplate(tpl) {
    if (!tpl) return false
    state.exchTitle = tpl.name || state.exchTitle || ''
    state.exchKcal = tpl.kcal != null ? tpl.kcal : state.exchKcal
    state.exchP = tpl.proteinPct != null ? tpl.proteinPct : state.exchP
    state.exchF = tpl.fatPct != null ? tpl.fatPct : state.exchF
    state.exchC = tpl.carbPct != null ? tpl.carbPct : state.exchC
    if (tpl.portions && tpl.portions.rows) {
      state.exchPortions = JSON.parse(JSON.stringify(tpl.portions))
    } else {
      state.exchPortions = global.EduMock.calcExchangePortions(
        state.exchKcal,
        state.exchP,
        state.exchF,
        state.exchC,
      )
    }
    var plan = tpl.meals ? global.EduMock.normalizeExchangeMeals(JSON.parse(JSON.stringify(tpl.meals))) : null
    state.exchMeals =
      plan || global.EduMock.buildExchangeMealList(state.exchPortions.rows)
    return true
  }

  function openExchangeSaveTpl(rerender) {
    if (!state.exchPortions) {
      toast('请先计算每日建议份数', 'warning')
      return
    }
    if (!global.TplModalUI) return
    var cats = global.EduMock.EXCHANGE_CATEGORIES || ['疾病能量方案', '一般方案', '个人常用']
    global.TplModalUI.openSave({
      modalId: 'edu-exchange-save-tpl-modal',
      title: '存为交换份模板',
      categories: cats,
      defaultCategory: '个人常用',
      defaultName: state.exchTitle || '',
      defaultDesc: '',
      nameMax: 50,
      descMax: 120,
      onConfirm: function (form) {
        if (global.EduMock.hasExchangeTemplateName(form.name)) {
          toast('模板名称已存在，请更换名称', 'warning')
          return false
        }
        global.EduMock.addExchangeTemplate({
          name: form.name,
          desc: form.desc,
          category: form.category,
          crowd: '',
          kcal: state.exchKcal,
          proteinPct: state.exchP,
          fatPct: state.exchF,
          carbPct: state.exchC,
          portions: state.exchPortions
            ? JSON.parse(JSON.stringify(state.exchPortions))
            : null,
          meals: state.exchMeals ? JSON.parse(JSON.stringify(state.exchMeals)) : [],
          scope: 'personal',
        })
        toast('已存为个人模板：' + form.name)
        if (rerender) rerender()
      },
    })
  }

  function openExchangeTplPicker(rerender) {
    if (!global.TplModalUI) {
      toast('模板组件未加载', 'warning')
      return
    }
    global.TplModalUI.openImport({
      modalId: 'edu-exchange-tpl-modal',
      title: '引入交换份模板',
      getList: function (scope) {
        return global.EduMock.getExchangeTemplates(scope)
      },
      getById: function (id) {
        return global.EduMock.getExchangeTemplateById(id)
      },
      renderDetail: function (tpl) {
        if (!tpl) return global.TplModalUI.renderDetailShell({})
        var portions =
          tpl.portions ||
          global.EduMock.calcExchangePortions(
            tpl.kcal,
            tpl.proteinPct,
            tpl.fatPct,
            tpl.carbPct,
          )
        var rows = (portions.rows || [])
          .map(function (r) {
            return (
              '<tr><td>' +
              escapeHtml(r.name) +
              '</td><td class="is-num">' +
              escapeHtml(r.servings) +
              '</td><td class="is-num">' +
              escapeHtml(r.energy) +
              '</td><td class="is-num">' +
              escapeHtml(r.protein) +
              '</td><td class="is-num">' +
              escapeHtml(r.fat) +
              '</td><td class="is-num">' +
              escapeHtml(r.carb) +
              '</td></tr>'
            )
          })
          .join('')
        return global.TplModalUI.renderDetailShell({
          name: tpl.name,
          desc: tpl.desc || '-',
          bodyHtml:
            '<div class="edu-detail-meta">' +
            '<div><span class="edu-detail-meta__label">目标热量</span><b>' +
            escapeHtml(tpl.kcal) +
            '</b> kcal</div>' +
            '<div><span class="edu-detail-meta__label">供能比 P/F/C</span>' +
            escapeHtml(tpl.proteinPct + '/' + tpl.fatPct + '/' + tpl.carbPct) +
            '</div></div>' +
            global.TplModalUI.renderPreviewBlock(
              '类型份数',
              '<div class="hy-table-wrap"><table class="hy-table"><thead><tr>' +
                '<th>食物类型</th><th style="width:72px" class="is-num">份数</th>' +
                '<th style="width:72px" class="is-num">能量</th><th style="width:64px" class="is-num">蛋白</th>' +
                '<th style="width:64px" class="is-num">脂肪</th><th style="width:64px" class="is-num">碳水</th>' +
                '</tr></thead><tbody>' +
                (rows || '<tr><td colspan="6" class="screen-empty">暂无</td></tr>') +
                '</tbody></table></div>',
            ),
        })
      },
      onImport: function (tpl) {
        applyExchangeTemplate(tpl)
        toast('已引入模板「' + tpl.name + '」')
        if (rerender) rerender()
      },
    })
  }

  function applyRecipeTemplate(tpl, replace) {
    var days = normalizeRecipeTplDays(tpl).map(function (d, i) {
      return {
        day: d.day || i + 1,
        items: JSON.parse(JSON.stringify(d.items || [])),
      }
    })
    if (!days.length) {
      toast('模板暂无食谱明细', 'warning')
      return false
    }
    var startIso =
      (state.recipePlan && state.recipePlan[0] && state.recipePlan[0].dateKey) ||
      formatRecipeIsoDate(new Date())
    if (replace || !(state.recipePlan && state.recipePlan.length && recipeItemCount())) {
      state.recipePlan = stampRecipePlanDates(days, startIso)
    } else {
      days.forEach(function (d) {
        var exist = state.recipePlan.find(function (x) {
          return x.day === d.day
        })
        if (exist) {
          exist.items = (exist.items || []).concat(d.items)
        } else {
          state.recipePlan.push(d)
        }
      })
      state.recipePlan.sort(function (a, b) {
        return a.day - b.day
      })
      stampRecipePlanDates(state.recipePlan, startIso)
    }
    state.classicId = tpl.id
    state.recipeDays = state.recipePlan.length
    state.recipeDay = state.recipePlan[0].day
    if (replace || !String(state.recipeTitle || '').trim()) {
      state.recipeTitle = tpl.name
    }
    return true
  }

  function openRecipeTplPicker(rerender) {
    if (!global.TplModalUI) {
      toast('模板组件未加载', 'warning')
      return
    }
    var activeDay = 0
    global.TplModalUI.openImport({
      modalId: 'edu-recipe-tpl-modal',
      title: '引入食谱模板',
      getList: function (scope) {
        return global.EduMock.getRecipeTemplates(scope)
      },
      getById: function (id) {
        return global.EduMock.getRecipeTemplateById(id)
      },
      onAfterPick: function () {
        activeDay = 0
      },
      renderDetail: function (tpl) {
        return renderRecipeTplDetail(tpl, activeDay)
      },
      onImport: function (tpl, mode) {
        var ok = applyRecipeTemplate(tpl, mode === 'replace')
        if (ok === false) return false
        toast('已引入模板「' + tpl.name + '」')
        if (rerender) rerender()
      },
      bindExtra: function (modal, api) {
        if (modal._eduRecipeTplDayClick) {
          modal.removeEventListener('click', modal._eduRecipeTplDayClick)
        }
        modal._eduRecipeTplDayClick = function (e) {
          var tab = e.target.closest('[data-edu-recipe-tpl-day]')
          if (!tab) return
          activeDay = Number(tab.getAttribute('data-edu-recipe-tpl-day')) || 0
          api.refreshMain()
        }
        modal.addEventListener('click', modal._eduRecipeTplDayClick)
      },
    })
  }

  function openSaveTpl(rerender) {
    syncDraftFromDom(document.getElementById('tab-body'))
    if (
      !String(state.eduName || '').trim() &&
      !String(state.eduContent || '')
        .replace(/<[^>]+>/g, '')
        .trim()
    ) {
      toast('请先填写宣教内容', 'warning')
      return
    }
    if (!global.TplModalUI) return
    var cats = global.EduMock.EDU_CATEGORIES || []
    global.TplModalUI.openSave({
      modalId: 'edu-save-tpl-modal',
      title: '存为模板',
      categories: cats,
      defaultCategory: cats.indexOf('肿瘤患者') >= 0 ? '肿瘤患者' : cats[0] || '',
      defaultName: state.eduName || '',
      defaultDesc: state.eduDesc || '',
      nameMax: 50,
      descMax: 120,
      onConfirm: function (form) {
        if (global.EduMock.hasTemplateName(form.name)) {
          toast('模板名称已存在，请更换名称', 'warning')
          return false
        }
        global.EduMock.addTemplate({
          name: form.name,
          desc: form.desc,
          category: form.category,
          content: state.eduContent || '',
          scope: 'personal',
        })
        toast('已存为个人模板：' + form.name)
        if (rerender) rerender()
      },
    })
  }

  function mountWidgets(bodyEl) {
    if (bodyEl && global.HyWidgets && global.HyWidgets.autoMount) {
      global.HyWidgets.autoMount(bodyEl)
    }
  }

  function bind(bodyEl, patient, rerender) {
    if (!bodyEl || bodyEl._eduBound) return
    bodyEl._eduBound = true
    mountWidgets(bodyEl)

    bodyEl.addEventListener('input', function (e) {
      if (e.target.matches('[data-edu-name]')) {
        state.eduName = e.target.value
        var c = bodyEl.querySelector('[data-edu-name-count]')
        if (c) c.textContent = countText(state.eduName, 50)
      }
      if (e.target.matches('[data-edu-desc]')) {
        state.eduDesc = e.target.value
        var c2 = bodyEl.querySelector('[data-edu-desc-count]')
        if (c2) c2.textContent = countText(state.eduDesc, 50)
      }
      if (e.target.matches('[data-edu-content]')) {
        state.eduContent = e.target.innerHTML
      }
      if (e.target.matches('[data-edu-rec-kw]')) {
        state.recommendKw = e.target.value
        var listEl = bodyEl.querySelector('.edu-rec-list')
        if (listEl) {
          var recHtml = renderRecommendFloat(patient)
          var tmp = document.createElement('div')
          tmp.innerHTML = recHtml
          var nextList = tmp.querySelector('.edu-rec-list')
          if (nextList) listEl.innerHTML = nextList.innerHTML
        }
      }
      if (e.target.matches('[data-ex-title]')) {
        state.exerciseTitle = e.target.value
        var tc = bodyEl.querySelector('[data-ex-title-count]')
        if (tc) tc.textContent = countText(state.exerciseTitle, 50)
      }
      if (e.target.matches('[data-exch-title]')) {
        state.exchTitle = e.target.value
        var etc = bodyEl.querySelector('[data-exch-title-count]')
        if (etc) etc.textContent = countText(state.exchTitle, 50)
      }
      if (e.target.matches('[data-pg-title]')) {
        state.pagodaTitle = e.target.value
        var ptc = bodyEl.querySelector('[data-pg-title-count]')
        if (ptc) ptc.textContent = countText(state.pagodaTitle, 50)
      }
      if (
        e.target.matches('[data-ex-dur]') ||
        e.target.matches('[data-ex-count]') ||
        e.target.matches('[data-ex-weight]')
      ) {
        syncExerciseFromDom(bodyEl)
        bodyEl.querySelectorAll('[data-ex-dur]').forEach(function (input) {
          var idx = Number(input.getAttribute('data-ex-dur'))
          var tr = input.closest('tr')
          if (!tr || !state.exerciseItems[idx]) return
          var kcalCell = tr.querySelector('.edu-ex-td-kcal')
          if (kcalCell) kcalCell.textContent = state.exerciseItems[idx].kcal
        })
        var totalEl = bodyEl.querySelector('.edu-ex-total-kcal')
        if (totalEl) totalEl.innerHTML = '<b>' + exerciseTotalKcal() + '</b> kcal'
      }
      if (e.target.matches('[data-recipe-title]')) state.recipeTitle = e.target.value
      if (e.target.matches('[data-recipe-kw]')) {
        state.recipeKw = e.target.value
        // 仅刷新左侧列表开销大，输入时缓存关键字，失焦/回车再搜；此处即时重绘
        clearTimeout(bodyEl._recipeKwTimer)
        bodyEl._recipeKwTimer = setTimeout(function () {
          rerender()
        }, 280)
      }
      if (e.target.matches('[data-recipe-qty]')) {
        var qIdx = Number(e.target.getAttribute('data-recipe-qty'))
        var qDay = activeRecipeDay()
        if (qDay.items && qDay.items[qIdx]) {
          scaleItemNutrients(qDay.items[qIdx], e.target.value)
          var trQ = e.target.closest('tr')
          if (trQ) {
            var nums = trQ.querySelectorAll('.thr-diet-num')
            /* 数量列后：热量 / 蛋白 / 脂肪 / 碳水 */
            if (nums[0]) nums[0].textContent = qDay.items[qIdx].energy
            if (nums[1]) nums[1].textContent = qDay.items[qIdx].protein
            if (nums[2]) nums[2].textContent = qDay.items[qIdx].fat
            if (nums[3]) nums[3].textContent = qDay.items[qIdx].carb
          }
        }
      }
    })

    bodyEl.addEventListener('change', function (e) {
      if (
        e.target &&
        (e.target.id === 'edu-ex-catalog-type' || e.target.closest('#edu-ex-catalog-type'))
      ) {
        syncExerciseFromDom(bodyEl)
        rerender()
        return
      }
      if (e.target && e.target.closest('[data-ex-row-freq]')) {
        syncExerciseFromDom(bodyEl)
        var totalEl2 = bodyEl.querySelector('.edu-ex-total-kcal')
        if (totalEl2) totalEl2.innerHTML = '<b>' + exerciseTotalKcal() + '</b> kcal'
        return
      }
      if (e.target && (e.target.id === 'edu-pagoda-select' || e.target.closest('#edu-pagoda-select'))) {
        var pid = global.HyWidgets && global.HyWidgets.getValue('edu-pagoda-select')
        var preset = pid && global.EduMock.getPagodaById(pid)
        if (preset && preset.id !== state.pagodaId) {
          syncPagodaFromDom(bodyEl)
          var prevPreset = global.EduMock.getPagodaById(state.pagodaId)
          var prevName = prevPreset ? prevPreset.name : ''
          state.pagodaId = preset.id
          if (!String(state.pagodaTitle || '').trim() || state.pagodaTitle === prevName) {
            state.pagodaTitle = preset.name
          }
          state.pagodaLevels = JSON.parse(JSON.stringify(preset.levels || []))
          state.pagodaActiveLevel = 0
          rerender()
        }
        return
      }
      if (e.target && (e.target.id === 'edu-recipe-dept' || e.target.closest('#edu-recipe-dept'))) {
        var dept =
          (global.HyWidgets && global.HyWidgets.getValue('edu-recipe-dept')) ||
          state.recipeDept
        if (dept) state.recipeDept = dept
        return
      }
      var mealRoot = e.target && e.target.closest('[data-recipe-meal]')
      if (mealRoot) {
        var midx = Number(mealRoot.getAttribute('data-recipe-meal'))
        var dayM = activeRecipeDay()
        if (dayM.items && dayM.items[midx]) {
          var mv =
            (global.HyWidgets && mealRoot.id && global.HyWidgets.getValue(mealRoot.id)) ||
            mealRoot.getAttribute('data-value') ||
            dayM.items[midx].meal
          dayM.items[midx].meal = mv
        }
      }
      var filterRoot = e.target && e.target.closest('[data-recipe-filter]')
      if (filterRoot) {
        syncSmartFromDom(bodyEl)
        rerender()
      }
    })

    bodyEl.addEventListener('click', function (e) {
      var menuToggle = e.target.closest('[data-edu-menu-toggle]')
      if (menuToggle) {
        state.menuOpen = !state.menuOpen
        var menu = bodyEl.querySelector('[data-edu-menu]')
        if (menu) menu.hidden = !state.menuOpen
        return
      }

      var newBtn = e.target.closest('[data-edu-new]')
      if (newBtn) {
        var type = newBtn.getAttribute('data-edu-new')
        var goNew = function () {
          startNewForm(type, patient)
          rerender()
        }
        if (isFormEditing() && hasDraftContent()) {
          requestLeaveForm(goNew)
          return
        }
        goNew()
        return
      }

      if (e.target.closest('[data-edu-back]')) {
        syncDraftFromDom(bodyEl)
        handleBack(rerender)
        return
      }

      var view = e.target.closest('[data-edu-view]')
      if (view) {
        var goView = function () {
          openDetail(view.getAttribute('data-edu-view'))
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

      var cmd = e.target.closest('[data-edu-cmd]')
      if (cmd) {
        document.execCommand(cmd.getAttribute('data-edu-cmd'), false, null)
        var editor = bodyEl.querySelector('[data-edu-content]')
        if (editor) {
          editor.focus()
          state.eduContent = editor.innerHTML
        }
        return
      }

      if (e.target.closest('[data-edu-insert-img]')) {
        var editor2 = bodyEl.querySelector('[data-edu-content]')
        if (editor2) {
          editor2.focus()
          document.execCommand(
            'insertHTML',
            false,
            '<p>【图片】示例配图占位（原型）</p>',
          )
          state.eduContent = editor2.innerHTML
        }
        return
      }

      if (e.target.closest('[data-edu-toggle-recommend]')) {
        state.recommendOpen = !state.recommendOpen
        rerender()
        return
      }
      var recApply = e.target.closest('[data-edu-rec-apply]')
      if (recApply) {
        syncEduFromDom(bodyEl)
        syncSmartFromDom(bodyEl)
        applyRecommend(recApply.getAttribute('data-edu-rec-apply'), rerender)
        return
      }

      if (e.target.closest('[data-edu-open-tpl]')) {
        syncEduFromDom(bodyEl)
        openTplPicker(rerender)
        return
      }
      if (e.target.closest('[data-edu-save-tpl]')) {
        syncEduFromDom(bodyEl)
        openSaveTpl(rerender)
        return
      }

      if (e.target.closest('[data-ex-save-tpl]')) {
        openExerciseSaveTpl(rerender)
        return
      }
      if (e.target.closest('[data-ex-open-tpl]')) {
        syncExerciseFromDom(bodyEl)
        openExerciseTplPicker(rerender)
        return
      }
      var addEx = e.target.closest('[data-ex-add]')
      if (addEx) {
        syncExerciseFromDom(bodyEl)
        var libItem = global.EduMock.getExerciseById(addEx.getAttribute('data-ex-add'))
        if (!libItem) {
          toast('未找到该运动项目', 'warning')
          return
        }
        var row = normalizeExerciseItem({
          exerciseId: libItem.id,
          name: libItem.name,
          met: libItem.met,
          typeId: libItem.typeId,
          typeName: libItem.typeName,
          freqPeriod: libItem.freqPeriod,
          freqCount: libItem.freqCount,
          durationMin: libItem.durationMin,
        })
        row.kcal = exerciseSessionKcal(row)
        state.exerciseItems.push(row)
        rerender()
        return
      }

      var rem = e.target.closest('[data-ex-remove]')
      if (rem) {
        syncExerciseFromDom(bodyEl)
        state.exerciseItems.splice(Number(rem.getAttribute('data-ex-remove')), 1)
        rerender()
        return
      }

      var dayBtn = e.target.closest('[data-recipe-day]')
      if (dayBtn) {
        syncSmartFromDom(bodyEl)
        state.recipeDay = Number(dayBtn.getAttribute('data-recipe-day')) || 1
        rerender()
        return
      }

      var pgLevel = e.target.closest('[data-pg-level], [data-pg-level-row]')
      if (pgLevel) {
        var lv =
          pgLevel.getAttribute('data-pg-level') != null
            ? Number(pgLevel.getAttribute('data-pg-level'))
            : Number(pgLevel.getAttribute('data-pg-level-row'))
        if (!isNaN(lv)) {
          state.pagodaActiveLevel = lv
          if (e.target.closest('input, label.hy-input')) {
            bodyEl.querySelectorAll('.edu-pagoda-tower__band').forEach(function (el) {
              el.classList.toggle('is-active', Number(el.getAttribute('data-pg-level')) === lv)
            })
            bodyEl.querySelectorAll('[data-pg-level-row]').forEach(function (el) {
              el.classList.toggle('is-active', Number(el.getAttribute('data-pg-level-row')) === lv)
            })
            return
          }
          syncPagodaFromDom(bodyEl)
          rerender()
        }
        return
      }

      if (e.target.closest('[data-smart-toggle]')) {
        syncSmartFromDom(bodyEl)
        state.recipeFilterMore = false
        state.smartOpen = true
        openSmartGenModal(rerender, patient)
        return
      }
      if (e.target.closest('[data-recipe-search]')) {
        syncSmartFromDom(bodyEl)
        rerender()
        return
      }
      if (e.target.closest('[data-recipe-more-filter]')) {
        syncSmartFromDom(bodyEl)
        state.recipeFilterMore = !state.recipeFilterMore
        rerender()
        return
      }
      if (e.target.closest('[data-recipe-analysis]')) {
        openRecipeAnalysis(patient)
        return
      }

      var catBtn = e.target.closest('[data-recipe-cat]')
      if (catBtn) {
        syncSmartFromDom(bodyEl)
        state.recipeCatalogTab = catBtn.getAttribute('data-recipe-cat') || '膳食'
        rerender()
        return
      }

      var addDish = e.target.closest('[data-recipe-add]')
      if (addDish) {
        syncSmartFromDom(bodyEl)
        var dish = global.EduMock.getRecipeCatalogItem(addDish.getAttribute('data-recipe-add'))
        if (!dish) {
          toast('未找到该条目', 'warning')
          return
        }
        var dayAdd = activeRecipeDay()
        var item = dishToRecipeItem(dish)
        item._base = {
          energy: item.energy,
          protein: item.protein,
          fat: item.fat,
          carb: item.carb,
        }
        dayAdd.items.push(item)
        if (!state.recipeTitle) state.recipeTitle = dish.name + '等食谱'
        rerender()
        return
      }

      var remLine = e.target.closest('[data-recipe-remove]')
      if (remLine) {
        var recipeRemoveIdx = Number(remLine.getAttribute('data-recipe-remove'))
        global.HyWidgets.confirmDanger('删除', '该菜品', function () {
          syncSmartFromDom(bodyEl)
          activeRecipeDay().items.splice(recipeRemoveIdx, 1)
          rerender()
        })
        return
      }

      var dupLine = e.target.closest('[data-recipe-dup]')
      if (dupLine) {
        syncSmartFromDom(bodyEl)
        var dDay = activeRecipeDay()
        var src = dDay.items[Number(dupLine.getAttribute('data-recipe-dup'))]
        if (src) dDay.items.push(JSON.parse(JSON.stringify(src)))
        rerender()
        return
      }

      var swapLine = e.target.closest('[data-recipe-swap]')
      if (swapLine) {
        syncSmartFromDom(bodyEl)
        var sIdx = Number(swapLine.getAttribute('data-recipe-swap'))
        var pool = recipeCatalogList()
        if (!pool.length) {
          toast('当前分类无可换菜品', 'warning')
          return
        }
        var pick = pool[Math.floor(Math.random() * pool.length)]
        var swapped = dishToRecipeItem(pick, activeRecipeDay().items[sIdx] && activeRecipeDay().items[sIdx].meal)
        swapped._base = {
          energy: swapped.energy,
          protein: swapped.protein,
          fat: swapped.fat,
          carb: swapped.carb,
        }
        activeRecipeDay().items[sIdx] = swapped
        toast('已快捷换菜为「' + swapped.dish + '」')
        rerender()
        return
      }

      if (e.target.closest('[data-recipe-adjust-plan]')) {
        openRecipePlanModal(rerender)
        return
      }

      if (e.target.closest('[data-recipe-open-tpl]')) {
        syncSmartFromDom(bodyEl)
        openRecipeTplPicker(rerender)
        return
      }

      if (e.target.closest('[data-recipe-save-tpl]')) {
        syncSmartFromDom(bodyEl)
        if (!String(state.recipeTitle || '').trim()) {
          toast('请先填写食谱名称', 'warning')
          return
        }
        if (!global.TplModalUI) {
          toast('已存为食谱模板（原型）')
          return
        }
        var cats = global.EduMock.RECIPE_CATEGORIES || ['一周食谱', '个人常用']
        global.TplModalUI.openSave({
          modalId: 'edu-recipe-save-tpl-modal',
          title: '存为食谱模板',
          categories: cats,
          defaultCategory: cats[0],
          defaultName: state.recipeTitle || '',
          defaultDesc: '',
          nameMax: 50,
          descMax: 120,
          onConfirm: function (form) {
            toast('已存为个人模板：' + form.name + '（原型）')
            if (rerender) rerender()
          },
        })
        return
      }

      if (e.target.closest('[data-exch-open-params]')) {
        syncExchangeFromDom(bodyEl)
        openExchangeParamsModal(rerender, patient)
        return
      }
      if (e.target.closest('[data-exch-save-tpl]')) {
        syncExchangeFromDom(bodyEl)
        openExchangeSaveTpl(rerender)
        return
      }
      if (e.target.closest('[data-exch-open-tpl]')) {
        syncExchangeFromDom(bodyEl)
        openExchangeTplPicker(rerender)
        return
      }

      if (e.target.closest('[data-edu-submit]')) {
        syncDraftFromDom(bodyEl)
        submitForm(patient, rerender)
        return
      }
      if (e.target.closest('[data-edu-print]')) {
        toast('打印（原型演示）', 'info')
        return
      }
      var delBtn = e.target.closest('[data-edu-delete]')
      if (delBtn) {
        var delId = delBtn.getAttribute('data-edu-delete') || state.recordId
        var doDelete = function () {
          global.EduMock.removeRecord(patient.id, delId)
          if (state.recordId === delId) {
            state.recordId = ''
            state.mode = 'empty'
            state.recipePlan = null
          }
          toast('已删除该宣教记录', 'warning')
          rerender()
        }
        if (global.HyWidgets && global.HyWidgets.confirmDanger) {
          global.HyWidgets.confirmDanger('删除', '该宣教记录', doDelete)
        } else if (confirm('确定删除该宣教记录吗？')) {
          doDelete()
        }
        return
      }

      // 点击空白关闭新增菜单
      if (state.menuOpen && !e.target.closest('.edu-dropdown')) {
        state.menuOpen = false
        var menuEl = bodyEl.querySelector('[data-edu-menu]')
        if (menuEl) menuEl.hidden = true
      }
    })
  }

  function resetToList() {
    resetDraft()
  }

  function getMode() {
    return state.mode
  }

  global.PatientEduUI = {
    render: render,
    bind: bind,
    resetToList: resetToList,
    isFormEditing: isFormEditing,
    requestLeaveForm: requestLeaveForm,
    getMode: getMode,
  }
})(window)
