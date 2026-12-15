/**
 * 患者详情 · 营养治疗 Tab
 * 医嘱列表 / 营养设定 / 开临嘱(肠内·肠外·膳食) / 智能推荐 / 模板 / 营养素分析 / 提交
 */
;(function (global) {
  function isEnteralOrderCat(cat) {
    return cat === '肠内' || cat === '预包装' || cat === '配制'
  }

  function normalizeOrderCategory(cat) {
    if (cat === '膳食' || cat === '肠外' || cat === '服务项目') return cat
    if (isEnteralOrderCat(cat)) return '肠内'
    return cat || '肠内'
  }

  var state = {
    mode: 'list', // list | settings-form | order | order-detail
    orderFilter: 'all', // all | today
    orderTypeFilter: 'all', // all | 临嘱 | 长嘱
    orderCatGroup: 'all', // all | 肠内 | 肠外 | 膳食 | 服务项目
    orderStatusFilter: 'all', // all | 生效中 | 暂存 | 已停止 | 已作废
    detailOrderId: '',
    detailTab: 'info', // info | nutri | exec
    orderCategory: '肠内',
    orderType: '临嘱', // 临嘱 | 长嘱
    draftLines: [],
    selectedProductId: '',
    recommendOpen: true,
    /** 膳食开嘱 */
    dietCatalogTab: '膳食',
    dietFilters: {
      category: '',
      meal: '',
      dishType: '',
      nutritionTrait: '',
      dietCrowd: '',
      taste: '',
      cuisine: '',
      dietType: '',
      cookMethod: '',
      keyword: '',
    },
    dietFilterMore: false,
    dietDays: [],
    dietActiveDay: 0,
    dietDayCount: 7,
    formulaTab: 'BEE',
    beeMethod: 'HB',
    burnMethod: 'Toronto',
    thumbKcal: 28,
    weightMode: 'actual',
    drisPhysio: '普通',
    tbsa: 20,
    pbd: 3,
    priorKcal: 1500,
    tempC: 37.5,
    activityFactor: 1.5,
    activityLabel: '轻体力活动',
    stressFactor: 1,
    diseaseOption: '术后（没有并发症）、正常人群',
    popType: '普通人群',
    deviation: 10,
    dietRatio: 0,
    enteralRatio: 100,
    parenteralRatio: 0,
    pnKcal: '',
    birthDate: '',
    dryWeight: '',
    calcResult: null,
    draftTargets: null,
    settingsViewId: '',
    settingsReadonly: false,
    orderDept: '营养科',
    deliverMeal: '早餐',
    urgent: false,
    /** 配制医嘱剂型：粉 | 液 */
    prepForm: '液',
    editingOrderId: '',
    anaTab: 'detail', // detail | macro | meal
    anaScope: 'type', // rx | type | overall
  }

  var MICRO_FIELDS = [
    { key: 'na', label: '钠', unit: 'mg/d', group: '常量元素' },
    { key: 'k', label: '钾', unit: 'mg/d', group: '常量元素' },
    { key: 'ca', label: '钙', unit: 'mg/d', group: '常量元素' },
    { key: 'mg', label: '镁', unit: 'mg/d', group: '常量元素' },
    { key: 'p', label: '磷', unit: 'mg/d', group: '常量元素' },
    { key: 'cl', label: '氯', unit: 'mg/d', group: '常量元素' },
    { key: 'fe', label: '铁', unit: 'mg/d', group: '微量元素' },
    { key: 'zn', label: '锌', unit: 'mg/d', group: '微量元素' },
    { key: 'cu', label: '铜', unit: 'mg/d', group: '微量元素' },
    { key: 'mn', label: '锰', unit: 'mg/d', group: '微量元素' },
    { key: 'i', label: '碘', unit: 'μg/d', group: '微量元素' },
    { key: 'se', label: '硒', unit: 'μg/d', group: '微量元素' },
    { key: 'mo', label: '钼', unit: 'μg/d', group: '微量元素' },
    { key: 'f', label: '氟', unit: 'mg/d', group: '微量元素' },
    { key: 'cr', label: '铬', unit: 'μg/d', group: '微量元素' },
    { key: 'va', label: '维生素A', unit: 'μgRAE/d', group: '维生素' },
    { key: 'vd', label: '维生素D', unit: 'μg/d', group: '维生素' },
    { key: 've', label: '维生素E', unit: 'mgα-TE/d', group: '维生素' },
    { key: 'vk', label: '维生素K', unit: 'μg/d', group: '维生素' },
    { key: 'vb1', label: '维生素B1', unit: 'mg/d', group: '维生素' },
    { key: 'vb2', label: '维生素B2', unit: 'mg/d', group: '维生素' },
    { key: 'vb6', label: '维生素B6', unit: 'mg/d', group: '维生素' },
    { key: 'vb12', label: '维生素B12', unit: 'μg/d', group: '维生素' },
    { key: 'vc', label: '维生素C', unit: 'mg/d', group: '维生素' },
    { key: 'niacin', label: '烟酸(尼克酸)', unit: 'mgNE/d', group: '维生素' },
    { key: 'pantothenic', label: '泛酸', unit: 'mg/d', group: '维生素' },
    { key: 'folate', label: '叶酸', unit: 'μgDFE/d', group: '维生素' },
    { key: 'biotin', label: '生物素', unit: 'μg/d', group: '维生素' },
    { key: 'choline', label: '胆碱', unit: 'mg/d', group: '维生素' },
    { key: 'fiber', label: '膳食纤维', unit: 'g/d', group: '膳食纤维' },
    { key: 'fiberSoluble', label: '可溶性膳食纤维', unit: 'g/d', group: '膳食纤维' },
    { key: 'fiberInsoluble', label: '不可溶性膳食纤维', unit: 'g/d', group: '膳食纤维' },
  ]

  var MACRO_SYNC_KEYS = [
    'energyPerKg',
    'energy',
    'energyKj',
    'proteinPerKg',
    'proteinRatio',
    'protein',
    'fatPerKg',
    'fatRatio',
    'fat',
    'carbPerKg',
    'carbRatio',
    'carb',
  ]

  var MEALS = ['早餐', '早点', '午餐', '午点', '晚餐', '晚点', '随医嘱']
  var ANALYSIS_ROWS = [
    { key: 'energy', name: '热量', unit: 'kcal', cat: '热能及三大营养素' },
    { key: 'protein', name: '蛋白质', unit: 'g', cat: '热能及三大营养素' },
    { key: 'fat', name: '脂肪', unit: 'g', cat: '热能及三大营养素' },
    { key: 'carb', name: '碳水化合物', unit: 'g', cat: '热能及三大营养素' },
  ].concat(
    MICRO_FIELDS.map(function (f) {
      return {
        key: f.key,
        name: f.label,
        unit: String(f.unit || '').replace(/\/d$/, ''),
        cat: f.group,
      }
    }),
  )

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

  function resetToList() {
    state.mode = 'list'
    state.orderFilter = 'all'
    state.orderTypeFilter = 'all'
    state.orderCatGroup = 'all'
    state.orderStatusFilter = 'all'
    state.detailOrderId = ''
    state.detailTab = 'info'
    state.draftLines = []
    state.selectedProductId = ''
    state.settingsViewId = ''
    state.settingsReadonly = false
    state.calcResult = null
    state.draftTargets = null
    state.editingOrderId = ''
    state.dietDays = []
    state.dietActiveDay = 0
    state.dietFilterMore = false
    state.dietCatalogTab = '膳食'
    state.dietFilters = {
      category: '',
      meal: '',
      dishType: '',
      nutritionTrait: '',
      dietCrowd: '',
      taste: '',
      cuisine: '',
      dietType: '',
      cookMethod: '',
      keyword: '',
    }
  }

  function pad2(n) {
    return n < 10 ? '0' + n : '' + n
  }

  function formatDietTabDate(d) {
    return (
      String(d.getFullYear()).slice(2) +
      '-' +
      pad2(d.getMonth() + 1) +
      '-' +
      pad2(d.getDate())
    )
  }

  function formatDietIsoDate(d) {
    return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate())
  }

  function initDietPlan(dayCount, startDate) {
    var n = Number(dayCount) || 7
    state.dietDayCount = n
    var start = startDate ? new Date(startDate) : new Date()
    if (isNaN(start.getTime())) start = new Date()
    start.setHours(0, 0, 0, 0)
    state.dietDays = []
    for (var i = 0; i < n; i++) {
      var d = new Date(start.getTime() + i * 86400000)
      state.dietDays.push({
        dateLabel: formatDietTabDate(d),
        dateKey: formatDietIsoDate(d),
        lines: [],
      })
    }
    state.dietActiveDay = 0
    state.draftLines = []
  }

  function syncDietDayFromDraft() {
    if (state.orderCategory !== '膳食' || !state.dietDays.length) return
    var day = state.dietDays[state.dietActiveDay]
    if (!day) return
    day.lines = state.draftLines.map(function (l) {
      return {
        dishId: l.dishId,
        meal: l.meal || '早餐',
        qty: Number(l.qty) || 1,
        unit: l.unit || '份',
      }
    })
  }

  function switchDietDay(idx) {
    if (idx < 0 || idx >= state.dietDays.length) return
    syncDietDayFromDraft()
    state.dietActiveDay = idx
    state.draftLines = (state.dietDays[idx].lines || []).map(function (l) {
      return {
        dishId: l.dishId,
        meal: l.meal || '早餐',
        qty: Number(l.qty) || 1,
        unit: l.unit || '份',
      }
    })
  }

  function dietLineNutrients(line) {
    var dish = global.TherapyMock.getDietDishById(line.dishId)
    if (!dish) return global.TherapyMock.emptyNutrients()
    return global.TherapyMock.scaleNutrients(dish.nutrients, Number(line.qty) || 1)
  }

  function dietActiveDayIntake() {
    return global.TherapyMock.sumNutrients(
      state.draftLines.map(function (l) {
        return { dishId: l.dishId, qty: l.qty, timesPerDay: 1 }
      }),
    )
  }

  function dietDaysWithLines() {
    syncDietDayFromDraft()
    return (state.dietDays || []).filter(function (d) {
      return d && d.lines && d.lines.length
    })
  }

  function dietDayIntake(lines) {
    return global.TherapyMock.sumNutrients(
      (lines || []).map(function (l) {
        return { dishId: l.dishId, qty: l.qty, timesPerDay: 1 }
      }),
    )
  }

  /** 有菜日营养素日均（提交写入 nutrientSnapshot） */
  function dietPlanAverageIntake() {
    var days = dietDaysWithLines()
    if (!days.length) return global.TherapyMock.emptyNutrients()
    var sum = global.TherapyMock.emptyNutrients()
    days.forEach(function (day) {
      sum = global.TherapyMock.mergeNutrients(sum, dietDayIntake(day.lines))
    })
    return global.TherapyMock.scaleNutrients(sum, 1 / days.length)
  }

  function dietDayMealEnergy(lines) {
    var meals = {}
    MEALS.forEach(function (m) {
      meals[m] = 0
    })
    ;(lines || []).forEach(function (l) {
      var dish = global.TherapyMock.getDietDishById(l.dishId)
      if (!dish || !dish.nutrients) return
      var de = (Number(dish.nutrients.energy) || 0) * (Number(l.qty) || 1)
      var meal = l.meal || '早餐'
      meals[meal] = (meals[meal] || 0) + de
    })
    MEALS.forEach(function (m) {
      meals[m] = round2(meals[m] || 0)
    })
    return meals
  }

  /** 有菜日餐次能量日均（提交写入 mealEnergy） */
  function dietPlanAverageMealEnergy() {
    var days = dietDaysWithLines()
    var meals = {}
    MEALS.forEach(function (m) {
      meals[m] = 0
    })
    if (!days.length) return meals
    days.forEach(function (day) {
      var dayMeals = dietDayMealEnergy(day.lines)
      MEALS.forEach(function (m) {
        meals[m] += dayMeals[m] || 0
      })
    })
    var n = days.length
    MEALS.forEach(function (m) {
      meals[m] = round2((meals[m] || 0) / n)
    })
    return meals
  }

  /** 全方案风险提示（扫所有有菜日） */
  function dietPlanRiskTips(patient) {
    syncDietDayFromDraft()
    var tips = []
    var seen = {}
    ;(state.dietDays || []).forEach(function (day) {
      ;(day.lines || []).forEach(function (l) {
        var dish = global.TherapyMock.getDietDishById(l.dishId)
        global.TherapyMock.dietDishRiskTips(dish, patient).forEach(function (t) {
          if (!seen[t]) {
            seen[t] = true
            tips.push(t)
          }
        })
      })
    })
    return tips
  }

  function dietTargets(patientId) {
    var t = typeTargets(patientId, 'diet')
    if (t && Number(t.energy) > 0) return t
    /* 设定中膳食占比为 0 时，开膳食嘱对照全日目标（原型演示） */
    return activeFullTargets(patientId)
  }

  function selectOptsJson(values, withAll) {
    var opts = withAll ? [{ label: '全部', value: '' }] : []
    ;(values || []).forEach(function (v) {
      opts.push({ label: v, value: v })
    })
    return JSON.stringify(opts).replace(/'/g, '&#39;')
  }

  function getMode() {
    return state.mode
  }

  function isFormEditing() {
    return state.mode === 'order' || (state.mode === 'settings-form' && !state.settingsReadonly)
  }

  function hasDraftContent() {
    if (!isFormEditing()) return false
    if (state.mode === 'settings-form') return true
    if (state.draftLines && state.draftLines.length) return true
    if (state.orderCategory === '膳食' && state.dietDays && state.dietDays.length) {
      return state.dietDays.some(function (day) {
        return day && day.lines && day.lines.length
      })
    }
    return false
  }

  function round2(n) {
    return Math.round(Number(n) * 100) / 100
  }

  function openSettingsAdd(patient) {
    state.mode = 'settings-form'
    state.settingsReadonly = false
    state.settingsViewId = ''
    state.formulaTab = 'BEE'
    state.beeMethod = 'HB'
    state.weightMode = 'actual'
    state.sexEdit = patient.sex || '男'
    state.heightEdit = patient.height
    state.weightEdit = patient.weight
    state.birthDate = approxBirthDate(patient.age)
    state.activityLabel = '轻体力活动'
    state.activityFactor = global.TherapyMock.palByActivity(state.activityLabel)
    state.diseaseOption = '术后（没有并发症）、正常人群'
    state.stressFactor = global.TherapyMock.stressByDisease(state.diseaseOption)
    state.popType = '普通人群'
    state.deviation = 10
    state.dietRatio = 0
    state.enteralRatio = 100
    state.parenteralRatio = 0
    state.pnKcal = ''
    state.calcResult = null
    state.draftTargets = null
  }

  function openSettingsView(patient, settingId) {
    var found = global.TherapyMock.getSettings(patient.id).find(function (x) {
      return x.id === settingId
    })
    if (!found) {
      toast('未找到该设定', 'warning')
      return false
    }
    var p = found.params || {}
    var t = found.targets || {}
    var w = Number(patient.weight) || 50
    state.mode = 'settings-form'
    state.settingsReadonly = true
    state.settingsViewId = found.id
    state.formulaTab = found.formula || 'BEE'
    state.beeMethod = p.beeMethod || 'HB'
    state.burnMethod = p.burnMethod || state.burnMethod
    state.weightMode = found.weightMode || 'actual'
    state.sexEdit = patient.sex || '男'
    state.heightEdit = patient.height
    state.weightEdit = patient.weight
    state.birthDate = approxBirthDate(patient.age)
    state.activityLabel = p.activity || '轻体力活动'
    state.activityFactor =
      p.activityFactor != null
        ? p.activityFactor
        : p.pal != null
          ? p.pal
          : global.TherapyMock.palByActivity(state.activityLabel)
    state.diseaseOption = p.disease || '术后（没有并发症）、正常人群'
    state.stressFactor =
      p.stressFactor != null
        ? p.stressFactor
        : p.stress != null
          ? p.stress
          : global.TherapyMock.stressByDisease(state.diseaseOption)
    state.popType = p.popType || '普通人群'
    state.deviation = p.deviation != null ? p.deviation : 10
    state.dietRatio = p.dietRatio != null ? p.dietRatio : 0
    state.enteralRatio = p.enteralRatio != null ? p.enteralRatio : 100
    state.parenteralRatio = p.parenteralRatio != null ? p.parenteralRatio : 0
    state.pnKcal = p.pnKcal != null ? p.pnKcal : ''
    state.tbsa = p.tbsa != null ? p.tbsa : state.tbsa
    state.pbd = p.pbd != null ? p.pbd : state.pbd
    state.thumbKcal = p.kcalPerKg != null ? p.kcalPerKg : state.thumbKcal
    state.drisPhysio = p.physio || state.drisPhysio

    var micros = global.TherapyMock.defaultMicros(patient.sex, patient.age)
    var energy = t.energy != null ? t.energy : found.energy
    var protein = t.protein != null ? t.protein : found.protein
    var fat = t.fat != null ? t.fat : found.fat
    var carb = t.carb != null ? t.carb : found.carb
    state.draftTargets = Object.assign({}, micros, {
      energy: energy,
      protein: protein,
      fat: fat,
      carb: carb,
      energyKj: t.energyKj != null ? t.energyKj : energy !== '' && energy != null ? round2(Number(energy) * 4.184) : '',
      energyPerKg:
        t.energyPerKg != null
          ? t.energyPerKg
          : energy !== '' && energy != null
            ? round2(Number(energy) / w)
            : '',
      proteinPerKg:
        t.proteinPerKg != null
          ? t.proteinPerKg
          : protein !== '' && protein != null
            ? round2(Number(protein) / w)
            : '',
      fatPerKg:
        t.fatPerKg != null ? t.fatPerKg : fat !== '' && fat != null ? round2(Number(fat) / w) : '',
      carbPerKg:
        t.carbPerKg != null
          ? t.carbPerKg
          : carb !== '' && carb != null
            ? round2(Number(carb) / w)
            : '',
      proteinRatio: t.proteinRatio != null ? t.proteinRatio : '',
      fatRatio: t.fatRatio != null ? t.fatRatio : '',
      carbRatio: t.carbRatio != null ? t.carbRatio : '',
      weightUsed: w,
    }, t)
    if (
      state.draftTargets.proteinRatio === '' &&
      energy &&
      protein !== '' &&
      protein != null
    ) {
      state.draftTargets.proteinRatio = round2((Number(protein) * 4 * 100) / Number(energy))
    }
    if (state.draftTargets.fatRatio === '' && energy && fat !== '' && fat != null) {
      state.draftTargets.fatRatio = round2((Number(fat) * 9 * 100) / Number(energy))
    }
    if (state.draftTargets.carbRatio === '' && energy && carb !== '' && carb != null) {
      state.draftTargets.carbRatio = round2((Number(carb) * 4 * 100) / Number(energy))
    }

    state.calcResult = Object.assign({}, state.draftTargets, {
      formula: state.formulaTab,
      bee: p.bee != null ? p.bee : '',
      ibw: global.TherapyMock.idealBodyWeight(patient.height || 160, patient.age || 40),
      bmi: patient.bmi || '',
      note: p.note || '',
    })
    return true
  }

  function requestLeaveForm(onConfirm) {
    if (!isFormEditing()) {
      if (onConfirm) onConfirm()
      return
    }
    if (!hasDraftContent()) {
      resetToList()
      if (onConfirm) onConfirm()
      return
    }
    if (global.ScaleFormUI && global.ScaleFormUI.openLeaveConfirm) {
      global.ScaleFormUI.openLeaveConfirm({
        modalId: 'thr-leave-confirm',
        message: '当前页面有未提交内容，离开后填写将丢失，是否确认离开？',
        onConfirm: function () {
          resetToList()
          if (onConfirm) onConfirm()
        },
      })
      return
    }
    if (confirm('当前页面有未提交内容，离开后填写将丢失，是否确认离开？')) {
      resetToList()
      if (onConfirm) onConfirm()
    }
  }

  function activeSetting(patientId) {
    return global.TherapyMock.getActiveSetting(patientId)
  }

  function activeFullTargets(patientId) {
    var s = activeSetting(patientId)
    if (s && s.targets) return s.targets
    return {
      energy: 2027.13,
      protein: 76.02,
      fat: 56.31,
      carb: 278.73,
      proteinRatio: 15,
      fatRatio: 25,
      carbRatio: 55,
      na: 1500,
      k: 2000,
      ca: 800,
      mg: 330,
      p: 720,
      cl: 2300,
      fe: 18,
      zn: 8.5,
      cu: 0.8,
      mn: 4,
      i: 120,
    }
  }

  function activeEnteralTargets(patientId) {
    var s = activeSetting(patientId)
    if (s && s.enteralTargets) return s.enteralTargets
    return global.TherapyMock.scaleNutrients(activeFullTargets(patientId), 0.2)
  }

  function settingDeviation(patientId) {
    var s = activeSetting(patientId)
    var d = s && s.params ? Number(s.params.deviation) : 10
    return (isFinite(d) ? d : 10) / 100
  }

  function channelFromCategory(cat) {
    return global.TherapyMock.orderChannel(cat || state.orderCategory)
  }

  function typeChannelLabel(ch) {
    if (ch === 'parenteral') return '肠外'
    if (ch === 'diet') return '膳食'
    return '肠内'
  }

  function typeTargets(patientId, channel) {
    var s = activeSetting(patientId)
    var full = activeFullTargets(patientId)
    var params = (s && s.params) || {}
    var ratio =
      channel === 'parenteral'
        ? Number(params.parenteralRatio)
        : channel === 'diet'
          ? Number(params.dietRatio)
          : Number(params.enteralRatio)
    if (!(ratio > 0)) {
      if (channel === 'enteral') ratio = 100
      else if (channel === 'diet') ratio = 100 /* 开膳食嘱时占比未设则对照全日 */
      else if (channel === 'parenteral') ratio = 100 /* 开肠外嘱时占比未设则对照全日 */
      else ratio = 0
    }
    var scaled = global.TherapyMock.scaleNutrients(full, ratio / 100)
    if (channel === 'enteral' && s && s.enteralTargets) {
      return Object.assign({}, scaled, s.enteralTargets)
    }
    return scaled
  }

  function draftIntake() {
    if (state.orderCategory === '膳食') return dietActiveDayIntake()
    return global.TherapyMock.sumNutrients(
      state.draftLines.map(function (l) {
        return {
          productId: l.productId,
          qty: l.qty,
          freq: l.freq,
          timesPerDay: global.TherapyMock.freqTimes(l.freq),
        }
      }),
    )
  }

  function draftMealEnergy() {
    var meals = {}
    MEALS.forEach(function (m) {
      meals[m] = 0
    })
    state.draftLines.forEach(function (l) {
      if (l.dishId) {
        var dish = global.TherapyMock.getDietDishById(l.dishId)
        if (!dish || !dish.nutrients) return
        var de = (Number(dish.nutrients.energy) || 0) * (Number(l.qty) || 1)
        var meal = l.meal || '早餐'
        meals[meal] = (meals[meal] || 0) + de
        return
      }
      var p = global.TherapyMock.getProductById(l.productId)
      if (!p || !p.nutrients) return
      var times = global.TherapyMock.freqTimes(l.freq)
      var qty = Number(l.qty) || 1
      var e = (Number(p.nutrients.energy) || 0) * times * qty
      var ms = l.meals && l.meals.length ? l.meals : ['随医嘱']
      var each = e / ms.length
      ms.forEach(function (m) {
        meals[m] = (meals[m] || 0) + each
      })
    })
    MEALS.forEach(function (m) {
      meals[m] = round2(meals[m] || 0)
    })
    return meals
  }

  function fmtNum(n) {
    if (n == null || n === '' || !isFinite(Number(n))) return '-'
    return String(round2(Number(n)))
  }

  function gapClass(remain) {
    if (!(isFinite(remain))) return ''
    if (remain < 0) return 'is-high'
    if (remain > 0) return 'is-low'
    return 'is-ok'
  }

  function intakeMark(got, set, deviation) {
    var g = Number(got) || 0
    var s = Number(set) || 0
    if (!(s > 0) && !(g > 0)) return { cls: '', arrow: '' }
    var high = s * (1 + deviation)
    var low = s * (1 - deviation)
    if (g > high) return { cls: 'is-high', arrow: '↑' }
    if (g < low) return { cls: 'is-low', arrow: '↓' }
    return { cls: 'is-ok', arrow: '' }
  }

  function macroEnergyShare(nutrients) {
    var p = (Number(nutrients.protein) || 0) * 4
    var f = (Number(nutrients.fat) || 0) * 9
    var c = (Number(nutrients.carb) || 0) * 4
    var total = p + f + c
    if (!(total > 0)) {
      return { protein: 0, fat: 0, carb: 0, totalKcal: 0, proteinKcal: 0, fatKcal: 0, carbKcal: 0 }
    }
    return {
      protein: round2((p * 100) / total),
      fat: round2((f * 100) / total),
      carb: round2((c * 100) / total),
      totalKcal: round2(total),
      proteinKcal: round2(p),
      fatKcal: round2(f),
      carbKcal: round2(c),
    }
  }

  function linkBtn(attr, id, text, extraClass) {
    if (global.HyWidgets && global.HyWidgets.linkBtn) {
      return global.HyWidgets.linkBtn(attr, id, text, extraClass)
    }
    return (
      '<button type="button" class="hy-btn hy-btn--link hy-btn--sm" ' +
      attr +
      '="' +
      id +
      '">' +
      text +
      '</button>'
    )
  }

  function fieldControl(label, controlHtml) {
    return (
      '<label class="hy-field"><span class="hy-field__label">' +
      label +
      '</span><span class="hy-input hy-input--block">' +
      controlHtml +
      '</span></label>'
    )
  }

  function settingsRoAttr(attrs) {
    var a = attrs || ''
    if (!state.settingsReadonly) return a
    if (/\breadonly\b/.test(a) || /\bdisabled\b/.test(a)) return a
    return a + ' readonly'
  }

  function fieldInput(label, attrs) {
    return fieldControl(label, '<input ' + settingsRoAttr(attrs) + ' />')
  }

  function fieldInputSuffix(label, attrs, suffix) {
    return (
      '<label class="hy-field"><span class="hy-field__label">' +
      label +
      '</span><span class="hy-input hy-input--block"><input ' +
      settingsRoAttr(attrs) +
      ' /><span class="hy-input__suffix">' +
      suffix +
      '</span></span></label>'
    )
  }

  function fieldSelect(label, opts) {
    opts = opts || {}
    var options = opts.options || []
    var value = opts.value == null ? '' : String(opts.value)
    var disabled = !!(opts.disabled || state.settingsReadonly)
    var extra = opts.extraAttrs || ''
    if (disabled) {
      extra += ' data-disabled="true" aria-disabled="true"'
    }
    var idAttr = opts.id ? ' id="' + opts.id + '"' : ''
    var optsAttr = JSON.stringify(options).replace(/"/g, '&quot;')
    return (
      '<div class="hy-field"><span class="hy-field__label">' +
      label +
      '</span><div' +
      idAttr +
      ' data-hy-select data-clearable="false" data-filterable="false" data-placeholder="请选择" data-options="' +
      optsAttr +
      '" data-value="' +
      value.replace(/"/g, '&quot;') +
      '"' +
      extra +
      '></div></div>'
    )
  }

  function selectVal(id, fallback) {
    if (global.HyWidgets && global.HyWidgets.getValue) {
      var v = global.HyWidgets.getValue(id)
      if (v !== '' && v != null) return v
    }
    var el = document.getElementById(id)
    return (el && el.getAttribute('data-value')) || fallback || ''
  }

  /* ========== 医嘱列表 ========== */
  function orderListOps(o) {
    var voided = o.status === '已作废'
    var draft = o.status === '暂存'
    var active = o.status === '生效中' || o.status === '已提交' || draft
    var html = '<div class="action-cell thr-order-ops">'
    if (draft) html += linkBtn('data-thr-edit', o.id, '编辑')
    if (!voided && !o.signed && !draft) html += linkBtn('data-thr-sign', o.id, '签名')
    if (!voided) html += linkBtn('data-thr-reopen', o.id, '重开')
    if (!voided) html += linkBtn('data-thr-void', o.id, '作废')
    if (active) html += linkBtn('data-thr-stop', o.id, '停止')
    html += linkBtn('data-thr-print', o.id, '打印')
    html += linkBtn('data-thr-detail', o.id, '详情')
    html += '</div>'
    return html
  }

  function renderOrderList(patient) {
    var typeF = state.orderTypeFilter || 'all'
    var cat = state.orderCatGroup || 'all'
    var statusF = state.orderStatusFilter || 'all'
    var countAll = global.TherapyMock.getOrders(patient.id, 'all', cat, statusF, typeF).length
    var countToday = global.TherapyMock.getOrders(patient.id, 'today', cat, statusF, typeF).length
    var orders = global.TherapyMock.getOrders(
      patient.id,
      state.orderFilter,
      cat,
      statusF,
      typeF,
    )
    var typeOpts = escapeAttr(
      JSON.stringify([
        { label: '全部类型', value: 'all' },
        { label: '临嘱', value: '临嘱' },
        { label: '长嘱', value: '长嘱' },
      ]),
    )
    var catOpts = escapeAttr(
      JSON.stringify([
        { label: '全部分类', value: 'all' },
        { label: '肠内', value: '肠内' },
        { label: '肠外', value: '肠外' },
        { label: '膳食', value: '膳食' },
        { label: '服务项目', value: '服务项目' },
      ]),
    )
    var statusOpts = escapeAttr(
      JSON.stringify([
        { label: '全部状态', value: 'all' },
        { label: '生效中', value: '生效中' },
        { label: '暂存', value: '暂存' },
        { label: '已停止', value: '已停止' },
        { label: '已作废', value: '已作废' },
      ]),
    )
    var rows =
      orders.length === 0
        ? '<tr><td colspan="14" class="screen-empty">暂无医嘱，可点击「开临嘱」开具</td></tr>'
        : orders
            .map(function (o) {
              var itemsHtml = (o.items || [])
                .map(function (it) {
                  return (
                    '<div class="ellipsis" title="' +
                    it.name +
                    '">' +
                    it.name +
                    (it.qtyText ? ' · ' + it.qtyText : '') +
                    '</div>'
                  )
                })
                .join('')
              return (
                '<tr>' +
                '<td>' +
                o.category +
                '</td>' +
                '<td>' +
                o.type +
                '</td>' +
                '<td>' +
                itemsHtml +
                '</td>' +
                '<td>' +
                (o.prep || '-') +
                '</td>' +
                '<td class="ellipsis" title="' +
                (o.usage || '-') +
                '">' +
                (o.usage || '-') +
                '</td>' +
                '<td>' +
                (o.days == null || o.days === '-' ? '-' : o.days) +
                '</td>' +
                '<td class="ellipsis" title="' +
                (o.meals || '-') +
                '">' +
                (o.meals || '-') +
                '</td>' +
                '<td>' +
                (o.urgent ? '<span class="hy-tag hy-tag--risk-high">加急</span>' : '-') +
                '</td>' +
                '<td>' +
                (o.amount != null ? Number(o.amount).toFixed(2) : '-') +
                '</td>' +
                '<td>' +
                o.orderTime +
                '</td>' +
                '<td>' +
                orderStatusHtml(o.status) +
                '</td>' +
                '<td>' +
                (o.signed
                  ? '<span class="scr-sign is-on">已签名</span>'
                  : '<span class="scr-sign">未签名</span>') +
                '</td>' +
                '<td>' +
                (o.stopAt || '-') +
                '</td>' +
                '<td>' +
                orderListOps(o) +
                '</td></tr>'
              )
            })
            .join('')

    return (
      '<div class="screen-toolbar thr-list-toolbar">' +
      '<div class="ops thr-ops">' +
      '<div class="thr-dropdown">' +
      '<button type="button" class="hy-btn hy-btn--primary" data-thr-open-menu="temp">开临嘱 ' +
      (global.hyIcon ? global.hyIcon('chevronDown', 14) : '▾') +
      '</button>' +
      '<div class="thr-dropdown__menu" id="thr-temp-menu" hidden>' +
      ['肠内', '肠外', '膳食', '服务项目']
        .map(function (c) {
          return (
            '<button type="button" data-thr-open-order="' +
            c +
            '" data-thr-order-type="临嘱">' +
            c +
            '</button>'
          )
        })
        .join('') +
      '</div></div>' +
      '<div class="thr-dropdown">' +
      '<button type="button" class="hy-btn hy-btn--primary" data-thr-open-menu="long">开长嘱 ' +
      (global.hyIcon ? global.hyIcon('chevronDown', 14) : '▾') +
      '</button>' +
      '<div class="thr-dropdown__menu" id="thr-long-menu" hidden>' +
      ['肠内', '肠外', '服务项目']
        .map(function (c) {
          return (
            '<button type="button" data-thr-open-order="' +
            c +
            '" data-thr-order-type="长嘱">' +
            c +
            '</button>'
          )
        })
        .join('') +
      '</div></div>' +
      '<button type="button" class="hy-btn hy-btn--ghost" data-thr-open-settings>营养设定</button>' +
      '<button type="button" class="hy-btn hy-btn--ghost" data-thr-analysis-list>营养分析</button>' +
      '<button type="button" class="hy-btn hy-btn--ghost" data-thr-toast="订单记录（原型演示）">查看订单记录</button>' +
      '<button type="button" class="hy-btn hy-btn--ghost" data-thr-toast="已同步（原型演示）">同步数据</button>' +
      '</div>' +
      '<div class="thr-list-toolbar__filters">' +
      '<div class="stats thr-filter">' +
      '<button type="button" class="stat' +
      (state.orderFilter === 'all' ? ' is-active' : '') +
      '" data-thr-filter="all">全部医嘱 <b>' +
      countAll +
      '</b></button>' +
      '<button type="button" class="stat' +
      (state.orderFilter === 'today' ? ' is-active' : '') +
      '" data-thr-filter="today">当日有效 <b>' +
      countToday +
      '</b></button>' +
      '</div>' +
      '<div class="thr-query-selects">' +
      '<div id="thr-order-type-filter" data-hy-select data-clearable="false" data-filterable="false" data-placeholder="医嘱类型" data-options="' +
      typeOpts +
      '" data-value="' +
      escapeAttr(typeF) +
      '" style="width:110px"></div>' +
      '<div id="thr-order-cat-filter" data-hy-select data-clearable="false" data-filterable="false" data-placeholder="医嘱分类" data-options="' +
      catOpts +
      '" data-value="' +
      escapeAttr(cat) +
      '" style="width:120px"></div>' +
      '<div id="thr-order-status-filter" data-hy-select data-clearable="false" data-filterable="false" data-placeholder="医嘱状态" data-options="' +
      statusOpts +
      '" data-value="' +
      escapeAttr(statusF) +
      '" style="width:110px"></div>' +
      '</div></div></div>' +
      '<div class="hy-table-wrap"><table class="hy-table hy-table--sticky-ends thr-order-table">' +
      '<thead><tr>' +
      '<th style="width:72px">分类</th>' +
      '<th style="width:64px">类型</th>' +
      '<th style="width:180px">项目内容</th>' +
      '<th style="width:56px">制剂</th>' +
      '<th style="width:160px">用法用量</th>' +
      '<th style="width:72px">疗程(天)</th>' +
      '<th style="width:100px">餐次</th>' +
      '<th style="width:56px">加急</th>' +
      '<th style="width:80px">金额(元)</th>' +
      '<th style="width:160px">开嘱时间</th>' +
      '<th style="width:80px">状态</th>' +
      '<th style="width:88px">签名状态</th>' +
      '<th style="width:90px">停用时间</th>' +
      '<th style="width:220px">操作</th>' +
      '</tr></thead><tbody>' +
      rows +
      '</tbody></table></div>'
    )
  }

  function openOrderDetail(orderId) {
    state.mode = 'order-detail'
    state.detailOrderId = orderId
    state.detailTab = 'info'
  }

  function renderOrderDetailHint(ord) {
    var status = ord.status === '已提交' ? '生效中' : ord.status || '-'
    return (
      '<div class="screen-hint">' +
      (ord.category || '-') +
      ' · ' +
      (ord.type || '-') +
      ' · ' +
      (ord.orderTime || '-') +
      ' · ' +
      status +
      (ord.signed ? ' · 已签名' : ' · 未签名') +
      (ord.urgent ? ' · 加急' : '') +
      '</div>'
    )
  }

  function orderDetailItemCount(ord) {
    if (ord.category === '膳食' && ord.dietPlan && ord.dietPlan.length) {
      return ord.dietPlan.reduce(function (n, d) {
        return n + ((d.lines && d.lines.length) || 0)
      }, 0)
    }
    if (ord.lines && ord.lines.length) return ord.lines.length
    if (ord.items && ord.items.length) return ord.items.length
    return 0
  }

  function orderDetailDayCount(ord) {
    if (ord.category === '膳食' && ord.dietPlan && ord.dietPlan.length) {
      return ord.dietPlan.length
    }
    return ord.days
  }

  /** 医嘱项目关键信息：金额/项目数/科室等；不与标题栏·明细·营养素 Tab 重复 */
  function renderOrderDetailMeta(ord) {
    var cells = []
    cells.push(
      '<div><span class="thr-detail-meta__label">金额</span><b class="thr-detail-meta__amount">' +
        (ord.amount != null ? Number(ord.amount).toFixed(2) + ' 元' : '-') +
        '</b></div>',
    )
    cells.push(
      '<div><span class="thr-detail-meta__label">项目数</span><span>' +
        orderDetailItemCount(ord) +
        (ord.category === '膳食' ? ' 道' : ' 种') +
        '</span></div>',
    )
    var dayCount = orderDetailDayCount(ord)
    if (dayCount != null && dayCount !== '' && dayCount !== '-') {
      cells.push(
        '<div><span class="thr-detail-meta__label">' +
          (isEnteralOrderCat(ord.category)
            ? '可用天数'
            : ord.category === '膳食'
              ? '方案天数'
              : '疗程') +
          '</span><span>' +
          dayCount +
          ' 天</span></div>',
      )
    }
    cells.push(
      '<div><span class="thr-detail-meta__label">开单科室</span><span>' +
        (ord.orderDept || '-') +
        '</span></div>',
    )
    if (isEnteralOrderCat(ord.category) || (ord.prep && ord.prep !== '-')) {
      cells.push(
        '<div><span class="thr-detail-meta__label">制剂</span><span>' +
          (ord.prep || '-') +
          '</span></div>',
      )
    }
    if (ord.category !== '膳食') {
      cells.push(
        '<div><span class="thr-detail-meta__label">配送时间</span><span>' +
          (ord.deliverMeal || '-') +
          '</span></div>',
      )
    }
    if (ord.stopAt && ord.stopAt !== '-') {
      cells.push(
        '<div><span class="thr-detail-meta__label">停用时间</span><span>' +
          ord.stopAt +
          '</span></div>',
      )
    }
    return '<div class="thr-detail-meta">' + cells.join('') + '</div>'
  }

  function renderOrderDetailInfo(ord) {
    return (
      renderOrderDetailMeta(ord) +
      '<div class="thr-detail-block">' +
      '<h4>' +
      (ord.category === '膳食' ? '食谱明细' : '项目明细') +
      '</h4>' +
      renderOrderDetailLines(ord) +
      '</div>'
    )
  }

  function getDietDetailDays(ord) {
    if (ord.dietPlan && ord.dietPlan.length) {
      return ord.dietPlan.map(function (d, i) {
        return {
          dateKey: d.dateKey || '',
          dateLabel: d.dateLabel || '',
          title:
            '第' +
            (i + 1) +
            '天' +
            (d.dateLabel ? ' · ' + d.dateLabel : d.dateKey ? ' · ' + d.dateKey : ''),
          lines: d.lines || [],
        }
      })
    }
    var lines = ord.lines || []
    if (!lines.length) return []
    var byKey = {}
    var orderKeys = []
    lines.forEach(function (l) {
      var key = l.dateKey || '_one'
      if (!byKey[key]) {
        byKey[key] = []
        orderKeys.push(key)
      }
      byKey[key].push(l)
    })
    return orderKeys.map(function (key, i) {
      return {
        dateKey: key === '_one' ? '' : key,
        dateLabel: '',
        title: key === '_one' ? '第1天' : '第' + (i + 1) + '天 · ' + key,
        lines: byKey[key],
      }
    })
  }

  function sortDietLinesByMeal(lines) {
    return (lines || []).slice().sort(function (a, b) {
      var ia = MEALS.indexOf(a.meal || '')
      var ib = MEALS.indexOf(b.meal || '')
      if (ia < 0) ia = 99
      if (ib < 0) ib = 99
      if (ia !== ib) return ia - ib
      return 0
    })
  }

  /** 膳食详情表：使用时间 | 餐次 | 品名 | 数量 | 规格（时间/餐次合并单元格，无序号） */
  function renderDietDetailTable(ord) {
    var days = getDietDetailDays(ord)
    if (!days.length) {
      return '<div class="screen-empty">暂无膳食明细</div>'
    }
    var body = ''
    days.forEach(function (day) {
      var lines = sortDietLinesByMeal(day.lines)
      if (!lines.length) return
      var dateText =
        day.dateKey && day.dateKey !== '-' && day.dateKey !== '_one'
          ? day.dateKey
          : day.dateLabel || '-'
      var mealGroups = []
      lines.forEach(function (l) {
        var meal = l.meal || '-'
        var last = mealGroups[mealGroups.length - 1]
        if (!last || last.meal !== meal) {
          mealGroups.push({ meal: meal, lines: [l] })
        } else {
          last.lines.push(l)
        }
      })
      var dayRowspan = lines.length
      var dateWritten = false
      mealGroups.forEach(function (mg) {
        var mealRowspan = mg.lines.length
        var mealWritten = false
        mg.lines.forEach(function (l) {
          var dish = global.TherapyMock.getDietDishById(l.dishId)
          body += '<tr>'
          if (!dateWritten) {
            body +=
              '<td class="thr-diet-detail-td--span" rowspan="' +
              dayRowspan +
              '">' +
              dateText +
              '</td>'
            dateWritten = true
          }
          if (!mealWritten) {
            body +=
              '<td class="thr-diet-detail-td--span" rowspan="' +
              mealRowspan +
              '">' +
              mg.meal +
              '</td>'
            mealWritten = true
          }
          body +=
            '<td>' +
            (dish ? dish.name : l.dishId) +
            '</td><td>' +
            (l.qty || 1) +
            '</td><td>' +
            (l.unit || (dish && dish.unit) || '份') +
            '</td></tr>'
        })
      })
    })
    if (!body) {
      return '<div class="screen-empty">暂无膳食明细</div>'
    }
    return (
      '<div class="hy-table-wrap thr-diet-detail-wrap">' +
      '<table class="hy-table thr-diet-detail-table">' +
      '<thead><tr>' +
      '<th>使用时间</th><th>餐次</th><th>品名</th><th>数量</th><th>规格</th>' +
      '</tr></thead><tbody>' +
      body +
      '</tbody></table></div>'
    )
  }

  function renderOrderDetailLines(ord) {
    if (ord.category === '膳食') {
      return renderDietDetailTable(ord)
    }
    var plines = ord.lines || []
    if (!plines.length) {
      return (
        '<div class="hy-table-wrap"><table class="hy-table">' +
        '<thead><tr><th>项目名称</th><th>开单数量</th></tr></thead><tbody>' +
        (ord.items || [])
          .map(function (it) {
            return (
              '<tr><td>' +
              it.name +
              '</td><td>' +
              (it.qtyText || '-') +
              '</td></tr>'
            )
          })
          .join('') +
        '</tbody></table></div>'
      )
    }
    var isEn = isEnteralOrderCat(ord.category)
    var daysHead = isEn ? '可用天数' : '疗程(天)'
    var densHead = isEn || ord.category === '肠外'
      ? '<th>能量密度</th>'
      : ''
    return (
      '<div class="hy-table-wrap"><table class="hy-table">' +
      '<thead><tr>' +
      '<th>项目名称</th><th>开单数量</th><th>用法</th><th>用量</th><th>频次</th>' +
      '<th>' +
      daysHead +
      '</th><th>液量</th>' +
      densHead +
      '<th>餐次</th><th>标签说明</th>' +
      '</tr></thead><tbody>' +
      plines
        .map(function (l) {
          var p = global.TherapyMock.getProductById(l.productId)
          var daysVal = l.days
          var densVal = p && p.density != null ? p.density : '-'
          if (isEn && p && global.TherapyMock.calcCompoundMeta) {
            var meta = global.TherapyMock.calcCompoundMeta(p, l)
            daysVal = meta.availableDays
            densVal = meta.density
          }
          return (
            '<tr><td>' +
            (p ? p.name : l.productId) +
            '</td><td>' +
            (l.qty || 1) +
            (p ? p.unit : '') +
            '</td><td>' +
            (l.usage || '-') +
            '</td><td>' +
            (l.dose || '-') +
            (p ? p.doseUnit || '' : '') +
            '</td><td>' +
            (l.freq || '-') +
            '</td><td>' +
            (daysVal == null ? '-' : daysVal) +
            '</td><td>' +
            (l.liquid ? l.liquid + ' ml' : '-') +
            '</td>' +
            (densHead
              ? '<td>' + densVal + (densVal !== '-' ? ' kcal/ml' : '') + '</td>'
              : '') +
            '<td>' +
            ((l.meals || []).join('、') || '-') +
            '</td><td>' +
            (l.label || '-') +
            '</td></tr>'
          )
        })
        .join('') +
      '</tbody></table></div>'
    )
  }

  function orderDetailNutrientSnap(ord) {
    return (
      ord.nutrientSnapshot ||
      (global.TherapyMock.nutrientsFromOrder
        ? global.TherapyMock.nutrientsFromOrder(ord)
        : null) ||
      {}
    )
  }

  function renderOrderDetailNutri(patient, ord) {
    var snap = orderDetailNutrientSnap(ord)
    var groups = {}
    ANALYSIS_ROWS.forEach(function (row) {
      var cat = row.cat || '其它'
      if (!groups[cat]) groups[cat] = []
      groups[cat].push(row)
    })
    var keys = Object.keys(groups)
    if (!keys.length) {
      return '<div class="screen-empty">暂无营养素数据</div>'
    }
    return keys
      .map(function (cat) {
        return (
          '<div class="thr-detail-block">' +
          '<h4>' +
          cat +
          '</h4>' +
          '<div class="hy-field-grid">' +
          groups[cat]
            .map(function (row) {
              var v = snap[row.key]
              var text =
                v == null || v === ''
                  ? '-'
                  : Number(v).toFixed(row.key === 'energy' ? 0 : 1)
              return fieldInputSuffix(
                row.name,
                'readonly value="' + text + '"',
                row.unit,
              )
            })
            .join('') +
          '</div></div>'
        )
      })
      .join('')
  }

  function renderOrderDetailExec(patient, ord) {
    var list =
      (global.TherapyMock.getOrderExecutions &&
        global.TherapyMock.getOrderExecutions(patient.id, ord.id)) ||
      ord.executions ||
      []
    if (!list.length) {
      return '<div class="screen-empty">暂无执行单数据</div>'
    }
    return (
      '<div class="hy-table-wrap"><table class="hy-table">' +
      '<thead><tr>' +
      '<th>执行单号</th><th>项目</th><th>执行时间</th><th>当前步骤</th>' +
      '<th>开单数量</th><th>已收费</th><th>已配制</th><th>已配送</th>' +
      '<th>退费申请中</th><th>已退费</th>' +
      '</tr></thead><tbody>' +
      list
        .map(function (ex) {
          var u = ex.unit || ''
          function q(n) {
            return (n == null ? 0 : n) + u
          }
          return (
            '<tr><td>' +
            (ex.execNo || ex.id) +
            '</td><td>' +
            (ex.name || '-') +
            '</td><td>' +
            (ex.execAt || '-') +
            '</td><td>' +
            (ex.step || '-') +
            '</td><td>' +
            q(ex.orderedQty) +
            '</td><td>' +
            q(ex.chargedQty) +
            '</td><td>' +
            q(ex.preparedQty) +
            '</td><td>' +
            q(ex.deliveredQty) +
            '</td><td>' +
            q(ex.refundApplyQty) +
            '</td><td>' +
            q(ex.refundedQty) +
            '</td></tr>'
          )
        })
        .join('') +
      '</tbody></table></div>'
    )
  }

  function renderOrderDetail(patient) {
    var ord = global.TherapyMock.getOrderById(patient.id, state.detailOrderId)
    if (!ord) {
      return (
        '<div class="screen-form-page thr-order-detail-page">' +
        '<div class="screen-toolbar">' +
        '<div class="screen-toolbar__main"><div class="screen-title">医嘱详情</div></div>' +
        '<div class="ops"><button type="button" class="hy-btn hy-btn--ghost hy-btn--sm" data-thr-back-list>返回</button></div>' +
        '</div><div class="screen-empty">未找到该医嘱</div></div>'
      )
    }
    var tab = state.detailTab || 'info'
    var body =
      tab === 'nutri'
        ? renderOrderDetailNutri(patient, ord)
        : tab === 'exec'
          ? renderOrderDetailExec(patient, ord)
          : renderOrderDetailInfo(ord)

    /* 颜色语义对齐列表：常规=secondary，作废/停止=ghost+danger；暂存可编辑续编 */
    var isDraft = ord.status === '暂存'
    var canCopy = ord.category === '膳食' || ord.category === '肠外' || isEnteralOrderCat(ord.category)
    var ops =
      '<button type="button" class="hy-btn hy-btn--ghost hy-btn--sm" data-thr-back-list>返回</button>' +
      (isDraft
        ? '<button type="button" class="hy-btn hy-btn--secondary hy-btn--sm" data-thr-edit="' +
          ord.id +
          '">编辑</button>'
        : '') +
      (!ord.signed && ord.status !== '已作废' && !isDraft
        ? '<button type="button" class="hy-btn hy-btn--secondary hy-btn--sm" data-thr-sign="' +
          ord.id +
          '">签名</button>'
        : '') +
      (ord.status !== '已作废'
        ? '<button type="button" class="hy-btn hy-btn--secondary hy-btn--sm" data-thr-reopen="' +
          ord.id +
          '">重开</button>' +
          '<button type="button" class="hy-btn hy-btn--ghost hy-btn--danger hy-btn--sm" data-thr-void="' +
          ord.id +
          '">作废</button>'
        : '') +
      (ord.status === '生效中' || ord.status === '已提交' || isDraft
        ? '<button type="button" class="hy-btn hy-btn--ghost hy-btn--danger hy-btn--sm" data-thr-stop="' +
          ord.id +
          '">停止</button>'
        : '') +
      (canCopy
        ? '<button type="button" class="hy-btn hy-btn--secondary hy-btn--sm" data-thr-copy-as="临嘱" data-thr-copy-id="' +
          ord.id +
          '">复制为临嘱</button>'
        : '') +
      (canCopy && ord.category !== '膳食'
        ? '<button type="button" class="hy-btn hy-btn--secondary hy-btn--sm" data-thr-copy-as="长嘱" data-thr-copy-id="' +
          ord.id +
          '">复制为长嘱</button>'
        : '') +
      '<button type="button" class="hy-btn hy-btn--secondary hy-btn--sm" data-thr-print="' +
      ord.id +
      '">打印</button>'

    return (
      '<div class="screen-form-page thr-order-detail-page thr-energy-page--readonly">' +
      '<div class="screen-toolbar">' +
      '<div class="screen-toolbar__main">' +
      '<div class="screen-title">医嘱详情</div>' +
      renderOrderDetailHint(ord) +
      '</div>' +
      '<div class="ops">' +
      ops +
      '</div></div>' +
      '<div class="thr-formula-tabs">' +
      '<button type="button" class="thr-formula-tab' +
      (tab === 'info' ? ' is-active' : '') +
      '" data-thr-detail-tab="info">医嘱项目</button>' +
      '<button type="button" class="thr-formula-tab' +
      (tab === 'nutri' ? ' is-active' : '') +
      '" data-thr-detail-tab="nutri">营养素数据</button>' +
      '<button type="button" class="thr-formula-tab' +
      (tab === 'exec' ? ' is-active' : '') +
      '" data-thr-detail-tab="exec">执行单</button>' +
      '</div>' +
      '<div class="thr-order-detail-body">' +
      body +
      '</div></div>'
    )
  }

  /* ========== 营养设定弹框 / 表单 ========== */
  function settingStatusHtml(status) {
    if (status === '生效中') return '<span class="scr-status is-done">生效中</span>'
    if (status === '已作废') return '<span class="scr-status">' + status + '</span>'
    return '<span class="scr-status is-pending">' + (status || '-') + '</span>'
  }

  function settingRowHtml(s, withActiveOps) {
    var ops =
      '<div class="action-cell">' +
      linkBtn('data-thr-setting-view', s.id, '查看') +
      (withActiveOps && s.status === '生效中'
        ? linkBtn('data-thr-setting-stop', s.id, '停止') +
          linkBtn('data-thr-setting-void', s.id, '作废')
        : '') +
      '</div>'
    return (
      '<tr>' +
      '<td>' +
      (s.startAt || '-') +
      '</td>' +
      '<td>' +
      s.formula +
      '</td>' +
      '<td>' +
      s.energy +
      '</td>' +
      '<td>' +
      s.protein +
      '</td>' +
      '<td>' +
      s.fat +
      '</td>' +
      '<td>' +
      s.carb +
      '</td>' +
      '<td>' +
      s.creator +
      '</td>' +
      '<td>' +
      (s.endAt || '-') +
      '</td>' +
      '<td>' +
      settingStatusHtml(s.status) +
      '</td>' +
      '<td>' +
      ops +
      '</td></tr>'
    )
  }

  function openSettingsModal(patient, rerender) {
    var box = document.getElementById('thr-settings-modal')
    if (!box) {
      box = document.createElement('div')
      box.id = 'thr-settings-modal'
      box.className = 'hy-modal thr-modal'
      document.body.appendChild(box)
    }

    function paint() {
      var active = global.TherapyMock.getActiveSetting(patient.id)
      var list = global.TherapyMock.getSettings(patient.id)
      var history = list.filter(function (s) {
        return s.status !== '生效中'
      })
      var activeHtml = !active
        ? '<div class="thr-settings-empty">暂无生效设定</div>'
        : '<div class="thr-settings-active">' +
          '<div class="thr-settings-active__head">' +
          '<div class="thr-settings-active__info">' +
          '<strong>' +
          active.formula +
          '公式</strong>' +
          settingStatusHtml(active.status) +
          '<span class="thr-settings-active__meta">' +
          '<span>创建人：' +
          active.creator +
          '</span><span>开始时间：' +
          (active.startAt || '-') +
          '</span></span></div>' +
          '<div class="action-cell">' +
          linkBtn('data-thr-setting-view', active.id, '查看') +
          linkBtn('data-thr-setting-stop', active.id, '停止') +
          linkBtn('data-thr-setting-void', active.id, '作废') +
          '</div></div>' +
          '<div class="thr-settings-active__metrics">' +
          '<div><em>热量</em><b>' +
          active.energy +
          '</b><span>kcal/d</span></div>' +
          '<div><em>蛋白质</em><b>' +
          active.protein +
          '</b><span>g/d</span></div>' +
          '<div><em>脂肪</em><b>' +
          active.fat +
          '</b><span>g/d</span></div>' +
          '<div><em>碳水化合物</em><b>' +
          active.carb +
          '</b><span>g/d</span></div></div></div>'

      var rows =
        history.length === 0
          ? '<tr><td colspan="10" class="screen-empty">暂无历史设定</td></tr>'
          : history.map(function (s) {
              return settingRowHtml(s, false)
            }).join('')

      box.innerHTML =
        '<div class="hy-modal__dialog thr-settings-dialog" role="dialog" aria-modal="true">' +
        '<div class="hy-modal__header"><h3 class="hy-modal__title">营养设定</h3>' +
        '<button type="button" class="hy-modal__close" data-thr-settings-close aria-label="关闭">×</button></div>' +
        '<div class="hy-modal__body thr-settings-body">' +
        '<div class="thr-settings-section">' +
        '<div class="thr-settings-section__head">' +
        '<div class="thr-settings-section__title">当前生效设定</div>' +
        '<button type="button" class="hy-btn hy-btn--primary hy-btn--sm" data-thr-settings-add>新增营养设定</button>' +
        '</div>' +
        activeHtml +
        '</div>' +
        '<div class="thr-settings-section">' +
        '<div class="thr-settings-section__title">历史设定</div>' +
        '<div class="hy-table-wrap thr-settings-table-wrap"><table class="hy-table hy-table--sticky-ends">' +
        '<thead><tr>' +
        '<th style="width:150px">开始时间</th>' +
        '<th style="width:90px">公式</th>' +
        '<th style="width:100px">热量(kcal/d)</th>' +
        '<th style="width:90px">蛋白质(g/d)</th>' +
        '<th style="width:80px">脂肪(g/d)</th>' +
        '<th style="width:100px">碳水化合物(g/d)</th>' +
        '<th style="width:72px">创建人</th>' +
        '<th style="width:150px">结束时间</th>' +
        '<th style="width:72px">状态</th>' +
        '<th style="width:100px">操作</th>' +
        '</tr></thead><tbody>' +
        rows +
        '</tbody></table></div></div></div>' +
        '<div class="hy-modal__footer">' +
        '<button type="button" class="hy-btn hy-btn--ghost" data-thr-settings-close>关闭</button>' +
        '</div></div>'
      box.hidden = false
    }

    paint()
    box.onclick = function (e) {
      if (e.target === box || e.target.closest('[data-thr-settings-close]')) {
        box.hidden = true
        return
      }
      if (e.target.closest('[data-thr-settings-add]')) {
        box.hidden = true
        openSettingsAdd(patient)
        if (rerender) rerender()
        return
      }
      var stop = e.target.closest('[data-thr-setting-stop]')
      if (stop) {
        var stopId = stop.getAttribute('data-thr-setting-stop')
        global.HyWidgets.confirmDanger('停止', '该营养设定', function () {
          global.TherapyMock.stopSetting(patient.id, stopId)
          toast('已停止')
          paint()
        })
        return
      }
      var voidBtn = e.target.closest('[data-thr-setting-void]')
      if (voidBtn) {
        var voidId = voidBtn.getAttribute('data-thr-setting-void')
        global.HyWidgets.confirmDanger('作废', '该营养设定', function () {
          global.TherapyMock.voidSetting(patient.id, voidId)
          toast('已作废')
          paint()
        })
        return
      }
      var view = e.target.closest('[data-thr-setting-view]')
      if (view) {
        var sid = view.getAttribute('data-thr-setting-view')
        if (openSettingsView(patient, sid)) {
          box.hidden = true
          if (rerender) rerender()
        }
      }
    }
  }

  function reqLabel(text) {
    return '<span class="is-required">*</span>' + text
  }

  function approxBirthDate(age) {
    var y = new Date().getFullYear() - (Number(age) || 40)
    return y + '-01-01'
  }

  function ageFromBirth(birth) {
    if (!birth) return null
    var d = new Date(birth)
    if (isNaN(d.getTime())) return null
    var now = new Date()
    var age = now.getFullYear() - d.getFullYear()
    var m = now.getMonth() - d.getMonth()
    if (m < 0 || (m === 0 && now.getDate() < d.getDate())) age--
    return age < 0 ? null : age
  }

  function ensureBeeFormDefaults(patient) {
    if (!state.birthDate) state.birthDate = approxBirthDate(patient.age)
    if (!state.activityLabel) state.activityLabel = '轻体力活动'
    if (!state.diseaseOption) state.diseaseOption = '术后（没有并发症）、正常人群'
    if (!state.popType) state.popType = '普通人群'
    if (!state.activityFactor) {
      state.activityFactor = global.TherapyMock.palByActivity(state.activityLabel)
    }
  }

  function syncSettingsInputsFromDom() {
    var beeMethod = selectVal('thr-bee-method', state.beeMethod)
    if (beeMethod) state.beeMethod = beeMethod
    var burnMethod = selectVal('thr-burn-method', state.burnMethod)
    if (burnMethod) state.burnMethod = burnMethod
    var physio = selectVal('thr-dris-physio', state.drisPhysio)
    if (physio) state.drisPhysio = physio
    var activity = selectVal('thr-activity', state.activityLabel)
    if (activity) {
      state.activityLabel = activity
      var mapped = global.TherapyMock.palByActivity(activity)
      var palInput = Number((document.getElementById('thr-activity-factor') || {}).value)
      if (!isNaN(palInput) && palInput > 0) state.activityFactor = palInput
      else state.activityFactor = mapped
    }
    var disease = selectVal('thr-disease', state.diseaseOption)
    if (disease) state.diseaseOption = disease
    var pop = selectVal('thr-pop-type', state.popType)
    if (pop) state.popType = pop
    var sex = selectVal('thr-sex', '')
    if (sex) state.sexEdit = sex
    var birthEl = document.getElementById('thr-birth')
    if (birthEl && birthEl.value) state.birthDate = birthEl.value
    var act = Number((document.getElementById('thr-activity-factor') || {}).value)
    if (!isNaN(act) && act > 0) state.activityFactor = act
    var stress = Number((document.getElementById('thr-stress') || {}).value)
    if (!isNaN(stress) && stress > 0) state.stressFactor = stress
    var tbsa = Number((document.getElementById('thr-tbsa') || {}).value)
    if (!isNaN(tbsa) && tbsa >= 0) state.tbsa = tbsa
    var pbd = Number((document.getElementById('thr-pbd') || {}).value)
    if (!isNaN(pbd) && pbd >= 0) state.pbd = pbd
    var prior = Number((document.getElementById('thr-prior-kcal') || {}).value)
    if (!isNaN(prior) && prior >= 0) state.priorKcal = prior
    var temp = Number((document.getElementById('thr-temp') || {}).value)
    if (!isNaN(temp) && temp > 0) state.tempC = temp
    var thumb = Number((document.getElementById('thr-thumb-kcal') || {}).value)
    if (!isNaN(thumb) && thumb > 0) state.thumbKcal = thumb
    var height = Number((document.getElementById('thr-height') || {}).value)
    if (!isNaN(height) && height > 0) state.heightEdit = height
    var weight = Number((document.getElementById('thr-weight') || {}).value)
    if (!isNaN(weight) && weight > 0) state.weightEdit = weight
    var deviation = Number((document.getElementById('thr-deviation') || {}).value)
    if (!isNaN(deviation)) state.deviation = deviation
    var dietRatio = Number((document.getElementById('thr-diet-ratio') || {}).value)
    if (!isNaN(dietRatio)) state.dietRatio = dietRatio
    var enteralRatio = Number((document.getElementById('thr-enteral-ratio') || {}).value)
    if (!isNaN(enteralRatio)) state.enteralRatio = enteralRatio
    var parenteralRatio = Number((document.getElementById('thr-parenteral-ratio') || {}).value)
    if (!isNaN(parenteralRatio)) state.parenteralRatio = parenteralRatio
    var pn = (document.getElementById('thr-pn-kcal') || {}).value
    if (pn != null) state.pnKcal = pn
  }

  function patientDiseaseText(patient) {
    return [
      state.diseaseOption,
      patient.admitDiagnosis,
      patient.diagnosis,
      (patient.tags || []).join(' '),
    ].join(' ')
  }

  function settingsCalcOpts(patient, override) {
    var o = override || {}
    var height =
      Number(o.height != null ? o.height : state.heightEdit != null ? state.heightEdit : patient.height) ||
      160
    var weight =
      Number(o.weight != null ? o.weight : state.weightEdit != null ? state.weightEdit : patient.weight) ||
      50
    var sex = o.sex || state.sexEdit || patient.sex || '男'
    var age =
      Number(o.age != null ? o.age : ageFromBirth(state.birthDate) || patient.age) || 40
    var usedWeight = weight
    if ((o.weightMode || state.weightMode) === 'ideal') {
      usedWeight = global.TherapyMock.idealBodyWeight(height, age)
    }
    return {
      sex: sex,
      age: age,
      height: height,
      weight: usedWeight,
      beeMethod: state.beeMethod,
      activityFactor: Number(o.activityFactor != null ? o.activityFactor : state.activityFactor) || 1.5,
      stressFactor: Number(o.stressFactor != null ? o.stressFactor : state.stressFactor) || 1,
      tbsa: Number(o.tbsa != null ? o.tbsa : state.tbsa) || 20,
      pbd: Number(o.pbd != null ? o.pbd : state.pbd) || 3,
      priorKcal: Number(o.priorKcal != null ? o.priorKcal : state.priorKcal) || 1500,
      tempC: Number(o.tempC != null ? o.tempC : state.tempC) || 37.5,
      burnMethod: state.burnMethod,
      kcalPerKg: Number(o.kcalPerKg != null ? o.kcalPerKg : state.thumbKcal) || 28,
      weightMode: o.weightMode || state.weightMode,
      dryWeight: Number(o.dryWeight != null ? o.dryWeight : state.dryWeight) || weight,
      physio: state.drisPhysio,
    }
  }

  function emptyMacroDraft(patient) {
    var micros = global.TherapyMock.defaultMicros(patient.sex, patient.age)
    return Object.assign(
      {
        energy: '',
        energyKj: '',
        energyPerKg: '',
        protein: '',
        fat: '',
        carb: '',
        proteinPerKg: '',
        fatPerKg: '',
        carbPerKg: '',
        proteinRatio: '',
        fatRatio: '',
        carbRatio: '',
        weightUsed: patient.weight || 50,
      },
      micros,
    )
  }

  /** 按当前公式与体重口径重算目标草稿（默认实际体重） */
  function refreshSettingsDraft(patient) {
    state.calcResult = global.TherapyMock.calcNutritionSetting(
      state.formulaTab,
      settingsCalcOpts(patient),
    )
    state.draftTargets = global.TherapyMock.draftFromCalcResult(
      state.calcResult,
      patient.sex,
      patient.age,
    )
    return state.calcResult
  }

  function ensureSettingsResult(patient) {
    if (state.settingsReadonly) {
      if (state.calcResult && state.draftTargets) return state.calcResult
      if (!state.draftTargets) state.draftTargets = emptyMacroDraft(patient)
    return (
        state.calcResult || {
          bee: '',
          formula: state.formulaTab,
          ibw: global.TherapyMock.idealBodyWeight(
            state.heightEdit != null ? state.heightEdit : patient.height || 160,
            ageFromBirth(state.birthDate) || patient.age || 40,
          ),
          bmi: '',
        }
      )
    }
    if (state.calcResult && state.calcResult.formula === state.formulaTab && state.draftTargets) {
      return state.calcResult
    }
    return refreshSettingsDraft(patient)
  }

  function nutrientFieldHtml(label, key, unit, value) {
    var display = value == null || value === '' ? '' : value
    return (
      '<label class="hy-field thr-nutri-field">' +
      '<span class="hy-field__label">' +
      label +
      '</span>' +
      '<span class="hy-input hy-input--block">' +
      '<input type="number" step="any" data-thr-nutrient="' +
      key +
      '" value="' +
      display +
      '"' +
      settingsRoAttr('') +
      ' />' +
      '<span class="hy-input__suffix">' +
      unit +
      '</span></span></label>'
    )
  }

  function renderBeeFormulaSection(patient, r) {
    ensureBeeFormDefaults(patient)
    var sex = state.sexEdit || patient.sex || '男'
    var height = state.heightEdit != null ? state.heightEdit : patient.height || 160
    var weight = state.weightEdit != null ? state.weightEdit : patient.weight || 50
    var age = ageFromBirth(state.birthDate) || patient.age || 40
    var ibw = r.ibw || global.TherapyMock.idealBodyWeight(height, age)
    var bmi = r.bmi
    if (bmi == null && height > 0) {
      bmi = Math.round((weight / Math.pow(height / 100, 2)) * 10) / 10
    }
    var stressRef = global.TherapyMock.stressRefByDisease
      ? global.TherapyMock.stressRefByDisease(state.diseaseOption)
      : String(global.TherapyMock.stressByDisease(state.diseaseOption))
    var activityOpts = Object.keys(global.TherapyMock.ACTIVITY_PAL).map(function (k) {
      return { label: k, value: k }
    })
    var diseaseOpts = Object.keys(global.TherapyMock.DISEASE_STRESS).map(function (k) {
      return { label: k, value: k }
    })
    return (
      '<div class="screen-section">' +
      '<div class="thr-energy__title">计算公式</div>' +
      '<div class="hy-field-grid">' +
      fieldInput(
        reqLabel('出生日期'),
        'id="thr-birth" type="date" value="' + (state.birthDate || '') + '"',
      ) +
      fieldSelect(reqLabel('性别'), {
        id: 'thr-sex',
        value: sex === '女' ? '女' : '男',
        options: [
          { label: '男', value: '男' },
          { label: '女', value: '女' },
        ],
      }) +
      fieldInputSuffix(
        reqLabel('身高'),
        'id="thr-height" type="number" step="0.1" value="' + height + '"',
        'cm',
      ) +
      fieldInputSuffix(
        '实际体重',
        'id="thr-weight" type="number" step="0.1" value="' + weight + '"',
        'kg',
      ) +
      fieldInputSuffix(
        '理想体重',
        'id="thr-ideal" type="number" value="' + ibw + '" readonly',
        'kg',
      ) +
      fieldInput('BMI', 'id="thr-bmi" value="' + (bmi || '-') + '" readonly') +
      fieldSelect(reqLabel('体力活动'), {
        id: 'thr-activity',
        value: state.activityLabel,
        options: activityOpts,
      }) +
      fieldInputSuffix(
        '体力活动水平系数',
        'id="thr-activity-factor" type="number" step="0.1" min="1" max="2.2" value="' +
          state.activityFactor +
          '"',
        'PAL',
      ) +
      fieldInput('BEE', 'id="thr-bee" value="' + (r.bee || 0) + '" readonly') +
      fieldSelect(reqLabel('疾病'), {
        id: 'thr-disease',
        value: state.diseaseOption,
        options: diseaseOpts,
      }) +
      fieldInputSuffix(
        reqLabel('疾病应激系数'),
        'id="thr-stress" type="number" step="0.1" value="' + state.stressFactor + '"',
        '参考范围:' + stressRef,
      ) +
      fieldSelect(reqLabel('人群类型'), {
        id: 'thr-pop-type',
        value: state.popType,
            options: [
          { label: '普通人群', value: '普通人群' },
          { label: '孕产妇', value: '孕产妇' },
          { label: '儿童青少年', value: '儿童青少年' },
          { label: '老年人', value: '老年人' },
            ],
          }) +
      fieldInputSuffix(
        '肠外营养剂热量',
        'id="thr-pn-kcal" type="number" value="' + (state.pnKcal === '' ? '' : state.pnKcal) + '"',
        'kcal/d',
      ) +
      fieldInputSuffix(
        '合理偏差值',
        'id="thr-deviation" type="number" value="' + state.deviation + '"',
        '%',
      ) +
      fieldInputSuffix(
        reqLabel('膳食占比'),
        'id="thr-diet-ratio" type="number" value="' + state.dietRatio + '"',
        '%',
      ) +
      fieldInputSuffix(
        reqLabel('肠内占比'),
        'id="thr-enteral-ratio" type="number" value="' + state.enteralRatio + '"',
        '%',
      ) +
      fieldInputSuffix(
        reqLabel('肠外占比'),
        'id="thr-parenteral-ratio" type="number" value="' + state.parenteralRatio + '"',
        '%',
      ) +
      '</div></div>'
    )
  }

  function renderFormulaParams(patient, r) {
    if (state.formulaTab === 'BEE') return renderBeeFormulaSection(patient, r)
    if (state.formulaTab === 'DRIs') {
    var d = r.dris || global.TherapyMock.lookupDris(patient.sex, patient.age, state.drisPhysio)
    return (
        '<div class="screen-section">' +
        '<div class="thr-energy__title">计算公式</div>' +
      '<div class="hy-field-grid">' +
      fieldSelect('生理状态', {
        id: 'thr-dris-physio',
        value: state.drisPhysio,
        options: [
          { label: '普通', value: '普通' },
          { label: '孕期', value: '孕期' },
          { label: '哺乳', value: '哺乳' },
        ],
      }) +
        fieldInput('匹配', 'value="' + d.matchedLabel + '" readonly') +
        fieldInputSuffix(
          '实际体重',
          'id="thr-weight" type="number" step="0.1" value="' +
            (state.weightEdit != null ? state.weightEdit : patient.weight || 50) +
            '"',
          'kg',
        ) +
      '</div></div>'
    )
  }
    if (state.formulaTab === '拇指法则') {
    return (
        '<div class="screen-section">' +
        '<div class="thr-energy__title">计算公式</div>' +
      '<div class="hy-field-grid">' +
      fieldInputSuffix(
          '热量强度',
          'id="thr-thumb-kcal" type="number" min="25" max="30" step="1" value="' +
            state.thumbKcal +
            '"',
          'kcal/kg',
        ) +
        fieldInputSuffix(
          '实际体重',
          'id="thr-weight" type="number" step="0.1" value="' +
            (state.weightEdit != null ? state.weightEdit : patient.weight || 50) +
            '"',
        'kg',
      ) +
      fieldInputSuffix(
          '身高',
          'id="thr-height" type="number" step="0.1" value="' +
            (state.heightEdit != null ? state.heightEdit : patient.height || 160) +
            '"',
          'cm',
        ) +
      '</div></div>'
    )
  }
    return (
      '<div class="screen-section">' +
      '<div class="thr-energy__title">计算公式</div>' +
      (r.warn ? '<p class="thr-warn">' + r.warn + '</p>' : '') +
      '<div class="hy-field-grid">' +
      fieldSelect('公式', {
        id: 'thr-burn-method',
        value: state.burnMethod,
        options: [
          { label: 'Toronto', value: 'Toronto' },
          { label: 'Curreri', value: 'Curreri' },
          { label: '简化比率', value: 'ratio' },
        ],
      }) +
      fieldInputSuffix('TBSA', 'id="thr-tbsa" type="number" value="' + state.tbsa + '"', '%') +
      fieldInputSuffix('PBD', 'id="thr-pbd" type="number" value="' + state.pbd + '"', '天') +
      (state.burnMethod === 'Toronto'
        ? fieldInputSuffix(
            '前24h热量',
            'id="thr-prior-kcal" type="number" value="' + state.priorKcal + '"',
            'kcal',
          ) +
          fieldInputSuffix(
            '体温',
            'id="thr-temp" type="number" step="0.1" value="' + state.tempC + '"',
            '℃',
          )
        : '') +
      fieldInputSuffix(
        '实际体重',
        'id="thr-weight" type="number" step="0.1" value="' +
          (state.weightEdit != null ? state.weightEdit : patient.weight || 50) +
          '"',
        'kg',
      ) +
      '</div></div>'
    )
  }

  function renderSettingsSidePanel() {
    var d = state.draftTargets || {}
    var readonly = state.settingsReadonly
    function item(label, main, unit, sub) {
      return (
        '<div class="thr-macro-item">' +
        '<em>' +
        label +
        '</em><b>' +
        (main == null || main === '' ? '-' : main) +
        '</b><span>' +
        unit +
        '</span>' +
        (sub ? '<small>' + sub + '</small>' : '') +
        '</div>'
      )
    }
    return (
      '<aside class="screen-score-panel thr-side-panel">' +
      '<div class="screen-score-panel__label">热能及三大营养素</div>' +
      '<div class="screen-score-panel__body">' +
      '<div class="thr-macro-list">' +
      item(
        '所需热量',
        d.energy,
        'kcal/d',
        (d.energyPerKg != null && d.energyPerKg !== '' ? d.energyPerKg + ' kcal/(kg·d)' : '') +
          (d.energyKj != null && d.energyKj !== '' ? ' · ' + d.energyKj + ' kJ/d' : ''),
      ) +
      item(
        '所需蛋白质',
        d.protein,
        'g/d',
        (d.proteinPerKg != null && d.proteinPerKg !== '' ? d.proteinPerKg + ' g/(kg·d)' : '') +
          (d.proteinRatio != null && d.proteinRatio !== ''
            ? ' · 热量比 ' + d.proteinRatio + '%'
            : ''),
      ) +
      item(
        '所需脂肪',
        d.fat,
        'g/d',
        (d.fatPerKg != null && d.fatPerKg !== '' ? d.fatPerKg + ' g/(kg·d)' : '') +
          (d.fatRatio != null && d.fatRatio !== '' ? ' · 热量比 ' + d.fatRatio + '%' : ''),
      ) +
      item(
        '所需碳水化合物',
        d.carb,
        'g/d',
        (d.carbPerKg != null && d.carbPerKg !== '' ? d.carbPerKg + ' g/(kg·d)' : '') +
          (d.carbRatio != null && d.carbRatio !== '' ? ' · 热量比 ' + d.carbRatio + '%' : ''),
      ) +
      '</div></div>' +
      (readonly
        ? ''
        : '<div class="screen-form-actions thr-side-actions">' +
      '<button type="button" class="hy-btn hy-btn--ghost" data-thr-settings-back>返回</button>' +
      '<button type="button" class="hy-btn hy-btn--primary" data-thr-setting-submit>提交</button>' +
          '</div>') +
      '</aside>'
    )
  }

  function renderMacroSection() {
    var d = state.draftTargets || {}
    return (
      '<div class="screen-section">' +
      '<div class="thr-energy__title">热能及三大营养素</div>' +
      '<div class="hy-field-grid">' +
      nutrientFieldHtml('所需热量', 'energyPerKg', 'kcal/(kg·d)', d.energyPerKg) +
      nutrientFieldHtml('所需热量', 'energy', 'kcal/d', d.energy) +
      nutrientFieldHtml('所需热量', 'energyKj', 'kJ/d', d.energyKj) +
      nutrientFieldHtml('所需蛋白质', 'proteinPerKg', 'g/(kg·d)', d.proteinPerKg) +
      nutrientFieldHtml('蛋白质热量比', 'proteinRatio', '%', d.proteinRatio) +
      nutrientFieldHtml('所需蛋白质', 'protein', 'g/d', d.protein) +
      nutrientFieldHtml('所需脂肪', 'fatPerKg', 'g/(kg·d)', d.fatPerKg) +
      nutrientFieldHtml('脂肪热量比', 'fatRatio', '%', d.fatRatio) +
      nutrientFieldHtml('所需脂肪', 'fat', 'g/d', d.fat) +
      nutrientFieldHtml('所需碳水化合物', 'carbPerKg', 'g/(kg·d)', d.carbPerKg) +
      nutrientFieldHtml('碳水化合物热量比', 'carbRatio', '%', d.carbRatio) +
      nutrientFieldHtml('所需碳水化合物', 'carb', 'g/d', d.carb) +
      '</div></div>'
    )
  }

  function renderMicroGroup(groupName) {
    var fields = MICRO_FIELDS.filter(function (f) {
      return f.group === groupName
    })
    var d = state.draftTargets || {}
    return (
      '<div class="screen-section">' +
      '<div class="thr-energy__title">' +
      groupName +
      '</div>' +
      '<div class="hy-field-grid">' +
      fields
        .map(function (f) {
          return nutrientFieldHtml(f.label, f.key, f.unit, d[f.key])
        })
        .join('') +
      '</div></div>'
    )
  }

  function syncDraftTargetsFromDom() {
    if (!state.draftTargets) state.draftTargets = {}
    var nodes = document.querySelectorAll('[data-thr-nutrient]')
    Array.prototype.forEach.call(nodes, function (el) {
      var key = el.getAttribute('data-thr-nutrient')
      if (!key) return
      var raw = el.value
      if (raw === '') {
        state.draftTargets[key] = ''
        return
      }
      var n = Number(raw)
      state.draftTargets[key] = isNaN(n) ? raw : n
    })
  }

  function applyMacroEdit(changedKey, patient) {
    syncDraftTargetsFromDom()
    var w =
      (state.draftTargets && state.draftTargets.weightUsed) ||
      (state.weightMode === 'ideal'
        ? global.TherapyMock.idealBodyWeight(patient.height || 160, patient.age || 40)
        : patient.weight) ||
      50
    state.draftTargets = global.TherapyMock.syncMacroDraft(state.draftTargets, changedKey, w)
  }

  function paintMacroInputsFromDraft() {
    if (!state.draftTargets) return
    MACRO_SYNC_KEYS.forEach(function (key) {
      var el = document.querySelector('[data-thr-nutrient="' + key + '"]')
      if (!el) return
      var v = state.draftTargets[key]
      el.value = v == null || v === '' ? '' : v
    })
  }

  function renderSettingsViewHint(patient) {
    var found =
      state.settingsViewId &&
      global.TherapyMock.getSettings(patient.id).find(function (x) {
        return x.id === state.settingsViewId
      })
    if (!found) return ''
    return (
      '<div class="screen-hint">' +
      (found.creator || '-') +
      ' · 开始 ' +
      (found.startAt || '-') +
      ' · 结束 ' +
      (found.endAt || '-') +
      ' · ' +
      (found.status || '-') +
      '</div>'
    )
  }

  function renderSettingsForm(patient) {
    ensureBeeFormDefaults(patient)
    var r = ensureSettingsResult(patient)
    var readonly = state.settingsReadonly
    var tabList = readonly
      ? [state.formulaTab]
      : ['BEE', 'DRIs', '拇指法则', '烧伤公式']
    var tabs = tabList
      .map(function (t) {
        return (
          '<button type="button" class="thr-formula-tab' +
          (state.formulaTab === t ? ' is-active' : '') +
          '"' +
          (readonly ? ' disabled' : ' data-thr-formula="' + t + '"') +
          '>' +
          t +
          '</button>'
        )
      })
      .join('')

    var toolbar =
      readonly
        ? '<div class="screen-toolbar">' +
          '<div class="screen-toolbar__main">' +
          '<div class="screen-title">设定详情</div>' +
          renderSettingsViewHint(patient) +
          '</div>' +
          '<div class="ops">' +
          '<button type="button" class="hy-btn hy-btn--ghost hy-btn--sm" data-thr-settings-back>返回</button>' +
          '</div></div>'
        : '<div class="screen-toolbar">' +
          '<div class="screen-toolbar__main"><div class="screen-title">新增营养设定</div></div>' +
          '</div>'

    return (
      '<div class="screen-form-page thr-energy-page' +
      (readonly ? ' thr-energy-page--readonly' : '') +
      '">' +
      toolbar +
      '<div class="screen-form-layout">' +
      '<div class="thr-order__chrome">' +
      '<div class="thr-formula-tabs">' +
      tabs +
      '</div></div>' +
      '<div class="screen-form-main">' +
      '<div class="thr-energy-scroll-body">' +
      (readonly
        ? ''
        : '<p class="thr-energy-note">说明：常量元素、微量元素、维生素、氨基酸、脂肪酸、膳食纤维默认为DRIs数据，如有必要请自行修改</p>') +
      renderFormulaParams(patient, r) +
      (readonly
        ? ''
        : '<div class="thr-calc-bar">' +
          '<button type="button" class="thr-calc-btn' +
          (state.weightMode === 'actual' ? ' is-active' : '') +
          '" data-thr-calc="actual">按实际体重</button>' +
          '<button type="button" class="thr-calc-btn' +
          (state.weightMode === 'ideal' ? ' is-active' : '') +
          '" data-thr-calc="ideal">按理想体重</button>' +
          '</div>') +
      '<div class="thr-energy-results">' +
      renderMacroSection() +
      renderMicroGroup('常量元素') +
      renderMicroGroup('微量元素') +
      renderMicroGroup('维生素') +
      renderMicroGroup('膳食纤维') +
      '</div></div></div>' +
      renderSettingsSidePanel() +
      '</div></div>'
    )
  }

  /* ========== 开医嘱 ========== */
  function renderDietOrderForm(patient) {
    var opts = global.TherapyMock.getDietFilterOptions()
    var filters = state.dietFilters || {}
    var catalog = global.TherapyMock.searchDietDishes(
      Object.assign({}, filters, { kind: state.dietCatalogTab }),
    )
    var intake = dietActiveDayIntake()
    var targets = dietTargets(patient.id)
    var riskTips = dietPlanRiskTips(patient)
    var mealOpts = selectOptsJson(MEALS.filter(function (m) {
      return m !== '随医嘱'
    }), false)

    var filterSelect = function (id, key, values) {
      var label =
        (
          global.TherapyMock.DIET_FILTER_FIELDS.find(function (f) {
            return f.key === key
          }) || { label: key }
        ).label || key
      return (
        '<div class="thr-diet-filter__item" data-hy-select data-clearable="true" data-filterable="false" id="' +
        id +
        '" data-placeholder="请选择' +
        label +
        '" data-value="' +
        String(filters[key] || '').replace(/"/g, '&quot;') +
        '" data-options=\'' +
        selectOptsJson(values, true) +
        '\'></div>'
      )
    }

    var catalogList =
      catalog.length === 0
        ? '<div class="thr-diet-catalog__empty">无匹配商品</div>'
        : catalog
            .map(function (d) {
              return (
                '<div class="thr-diet-catalog__item">' +
                '<span class="thr-diet-catalog__name">' +
                d.name +
                '</span>' +
                '<button type="button" class="hy-btn hy-btn--primary hy-btn--icon hy-btn--sm" data-thr-diet-add="' +
                d.id +
                '" aria-label="添加' +
                d.name +
                '">' +
                (global.hyIcon ? global.hyIcon('plus', 14) : '+') +
                '</button>' +
                '</div>'
              )
            })
            .join('')

    var dayTabs = state.dietDays
      .map(function (day, i) {
        return (
          '<button type="button"' +
          (i === state.dietActiveDay ? ' class="is-active"' : '') +
          ' data-thr-diet-day="' +
          i +
          '">' +
          day.dateLabel +
          '</button>'
        )
      })
      .join('')

    var rowsHtml =
      state.draftLines.length === 0
        ? '<tr><td colspan="12" class="screen-empty">从左侧选择菜品/食品加入当日方案</td></tr>'
        : state.draftLines
            .map(function (line, idx) {
              var dish = global.TherapyMock.getDietDishById(line.dishId)
              if (!dish) return ''
              var n = dietLineNutrients(line)
              var ing = (dish.ingredients || [])
                .map(function (x) {
                  return x.name + (x.amountG ? x.amountG + 'g' : '')
                })
                .join('、')
              var risk = global.TherapyMock.dietDishRiskTips(dish, patient)
              return (
                '<tr data-diet-line="' +
                idx +
                '">' +
                '<td class="thr-diet-td-meal"><div class="thr-diet-cell-select" data-hy-select data-clearable="false" data-filterable="false" data-thr-diet-field="meal" data-idx="' +
                idx +
                '" data-value="' +
                (line.meal || '早餐') +
                '" data-options=\'' +
                mealOpts +
                '\'></div></td>' +
                '<td><span class="hy-tag">' +
                dish.kind +
                '</span></td>' +
                '<td class="thr-diet-td-name"><div class="thr-diet-namecell">' +
                '<span class="thr-diet-namecell__text">' +
                dish.name +
                '</span>' +
                (risk.length
                  ? '<em class="thr-diet-risk-dot" data-tip="' +
                    risk.join('；').replace(/"/g, '&quot;') +
                    '">!</em>'
                  : '') +
                '</div></td>' +
                '<td class="thr-diet-td-qty"><label class="hy-input thr-diet-qty"><input type="number" min="0.5" step="0.5" data-thr-diet-field="qty" data-idx="' +
                idx +
                '" value="' +
                (line.qty || 1) +
                '" /></label></td>' +
                '<td class="tx-muted">' +
                (line.unit || dish.unit || '份') +
                '</td>' +
                '<td class="thr-diet-ing" data-tip="' +
                String(ing).replace(/"/g, '&quot;') +
                '">' +
                ing +
                '</td>' +
                '<td class="thr-diet-num">' +
                (dish.price * (Number(line.qty) || 1)).toFixed(2) +
                '</td>' +
                '<td class="thr-diet-num">' +
                fmtNum(n.energy) +
                '</td>' +
                '<td class="thr-diet-num">' +
                fmtNum(n.protein) +
                '</td>' +
                '<td class="thr-diet-num">' +
                fmtNum(n.fat) +
                '</td>' +
                '<td class="thr-diet-num">' +
                fmtNum(n.carb) +
                '</td>' +
                '<td><div class="action-cell">' +
                linkBtn('data-thr-diet-add', dish.id, '添加') +
                linkBtn('data-thr-diet-remove', idx, '删除') +
                '</div></td></tr>'
              )
            })
            .join('')

    var totalAmount = state.draftLines.reduce(function (s, l) {
      var d = global.TherapyMock.getDietDishById(l.dishId)
      return s + (d ? d.price * (Number(l.qty) || 1) : 0)
    }, 0)

    var tableBlock =
      '<div class="thr-diet-workspace">' +
      '<aside class="thr-diet-catalog">' +
      '<div class="hy-tabs thr-diet-catalog__tabs">' +
      '<button type="button" data-thr-diet-tab="膳食"' +
      (state.dietCatalogTab === '膳食' ? ' class="is-active"' : '') +
      '>膳食</button>' +
      '<button type="button" data-thr-diet-tab="食品"' +
      (state.dietCatalogTab === '食品' ? ' class="is-active"' : '') +
      '>食品</button></div>' +
      '<div class="thr-diet-catalog__list">' +
      catalogList +
      '</div></aside>' +
      '<div class="thr-diet-main">' +
      '<div class="thr-diet-daybar">' +
      '<div class="hy-tabs thr-diet-daytabs">' +
      dayTabs +
      '</div></div>' +
      (state.draftLines.length === 0
        ? '<div class="thr-order-empty"><p>暂无医嘱明细</p></div>'
        : '<div class="hy-table-wrap thr-diet-table-wrap">' +
          '<table class="hy-table hy-table--sticky-ends"><thead><tr>' +
          '<th class="thr-diet-col-meal">餐次</th>' +
          '<th class="thr-diet-col-kind">分类</th>' +
          '<th class="thr-diet-col-name">品名</th>' +
          '<th class="thr-diet-col-qty">数量</th>' +
          '<th class="thr-diet-col-unit">规格</th>' +
          '<th class="thr-diet-col-ing">食材说明</th>' +
          '<th class="thr-diet-col-num">金额</th>' +
          '<th class="thr-diet-col-num">热量(kcal)</th>' +
          '<th class="thr-diet-col-num">蛋白质(g)</th>' +
          '<th class="thr-diet-col-num">脂肪(g)</th>' +
          '<th class="thr-diet-col-num">碳水化合物(g)</th>' +
          '<th class="thr-diet-col-ops">操作</th>' +
          '</tr></thead><tbody>' +
          rowsHtml +
          '</tbody></table></div>') +
      '</div></div>'

    var nutrientBlock = renderNutriCompareBlock(intake, targets)

    var summaryPanel = renderOrderSummaryPanel({
      amount: totalAmount,
      itemLabel: '菜品总数',
      itemCount: state.draftLines.length,
      showDeliverUrgent: false,
      extraRows:
        '<div class="thr-summary-row"><em>方案天数</em><span>' +
        (state.dietDays.length || 0) +
        ' 天</span></div>',
      riskTips: riskTips,
    })

    return (
      '<div class="screen-form-page thr-order-page thr-diet-page">' +
      '<div class="screen-toolbar">' +
      '<div class="screen-toolbar__main"><div class="screen-title">' +
      (state.editingOrderId
        ? '编辑医嘱'
        : state.orderType === '长嘱'
          ? '开长期医嘱'
          : '开临时医嘱') +
      ' · 膳食</div></div></div>' +
      '<div class="screen-form-layout">' +
      '<div class="thr-order__chrome">' +
      '<div class="thr-order__tools">' +
      '<label class="hy-input thr-search"><input id="thr-diet-kw-top" placeholder="商品名称" value="' +
      String(filters.keyword || '').replace(/"/g, '&quot;') +
      '" /></label>' +
      '<button type="button" class="hy-btn hy-btn--primary" data-thr-diet-search>搜索</button>' +
      '<button type="button" class="hy-btn hy-btn--link hy-btn--sm" data-thr-diet-more-filter>' +
      (state.dietFilterMore ? '收起筛选' : '高级搜索') +
      '</button>' +
      '<div class="thr-order__tools-right">' +
      '<button type="button" class="hy-btn hy-btn--secondary" data-thr-diet-adjust-date>调整日期</button>' +
      '<button type="button" class="hy-btn hy-btn--secondary" data-thr-save-tpl>存为模板</button>' +
      '<button type="button" class="hy-btn hy-btn--secondary" data-thr-history>历史医嘱</button>' +
      '<button type="button" class="hy-btn hy-btn--primary" data-thr-open-tpl>引入模板</button>' +
      '</div></div>' +
      (state.dietFilterMore
        ? '<div class="thr-diet-filters thr-diet-filters--top">' +
          filterSelect('thr-diet-f-category', 'category', opts.category) +
          filterSelect('thr-diet-f-meal', 'meal', opts.meal) +
          filterSelect('thr-diet-f-dishType', 'dishType', opts.dishType) +
          filterSelect('thr-diet-f-nutritionTrait', 'nutritionTrait', opts.nutritionTrait) +
          filterSelect('thr-diet-f-dietCrowd', 'dietCrowd', opts.dietCrowd) +
          filterSelect('thr-diet-f-taste', 'taste', opts.taste) +
          filterSelect('thr-diet-f-cuisine', 'cuisine', opts.cuisine) +
          filterSelect('thr-diet-f-dietType', 'dietType', opts.dietType) +
          filterSelect('thr-diet-f-cookMethod', 'cookMethod', opts.cookMethod) +
          '</div>'
        : '') +
      '</div>' +
      '<div class="screen-form-main thr-order__main">' +
      '<div class="thr-order__scroll">' +
      tableBlock +
      '</div>' +
      nutrientBlock +
      '</div>' +
      summaryPanel +
      '</div>' +
      '<div class="thr-recommend-float' +
      (state.recommendOpen ? ' is-open' : '') +
      '">' +
      '<button type="button" class="thr-recommend-float__tab" data-thr-toggle-recommend>智能推荐</button>' +
      '<div class="thr-recommend-float__panel">' +
      '<div class="thr-recommend-float__head"><strong>智能推荐</strong>' +
      '<button type="button" class="hy-modal__close" data-thr-toggle-recommend>×</button></div>' +
      '<div class="thr-diet-rec-list">' +
      catalog
        .slice(0, 5)
        .map(function (d) {
          return (
            '<div class="thr-rec-card"><strong>' +
            d.name +
            '</strong><p>' +
            (d.nutritionTraits || []).join('、') +
            ' · 适' +
            (d.dietCrowd || []).slice(0, 2).join('/') +
            '</p>' +
            '<div class="thr-rec-card__ops">' +
            '<button type="button" class="hy-btn hy-btn--primary hy-btn--sm" data-thr-diet-add="' +
            d.id +
            '">+ 添加</button></div></div>'
          )
        })
        .join('') +
      '</div></div></div></div>'
    )
  }

  function renderOrderForm(patient) {
    if (state.orderCategory === '膳食') return renderDietOrderForm(patient)
    if (state.orderCategory === '肠外') return renderPnOrderForm(patient)
    if (isEnteralOrderCat(state.orderCategory)) return renderEnteralOrderForm(patient)
    return renderEnteralOrderForm(patient)
  }

  /** 肠内开嘱（原预包装+配制合并）：统一表单；可用天数/能量密度自动算；剂型粉/液；商品含预包装与配制 SKU */
  function renderEnteralOrderForm(patient) {
    var intake = draftIntake()
    var targets = activeEnteralTargets(patient.id)

    var linesHtml =
      state.draftLines.length === 0
        ? '<div class="thr-order-empty"><p>暂无医嘱明细</p></div>'
        : state.draftLines
            .map(function (line, idx) {
              var p = global.TherapyMock.getProductById(line.productId)
              if (!p) return ''
              var meta = global.TherapyMock.calcCompoundMeta(p, line)
              line.days = meta.availableDays
              var mealChecks = MEALS.map(function (m) {
                var on = (line.meals || []).indexOf(m) >= 0
                return (
                  '<label class="hy-checkbox"><input type="checkbox" data-thr-meal="' +
                  idx +
                  '" value="' +
                  m +
                  '"' +
                  (on ? ' checked' : '') +
                  ' /><span class="hy-checkbox__box"></span><span>' +
                  m +
                  '</span></label>'
                )
              }).join('')
              return (
                '<div class="thr-line" data-line="' +
                idx +
                '">' +
                '<div class="thr-line__head"><strong>' +
                p.name +
                '</strong><span>单价 ' +
                p.price.toFixed(2) +
                ' 元 · 合计 <b>' +
                (p.price * (line.qty || 1)).toFixed(2) +
                '</b> 元</span>' +
                linkBtn('data-thr-remove-line', idx, '移除') +
                '</div>' +
                '<div class="hy-field-grid hy-field-grid--7">' +
                fieldInputSuffix(
                  '数量',
                  'data-thr-line-field="qty" data-idx="' +
                    idx +
                    '" type="number" value="' +
                    (line.qty || 1) +
                    '"',
                  p.unit,
                ) +
                fieldSelect('用法', {
                  value: line.usage || p.usage || '口服',
                  options: [
                    { label: '口服', value: '口服' },
                    { label: '鼻饲', value: '鼻饲' },
                  ],
                  extraAttrs:
                    ' data-thr-line-field="usage" data-idx="' + idx + '"',
                }) +
                fieldInputSuffix(
                  '每次剂量',
                  'data-thr-line-field="dose" data-idx="' +
                    idx +
                    '" value="' +
                    (line.dose || p.dose) +
                    '"',
                  p.doseUnit,
                ) +
                fieldSelect('频次', {
                  value: line.freq || p.freq || '一日两次',
                  options: [
                    { label: '一日一次', value: '一日一次' },
                    { label: '一日两次', value: '一日两次' },
                    { label: '一日三次', value: '一日三次' },
                  ],
                  extraAttrs:
                    ' data-thr-line-field="freq" data-idx="' + idx + '"',
                }) +
                fieldInputSuffix(
                  '可用天数',
                  'value="' + meta.availableDays + '" readonly',
                  '天',
                ) +
                fieldInputSuffix(
                  '单次液量',
                  'data-thr-line-field="liquid" data-idx="' +
                    idx +
                    '" value="' +
                    (line.liquid || p.liquid) +
                    '"',
                  'ml',
                ) +
                fieldInputSuffix(
                  '能量密度',
                  'value="' + meta.density + '" readonly',
                  'kcal/ml',
                ) +
                '</div>' +
                '<div class="thr-line__extra">' +
                '<div class="thr-inline-field thr-meals-field">' +
                '<span class="hy-field__label">执行餐次</span>' +
                '<div class="thr-meals">' +
                mealChecks +
                '</div></div>' +
                '<label class="thr-inline-field thr-label-block">' +
                '<span class="hy-field__label">标签说明</span>' +
                '<span class="hy-input hy-input--block">' +
                '<input data-thr-line-field="label" data-idx="' +
                idx +
                '" value="' +
                String(line.label || '').replace(/"/g, '&quot;') +
                '" placeholder="告知配制/配送注意事项" /></span></label>' +
                '</div></div>'
              )
            })
            .join('')

    var totalAmount = state.draftLines.reduce(function (sum, line) {
      var p = global.TherapyMock.getProductById(line.productId)
      return sum + (p ? p.price * (Number(line.qty) || 1) : 0)
    }, 0)

    var nutrientBlock = renderNutriCompareBlock(intake, targets)

    var summaryPanel = renderOrderSummaryPanel({
      amount: totalAmount,
      itemLabel: '药品总数',
      itemCount: state.draftLines.length,
      showDeliverUrgent: true,
      showPrepForm: true,
    })

    var recommend =
      '<div class="thr-recommend-float' +
      (state.recommendOpen ? ' is-open' : '') +
      '">' +
      '<button type="button" class="thr-recommend-float__tab" data-thr-toggle-recommend>智能推荐</button>' +
      '<div class="thr-recommend-float__panel">' +
      '<div class="thr-recommend-float__head">' +
      '<strong>智能推荐</strong>' +
      '<button type="button" class="hy-modal__close" data-thr-toggle-recommend>×</button></div>' +
      '<label class="hy-input thr-recommend__search"><input id="thr-rec-kw" placeholder="搜索推荐商品" /></label>' +
      '<div id="thr-rec-list">' +
      renderRecommendCards('', '肠内') +
      '</div></div></div>'

    return (
      '<div class="screen-form-page thr-order-page">' +
      '<div class="screen-toolbar">' +
      '<div class="screen-toolbar__main">' +
      '<div class="screen-title">' +
      (state.editingOrderId
        ? '编辑医嘱'
        : state.orderType === '长嘱'
          ? '开长期医嘱'
          : '开临时医嘱') +
      ' · 肠内</div></div></div>' +
      '<div class="screen-form-layout">' +
      '<div class="thr-order__chrome">' +
      '<div class="thr-order__tools">' +
      '<label class="hy-input thr-search"><input id="thr-prod-kw" placeholder="商品名称" /></label>' +
      '<button type="button" class="hy-btn hy-btn--primary" data-thr-search-prod>搜索</button>' +
      '<button type="button" class="hy-btn hy-btn--link hy-btn--sm" data-thr-toast="高级搜索（原型演示）">高级搜索</button>' +
      '<div class="thr-order__tools-right">' +
      '<button type="button" class="hy-btn hy-btn--secondary" data-thr-save-tpl>存为模板</button>' +
      '<button type="button" class="hy-btn hy-btn--secondary" data-thr-history>历史医嘱</button>' +
      '<button type="button" class="hy-btn hy-btn--primary" data-thr-open-tpl>引入模板</button>' +
      '</div></div></div>' +
      '<div class="screen-form-main thr-order__main">' +
      '<div class="thr-order__scroll">' +
      linesHtml +
      '</div>' +
      nutrientBlock +
      '</div>' +
      summaryPanel +
      '</div>' +
      recommend +
      '</div>'
    )
  }

  /** 肠外开嘱 · 布局对齐肠内开嘱；三大供能比见营养素分析弹框 */
  function renderPnOrderForm(patient) {
    var intake = draftIntake()
    var targets = typeTargets(patient.id, 'parenteral')
    var ratios = global.TherapyMock.calcEnergyRatios(intake)

    var linesHtml =
      state.draftLines.length === 0
        ? '<div class="thr-order-empty"><p>暂无医嘱明细</p></div>'
        : state.draftLines
            .map(function (line, idx) {
              var p = global.TherapyMock.getProductById(line.productId)
              if (!p) return ''
              var mealChecks = MEALS.map(function (m) {
                var on = (line.meals || []).indexOf(m) >= 0
                return (
                  '<label class="hy-checkbox"><input type="checkbox" data-thr-meal="' +
                  idx +
                  '" value="' +
                  m +
                  '"' +
                  (on ? ' checked' : '') +
                  ' /><span class="hy-checkbox__box"></span><span>' +
                  m +
                  '</span></label>'
                )
              }).join('')
              return (
                '<div class="thr-line" data-line="' +
                idx +
                '">' +
                '<div class="thr-line__head"><strong>' +
                p.name +
                '</strong><span>单价 ' +
                p.price.toFixed(2) +
                ' 元 · 合计 <b>' +
                (p.price * (line.qty || 1)).toFixed(2) +
                '</b> 元</span>' +
                linkBtn('data-thr-remove-line', idx, '移除') +
                '</div>' +
                '<div class="hy-field-grid hy-field-grid--7">' +
                fieldInputSuffix(
                  '数量',
                  'data-thr-line-field="qty" data-idx="' +
                    idx +
                    '" type="number" value="' +
                    (line.qty || 1) +
                    '"',
                  p.unit,
                ) +
                fieldSelect('用法', {
                  value: line.usage || p.usage || '静脉滴注',
                  options: [
                    { label: '静脉滴注', value: '静脉滴注' },
                    { label: '中心静脉', value: '中心静脉' },
                    { label: '外周静脉', value: '外周静脉' },
                  ],
                  extraAttrs:
                    ' data-thr-line-field="usage" data-idx="' + idx + '"',
                }) +
                fieldInputSuffix(
                  '每次剂量',
                  'data-thr-line-field="dose" data-idx="' +
                    idx +
                    '" value="' +
                    (line.dose || p.dose) +
                    '"',
                  p.doseUnit,
                ) +
                fieldSelect('频次', {
                  value: line.freq || p.freq || '一日一次',
                  options: [
                    { label: '一日一次', value: '一日一次' },
                    { label: '一日两次', value: '一日两次' },
                    { label: '一日三次', value: '一日三次' },
                    { label: '持续输注', value: '持续输注' },
                  ],
                  extraAttrs:
                    ' data-thr-line-field="freq" data-idx="' + idx + '"',
                }) +
                fieldInput(
                  '疗程(天)',
                  'data-thr-line-field="days" data-idx="' +
                    idx +
                    '" type="number" value="' +
                    (line.days || 3) +
                    '"',
                ) +
                fieldInputSuffix(
                  '单次液量',
                  'data-thr-line-field="liquid" data-idx="' +
                    idx +
                    '" value="' +
                    (line.liquid || p.liquid) +
                    '"',
                  'ml',
                ) +
                fieldInputSuffix(
                  '能量密度',
                  'value="' + (p.density || '-') + '" readonly',
                  'kcal/ml',
                ) +
                '</div>' +
                '<div class="thr-line__extra">' +
                '<div class="thr-inline-field thr-meals-field">' +
                '<span class="hy-field__label">执行餐次</span>' +
                '<div class="thr-meals">' +
                mealChecks +
                '</div></div>' +
                '<label class="thr-inline-field thr-label-block">' +
                '<span class="hy-field__label">标签说明</span>' +
                '<span class="hy-input hy-input--block">' +
                '<input data-thr-line-field="label" data-idx="' +
                idx +
                '" value="' +
                String(line.label || '').replace(/"/g, '&quot;') +
                '" placeholder="标签说明" /></span></label>' +
                '</div></div>'
              )
            })
            .join('')

    var totalAmount = state.draftLines.reduce(function (sum, line) {
      var p = global.TherapyMock.getProductById(line.productId)
      return sum + (p ? p.price * (Number(line.qty) || 1) : 0)
    }, 0)

    var nutrientBlock = renderNutriCompareBlock(intake, targets)

    var summaryPanel = renderOrderSummaryPanel({
      amount: totalAmount,
      itemLabel: '药品总数',
      itemCount: state.draftLines.length,
      showDeliverUrgent: true,
      extraRows:
        '<div class="thr-summary-row"><em>NPC:N</em><span>' +
        (ratios.npcN || '-') +
        '</span></div>',
    })

    var recommend =
      '<div class="thr-recommend-float' +
      (state.recommendOpen ? ' is-open' : '') +
      '">' +
      '<button type="button" class="thr-recommend-float__tab" data-thr-toggle-recommend>智能推荐</button>' +
      '<div class="thr-recommend-float__panel">' +
      '<div class="thr-recommend-float__head">' +
      '<strong>智能推荐</strong>' +
      '<button type="button" class="hy-modal__close" data-thr-toggle-recommend>×</button></div>' +
      '<label class="hy-input thr-recommend__search"><input id="thr-rec-kw" placeholder="搜索推荐商品" /></label>' +
      '<div id="thr-rec-list">' +
      renderRecommendCards('', '肠外') +
      '</div></div></div>'

    return (
      '<div class="screen-form-page thr-order-page">' +
      '<div class="screen-toolbar">' +
      '<div class="screen-toolbar__main">' +
      '<div class="screen-title">' +
      (state.editingOrderId
        ? '编辑医嘱'
        : state.orderType === '长嘱'
          ? '开长期医嘱'
          : '开临时医嘱') +
      ' · 肠外</div></div></div>' +
      '<div class="screen-form-layout">' +
      '<div class="thr-order__chrome">' +
      '<div class="thr-order__tools">' +
      '<label class="hy-input thr-search"><input id="thr-prod-kw" placeholder="商品名称" /></label>' +
      '<button type="button" class="hy-btn hy-btn--primary" data-thr-search-prod>搜索</button>' +
      '<button type="button" class="hy-btn hy-btn--link hy-btn--sm" data-thr-toast="高级搜索（原型演示）">高级搜索</button>' +
      '<div class="thr-order__tools-right">' +
      '<button type="button" class="hy-btn hy-btn--secondary" data-thr-save-tpl>存为模板</button>' +
      '<button type="button" class="hy-btn hy-btn--secondary" data-thr-history>历史医嘱</button>' +
      '<button type="button" class="hy-btn hy-btn--primary" data-thr-open-tpl>引入模板</button>' +
      '</div></div></div>' +
      '<div class="screen-form-main thr-order__main">' +
      '<div class="thr-order__scroll">' +
      linesHtml +
      '</div>' +
      nutrientBlock +
      '</div>' +
      summaryPanel +
      '</div>' +
      recommend +
      '</div>'
    )
  }

  /** 开嘱页共用 · 营养素对照卡片（分析表明细前 N 项；其余点「营养素分析」看弹框） */
  var NUTRI_COMPARE_PREVIEW = 8

  function nutriCard(name, val, target, unit) {
    var v = Number(val) || 0
    var t = Number(target) || 0
    var cls = v < t * 0.9 ? 'is-low' : v > t * 1.1 ? 'is-high' : 'is-ok'
    var arrow = v < t ? ' ↓' : v > t ? ' ↑' : ''
    return (
      '<div class="thr-nutri-card ' +
      cls +
      '">' +
      '<div class="thr-nutri-card__name">' +
      name +
      '</div>' +
      '<div class="thr-nutri-card__vals">' +
      '<b>' +
      v +
      arrow +
      '</b>' +
      '<em>/ ' +
      t +
      '</em>' +
      '<i>' +
      unit +
      '</i></div></div>'
    )
  }

  function renderNutriCompareBlock(intake, targets) {
    var cards = ANALYSIS_ROWS.slice(0, NUTRI_COMPARE_PREVIEW)
      .map(function (row) {
        return nutriCard(row.name, intake[row.key], targets[row.key], row.unit)
      })
      .join('')
    return (
      '<div class="thr-nutri-block">' +
      '<div class="thr-nutri-block__head">' +
      '<div class="thr-energy__title">营养素对照</div>' +
      '<button type="button" class="hy-btn hy-btn--primary hy-btn--sm" data-thr-open-analysis>营养素分析</button>' +
      '</div>' +
      '<div class="thr-nutri-cards">' +
      cards +
      '</div></div>'
    )
  }

  function renderOrderSummaryPanel(opts) {
    opts = opts || {}
    var amount = Number(opts.amount) || 0
    var itemLabel = opts.itemLabel || '药品总数'
    var itemCount = opts.itemCount != null ? opts.itemCount : 0
    var extraRows = opts.extraRows || ''
    var showDeliverUrgent = !!opts.showDeliverUrgent
    var showPrepForm = !!opts.showPrepForm
    var riskTips = opts.riskTips || []
    var mealOpts = MEALS.map(function (m) {
      return { label: m, value: m }
    })
    var prepFormRow = showPrepForm
      ? '<div class="thr-summary-row"><em>剂型</em>' +
        '<div id="thr-prep-form" data-hy-select data-clearable="false" data-filterable="false" data-placeholder="剂型" data-value="' +
        (state.prepForm || '液') +
        '" data-options=\'[{"label":"粉","value":"粉"},{"label":"液","value":"液"}]\'></div></div>'
      : ''
    var deliverUrgentRows = showDeliverUrgent
      ? '<div class="thr-summary-row"><em>配送时间</em>' +
        '<div id="thr-deliver-meal" data-hy-select data-clearable="false" data-filterable="false" data-placeholder="配送时间" data-value="' +
        state.deliverMeal +
        '" data-options=\'' +
        JSON.stringify(mealOpts).replace(/'/g, '&#39;') +
        "'></div></div>" +
        '<div class="thr-summary-row"><em>加急</em>' +
        '<label class="hy-switch"><input type="checkbox" id="thr-urgent"' +
        (state.urgent ? ' checked' : '') +
        ' data-thr-urgent /><span class="hy-switch__track"></span></label></div>'
      : ''
    var riskHtml = riskTips.length
      ? '<div class="thr-summary-risk"><strong>风险提示</strong><ul class="thr-summary-risk__list">' +
        riskTips
          .map(function (t) {
            return '<li>' + t + '</li>'
          })
          .join('') +
        '</ul></div>'
      : ''
    return (
      '<aside class="screen-score-panel thr-side-panel">' +
      '<div class="screen-score-panel__label">医嘱汇总</div>' +
      '<div class="screen-score-panel__body">' +
      '<div class="thr-summary-amount"><b>' +
      amount.toFixed(2) +
      '</b> <span>元</span></div>' +
      '<div class="thr-summary-rows">' +
      '<div class="thr-summary-row"><em>' +
      itemLabel +
      '</em><span>' +
      itemCount +
      ' 种</span></div>' +
      prepFormRow +
      extraRows +
      '<div class="thr-summary-row"><em>开嘱人</em><span>李营养（demo）</span></div>' +
      '<div class="thr-summary-row"><em>开嘱科室</em>' +
      '<div id="thr-order-dept" data-hy-select data-clearable="false" data-filterable="false" data-placeholder="开嘱科室" data-value="' +
      state.orderDept +
      '" data-options=\'[{"label":"营养科","value":"营养科"},{"label":"内科","value":"内科"},{"label":"外科","value":"外科"},{"label":"ICU","value":"ICU"}]\'></div></div>' +
      deliverUrgentRows +
      '</div>' +
      riskHtml +
      '</div>' +
      '<div class="screen-form-actions">' +
      '<button type="button" class="hy-btn hy-btn--ghost" data-thr-go="list">返回</button>' +
      '<button type="button" class="hy-btn hy-btn--secondary" data-thr-draft>暂存</button>' +
      '<button type="button" class="hy-btn hy-btn--primary" data-thr-submit="1">签名并提交</button>' +
      '</div></aside>'
    )
  }

  function renderRecommendCards(kw, category) {
    kw = String(kw || '').toLowerCase()
    var cat =
      category ||
      (state.orderCategory === '肠外'
        ? '肠外'
        : isEnteralOrderCat(state.orderCategory)
          ? '肠内'
          : '')
    return global.TherapyMock.getRecommendations(cat || undefined)
      .filter(function (r) {
        return !kw || r.name.toLowerCase().indexOf(kw) >= 0
      })
      .map(function (r) {
        return (
          '<div class="thr-rec-card">' +
          '<strong>' +
          r.name +
          '</strong>' +
          '<p>' +
          r.reason +
          '</p>' +
          '<div class="thr-rec-card__ops">' +
          '<a href="javascript:;" data-thr-toast="说明书（原型演示）">说明书</a>' +
          '<button type="button" class="hy-btn hy-btn--primary hy-btn--sm" data-thr-add-prod="' +
          r.productId +
          '">+ 添加</button>' +
          '</div></div>'
        )
      })
      .join('')
  }

  /* ========== 弹层：模板 / 分析 / 成功 ========== */
  function escapeAttr(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/"/g, '&quot;')
      .replace(/</g, '&lt;')
  }

  function normalizeDietTplDays(tpl) {
    if (tpl.days && tpl.days.length) return tpl.days
    if (tpl.items && tpl.items.length) {
      return [{ day: 1, label: '第1天', items: tpl.items }]
    }
    return []
  }

  function renderDietTplDayTable(items) {
    var head =
      '<th style="width:52px">序号</th><th style="width:72px">餐次</th>' +
      '<th style="width:72px">分类</th><th>品名</th><th style="width:88px">数量规格</th>' +
      '<th>热量(kcal)</th><th>蛋白质(g)</th><th>脂肪(g)</th><th>碳水化合物(g)</th>'
    var total = { energy: 0, protein: 0, fat: 0, carb: 0 }
    var rows = ''
    ;(items || []).forEach(function (it, i) {
      var dish = global.TherapyMock.getDietDishById(it.dishId)
      var qty = Number(it.qty) || 1
      var unit = it.unit || (dish && dish.unit) || '份'
      var n = dish && dish.nutrients ? dish.nutrients : {}
      var e = round2((Number(n.energy) || 0) * qty)
      var p = round2((Number(n.protein) || 0) * qty)
      var f = round2((Number(n.fat) || 0) * qty)
      var c = round2((Number(n.carb) || 0) * qty)
      total.energy = round2(total.energy + e)
      total.protein = round2(total.protein + p)
      total.fat = round2(total.fat + f)
      total.carb = round2(total.carb + c)
      rows +=
        '<tr><td>' +
        (i + 1) +
        '</td><td>' +
        (it.meal || '-') +
        '</td><td>' +
        (dish ? dish.kind : '-') +
        '</td><td>' +
        (dish ? dish.name : it.dishId) +
        '</td><td>' +
        qty +
        unit +
        '</td><td class="thr-diet-num">' +
        fmtNum(e) +
        '</td><td class="thr-diet-num">' +
        fmtNum(p) +
        '</td><td class="thr-diet-num">' +
        fmtNum(f) +
        '</td><td class="thr-diet-num">' +
        fmtNum(c) +
        '</td></tr>'
    })
    if (!rows) {
      rows = '<tr><td colspan="9" class="screen-empty">当日暂无菜品</td></tr>'
    } else {
      rows +=
        '<tr class="thr-tpl-day-total"><td colspan="5">合计</td>' +
        '<td class="thr-diet-num">' +
        fmtNum(total.energy) +
        '</td><td class="thr-diet-num">' +
        fmtNum(total.protein) +
        '</td><td class="thr-diet-num">' +
        fmtNum(total.fat) +
        '</td><td class="thr-diet-num">' +
        fmtNum(total.carb) +
        '</td></tr>'
    }
    return (
      '<div class="hy-table-wrap thr-tpl-detail__table">' +
      '<table class="hy-table thr-tpl-diet-table"><thead><tr>' +
      head +
      '</tr></thead><tbody>' +
      rows +
      '</tbody></table></div>'
    )
  }

  function renderTplDetail(tpl, opts) {
    opts = opts || {}
    if (!tpl) {
      return '<div class="thr-tpl-empty">暂未选择模板</div>'
    }
    var isDiet = (tpl.orderCategory || '肠内') === '膳食'
    var body
    if (isDiet) {
      var days = normalizeDietTplDays(tpl)
      var activeDay = opts.activeDay != null ? opts.activeDay : 0
      if (activeDay < 0 || activeDay >= days.length) activeDay = 0
      var selectedDays = opts.selectedDays || {}
      if (!days.length) {
        body = '<div class="thr-tpl-empty">模板暂无膳食明细</div>'
      } else {
        var dayCn = ['一', '二', '三', '四', '五', '六', '七', '八', '九', '十']
        var allChecked = days.every(function (_d, i) {
          return selectedDays[i] !== false
        })
        var tabs = days
          .map(function (day, i) {
            var label =
              '第' + (dayCn[i] || String(day.day || i + 1)) + '天'
            var checked = selectedDays[i] !== false
    return (
              '<div class="thr-tpl-daytab' +
              (i === activeDay ? ' is-active' : '') +
              '">' +
              '<label class="hy-checkbox" title="勾选导入">' +
              '<input type="checkbox" data-thr-tpl-day-check="' +
              i +
              '"' +
              (checked ? ' checked' : '') +
              ' /><span class="hy-checkbox__box"></span></label>' +
              '<button type="button" class="thr-tpl-daytab__btn" data-thr-tpl-day-tab="' +
              i +
              '">' +
              label +
              '</button></div>'
            )
          })
          .join('')
        tabs +=
          '<label class="thr-tpl-daytab thr-tpl-daytab--all hy-checkbox">' +
          '<input type="checkbox" data-thr-tpl-day-check-all' +
          (allChecked ? ' checked' : '') +
          ' /><span class="hy-checkbox__box"></span><span>全选</span></label>'
        body =
          '<div class="thr-tpl-daytabs">' +
          tabs +
      '</div>' +
          '<div class="thr-tpl-day-panel" data-thr-tpl-day-panel>' +
          renderDietTplDayTable(days[activeDay].items) +
          '</div>'
      }
    } else {
      var head =
      '<th style="width:52px">序号</th><th>医嘱</th><th style="width:88px">开单数量</th>' +
      '<th>用法用量</th><th style="width:80px">疗程(天)</th>' +
        '<th style="width:110px">液量说明</th><th style="width:100px">标签说明</th>'
      var rows = (tpl.items || [])
        .map(function (it, i) {
          var p = global.TherapyMock.getProductById(it.productId)
          return (
            '<tr><td>' +
            (i + 1) +
            '</td><td>' +
            (p ? p.name : it.productId) +
            '</td><td>' +
            it.qty +
            (p ? p.unit : '') +
            '</td><td>' +
            (it.usageText || '-') +
            '</td><td>' +
            (it.days || '-') +
            '天</td><td>' +
            (it.liquidNote || '-') +
            '</td><td>' +
            (it.label || '-') +
            '</td></tr>'
          )
        })
        .join('')
      body =
        '<div class="hy-table-wrap thr-tpl-detail__table">' +
        '<table class="hy-table"><thead><tr>' +
        head +
        '</tr></thead><tbody>' +
        rows +
        '</tbody></table></div>'
    }
    return (
      '<div class="thr-tpl-detail">' +
      '<h4 class="thr-tpl-detail__title">' +
      tpl.name +
      '</h4>' +
      '<div class="thr-tpl-detail__desc">模板描述：' +
      (tpl.desc || '-') +
      '</div>' +
      body +
      '</div>'
    )
  }

  function openTplModal(rerender) {
    if (!global.TplModalUI) return
    var activeDay = 0
    var selectedDays = {}
    var orderCat =
      state.orderCategory === '膳食'
        ? '膳食'
        : state.orderCategory === '肠外'
          ? '肠外'
          : '肠内'

    function resetDaySelection(tpl) {
      activeDay = 0
      selectedDays = {}
      if (!tpl) return
      normalizeDietTplDays(tpl).forEach(function (_d, i) {
        selectedDays[i] = true
      })
    }

    function selectedDayIndexes() {
      return Object.keys(selectedDays)
        .map(function (k) {
          return Number(k)
        })
        .filter(function (i) {
          return selectedDays[i]
        })
        .sort(function (a, b) {
          return a - b
        })
    }

    global.TplModalUI.openImport({
      modalId: 'thr-tpl-modal',
      title: '引入医嘱模板',
      getList: function (scope) {
        return global.TherapyMock.getTemplates(scope, orderCat)
      },
      getById: function (id) {
        return global.TherapyMock.getTemplateById(id)
      },
      onAfterPick: function (tpl) {
        resetDaySelection(tpl)
      },
      renderDetail: function (tpl) {
        return renderTplDetail(tpl, {
          activeDay: activeDay,
          selectedDays: selectedDays,
        })
      },
      onImport: function (tpl, mode) {
        var dayIndexes = null
        if ((tpl.orderCategory || '肠内') === '膳食') {
          dayIndexes = selectedDayIndexes()
          if (!dayIndexes.length) {
            toast('请至少勾选一天食谱', 'warning')
            return false
          }
        }
        applyTemplate(tpl.id, mode === 'replace', dayIndexes)
        if (rerender) rerender()
      },
      bindExtra: function (modal, api) {
        if (modal._thrTplDayClick) {
          modal.removeEventListener('click', modal._thrTplDayClick)
        }
        if (modal._thrTplDayChange) {
          modal.removeEventListener('change', modal._thrTplDayChange)
        }
        modal._thrTplDayClick = function (e) {
          var dayTab = e.target.closest('[data-thr-tpl-day-tab]')
          if (!dayTab) return
          activeDay = Number(dayTab.getAttribute('data-thr-tpl-day-tab')) || 0
          api.refreshMain()
        }
        modal._thrTplDayChange = function (e) {
          if (!e.target) return
          var pickedId = api.getPickedId()
          if (e.target.matches('[data-thr-tpl-day-check-all]')) {
            var allOn = !!e.target.checked
            var cur = global.TherapyMock.getTemplateById(pickedId)
            normalizeDietTplDays(cur || {}).forEach(function (_d, i) {
              selectedDays[i] = allOn
            })
            api.refreshMain()
            return
          }
          if (e.target.matches('[data-thr-tpl-day-check]')) {
            var idx = Number(e.target.getAttribute('data-thr-tpl-day-check'))
            selectedDays[idx] = !!e.target.checked
            var allEl = modal.querySelector('[data-thr-tpl-day-check-all]')
            if (allEl) {
              var curTpl = global.TherapyMock.getTemplateById(pickedId)
              var daysLen = normalizeDietTplDays(curTpl || {}).length
              var allOk = daysLen > 0
              for (var i = 0; i < daysLen; i++) {
                if (selectedDays[i] === false) {
                  allOk = false
                  break
                }
              }
              allEl.checked = allOk
            }
          }
        }
        modal.addEventListener('click', modal._thrTplDayClick)
        modal.addEventListener('change', modal._thrTplDayChange)
      },
    })
  }

  function mapDietTplItem(it) {
    var dish = global.TherapyMock.getDietDishById(it.dishId)
    return {
      dishId: it.dishId,
      meal: it.meal || (dish && dish.mealTags && dish.mealTags[0]) || '早餐',
      qty: it.qty || 1,
      unit: it.unit || (dish && dish.unit) || '份',
    }
  }

  function applyTemplate(tplId, replace, dayIndexes) {
    var tpl = global.TherapyMock.getTemplateById(tplId)
    if (!tpl) return
    var isDiet = (tpl.orderCategory || '肠内') === '膳食'
    if (isDiet) {
      var allDays = normalizeDietTplDays(tpl)
      var days =
        dayIndexes && dayIndexes.length
          ? dayIndexes
              .map(function (i) {
                return allDays[i]
              })
              .filter(Boolean)
          : allDays
      if (!days.length) {
        toast('请至少勾选一天食谱', 'warning')
        return
      }
      if (replace || !state.dietDays.length) {
        var startKey =
          (state.dietDays[0] && state.dietDays[0].dateKey) || formatDietIsoDate(new Date())
        initDietPlan(Math.max(days.length, 1), startKey)
        days.forEach(function (day, i) {
          if (!state.dietDays[i]) return
          state.dietDays[i].lines = (day.items || []).map(mapDietTplItem)
        })
        state.dietActiveDay = 0
        state.draftLines = (state.dietDays[0].lines || []).slice()
      } else {
        syncDietDayFromDraft()
        days.forEach(function (day, i) {
          var mapped = (day.items || []).map(mapDietTplItem)
          if (!state.dietDays[i]) {
            var base =
              state.dietDays[0] && state.dietDays[0].dateKey
                ? state.dietDays[0].dateKey
                : formatDietIsoDate(new Date())
            var d = new Date(base)
            d.setDate(d.getDate() + i)
            state.dietDays[i] = {
              dateLabel: formatDietTabDate(d),
              dateKey: formatDietIsoDate(d),
              lines: mapped,
            }
          } else {
            state.dietDays[i].lines = (state.dietDays[i].lines || []).concat(mapped)
          }
        })
        state.dietDayCount = state.dietDays.length
        state.draftLines = (state.dietDays[state.dietActiveDay].lines || []).slice()
      }
      toast('已引入模板「' + tpl.name + '」')
      return
    }
    var isCp =
      isEnteralOrderCat(tpl.orderCategory) || isEnteralOrderCat(state.orderCategory)
    var lines = tpl.items.map(function (it) {
      var p = global.TherapyMock.getProductById(it.productId)
      var freq = p ? p.freq : '一日一次'
      var ut = String(it.usageText || '')
      if (ut.indexOf('三次') >= 0) freq = '一日三次'
      else if (ut.indexOf('两次') >= 0) freq = '一日两次'
      else if (ut.indexOf('一次') >= 0) freq = '一日一次'
      var line = {
        productId: it.productId,
        qty: it.qty || 1,
        usage: p ? p.usage : '口服',
        dose: p ? p.dose : '',
        freq: freq,
        days: it.days || 3,
        liquid: p ? p.liquid : '',
        meals: it.meals || [],
        label: it.label === '-' ? '' : it.label || '',
      }
      if (isCp && p) {
        line.days = global.TherapyMock.calcCompoundMeta(p, line).availableDays
        if (p.defaultPrep && replace) state.prepForm = p.defaultPrep
      }
      return line
    })
    state.draftLines = replace ? lines : state.draftLines.concat(lines)
    toast('已引入模板「' + tpl.name + '」')
  }

  function collectDietTplDays() {
    syncDietDayFromDraft()
    return (state.dietDays || []).map(function (day, i) {
      return {
        day: i + 1,
        label: '第' + (i + 1) + '天',
        items: (day.lines || []).map(function (l) {
          var dish = global.TherapyMock.getDietDishById(l.dishId)
          return {
            dishId: l.dishId,
            meal: l.meal || '早餐',
            qty: l.qty || 1,
            unit: l.unit || (dish && dish.unit) || '份',
          }
        }),
      }
    })
  }

  function collectOrderTplPayload() {
    if (state.orderCategory === '膳食') {
      var days = collectDietTplDays()
      var items = []
      days.forEach(function (d) {
        ;(d.items || []).forEach(function (it) {
          items.push(it)
        })
      })
      return { days: days, dayCount: days.length, items: items }
    }
    return {
      items: state.draftLines.map(function (l) {
        var p = global.TherapyMock.getProductById(l.productId)
        return {
          productId: l.productId,
          qty: l.qty || 1,
          usageText:
            (l.usage || '') +
            '，' +
            (l.dose || '') +
            '，' +
            (l.freq || '') +
            (l.meals && l.meals.length ? '；执行：' + l.meals.join('、') : ''),
          days: l.days || 3,
          liquidNote: l.liquid || '',
          label: l.label || '-',
          meals: l.meals || [],
        }
      }),
    }
  }

  function currentOrderCategoryKey() {
    if (state.orderCategory === '膳食') return '膳食'
    if (state.orderCategory === '肠外') return '肠外'
    return '肠内'
  }

  function openSaveOrderTpl(rerender) {
    var isDiet = state.orderCategory === '膳食'
    var hasContent = isDiet ? dietPlanHasLines() : !!state.draftLines.length
    if (!hasContent) {
      toast(isDiet ? '请先添加膳食商品' : '请先添加商品', 'warning')
      return
    }
    if (!global.TplModalUI) return
    var orderCat = currentOrderCategoryKey()
    var categories = global.TherapyMock.getTemplateCategories(orderCat)
    global.TplModalUI.openSave({
      modalId: 'thr-save-tpl-modal',
      title: '存为模板',
      categories: categories,
      defaultCategory: categories[0] || '个人常用',
      defaultName: isDiet
        ? '膳食方案' + (state.dietDays.length || 1) + '日'
        : state.orderCategory + '方案',
      onConfirm: function (form) {
        if (global.TherapyMock.hasTemplateName(form.name, 'personal', orderCat)) {
          toast('模板名称已存在，请更换名称', 'warning')
          return false
        }
        var payload = collectOrderTplPayload()
        global.TherapyMock.addTemplate({
          name: form.name,
          category: form.category,
          desc: form.desc,
          scope: 'personal',
          orderCategory: orderCat,
          dayCount: payload.dayCount,
          days: payload.days,
          items: payload.items,
        })
        toast('已存为个人模板：' + form.name)
        if (rerender) rerender()
      },
    })
  }

  /**
   * @param {object} patient
   * @param {object} [override] 外部注入当前处方（如宣教食谱）
   *   channel, getDraftIntake, getDraftMealMap, getHasDraft, mergeDraft
   */
  function buildAnalysisContext(patient, override) {
    override = override || {}
    var channel =
      override.channel || channelFromCategory(state.orderCategory)
    var typeLabel = typeChannelLabel(channel)
    var deviation = settingDeviation(patient.id)
    var fullTargets = activeFullTargets(patient.id)
    var chTargets =
      channel === 'diet' ? dietTargets(patient.id) : typeTargets(patient.id, channel)
    var agg = global.TherapyMock.aggregateOrderNutrients(patient.id, {
      onlyToday: true,
      excludeOrderId: state.mode === 'order' ? state.editingOrderId : '',
    })
    var draft =
      typeof override.getDraftIntake === 'function'
        ? override.getDraftIntake()
        : draftIntake()
    var hasDraft =
      typeof override.getHasDraft === 'function'
        ? !!override.getHasDraft()
        : state.draftLines.length > 0
    var mergeDraft =
      override.mergeDraft != null
        ? !!override.mergeDraft
        : state.mode === 'order' && hasDraft

    var typeIntake =
      channel === 'parenteral'
        ? agg.parenteral
        : channel === 'diet'
          ? agg.diet
          : agg.enteral
    if (mergeDraft) {
      typeIntake = global.TherapyMock.mergeNutrients(typeIntake, draft)
    }

    var overall = {
      enteral: agg.enteral,
      parenteral: agg.parenteral,
      diet: agg.diet,
      total: agg.total,
      has: {
        enteral: agg.has.enteral || (mergeDraft && channel === 'enteral'),
        parenteral: agg.has.parenteral || (mergeDraft && channel === 'parenteral'),
        diet: agg.has.diet || (mergeDraft && channel === 'diet'),
      },
    }
    if (mergeDraft) {
      if (channel === 'enteral') {
        overall.enteral = global.TherapyMock.mergeNutrients(overall.enteral, draft)
      } else if (channel === 'parenteral') {
        overall.parenteral = global.TherapyMock.mergeNutrients(overall.parenteral, draft)
      } else if (channel === 'diet') {
        overall.diet = global.TherapyMock.mergeNutrients(overall.diet, draft)
      }
      overall.total = global.TherapyMock.mergeNutrients(
        global.TherapyMock.mergeNutrients(overall.enteral, overall.parenteral),
        overall.diet,
      )
    }

    var mealMap
    if (state.anaScope === 'rx') {
      mealMap =
        typeof override.getDraftMealMap === 'function'
          ? override.getDraftMealMap()
          : draftMealEnergy()
    } else {
      var filter =
        state.anaScope === 'overall' ? 'all' : channel === 'other' ? 'enteral' : channel
      mealMap = global.TherapyMock.aggregateMealEnergy(patient.id, filter, {
        excludeOrderId: state.mode === 'order' ? state.editingOrderId : '',
      })
      if (mergeDraft && (state.anaScope === 'type' || state.anaScope === 'overall')) {
        var dm =
          typeof override.getDraftMealMap === 'function'
            ? override.getDraftMealMap()
            : draftMealEnergy()
        MEALS.forEach(function (m) {
          mealMap[m] = round2((mealMap[m] || 0) + (dm[m] || 0))
        })
      }
    }

    var intake =
      state.anaScope === 'rx'
        ? draft
        : state.anaScope === 'overall'
          ? overall.total
          : typeIntake
    var targets = state.anaScope === 'overall' ? fullTargets : chTargets

    return {
      channel: channel,
      typeLabel: typeLabel,
      deviation: deviation,
      fullTargets: fullTargets,
      chTargets: chTargets,
      targets: targets,
      intake: intake,
      overall: overall,
      mealMap: mealMap,
      hasDraft: hasDraft,
    }
  }

  function renderAnaDetailTable(ctx) {
    var deviation = ctx.deviation
    var scope = state.anaScope
    var typeLabel = ctx.typeLabel
    var thead
    var rows = ''

    if (scope === 'overall') {
      thead =
        '<tr><th>元素分类</th><th>元素名称</th><th>肠内合计摄入</th><th>肠外合计摄入</th><th>膳食合计摄入</th><th>总摄入</th><th>总设定</th><th>参考范围</th><th>还需摄入量</th></tr>'
      var groups = {}
    ANALYSIS_ROWS.forEach(function (row) {
        if (!groups[row.cat]) groups[row.cat] = []
        groups[row.cat].push(row)
      })
      Object.keys(groups).forEach(function (cat) {
        var list = groups[cat]
        list.forEach(function (row, i) {
          var set = Number(ctx.targets[row.key]) || 0
          var en = Number(ctx.overall.enteral[row.key]) || 0
          var pn = Number(ctx.overall.parenteral[row.key]) || 0
          var di = Number(ctx.overall.diet[row.key]) || 0
          var got = Number(ctx.overall.total[row.key]) || 0
          var low = round2(set * (1 - deviation))
          var high = round2(set * (1 + deviation))
          var remain = round2(set - got)
          var mark = intakeMark(got, set, deviation)
        rows +=
            '<tr>' +
            (i === 0
              ? '<td class="thr-ana-catcell" rowspan="' + list.length + '">' + cat + '</td>'
              : '') +
            '<td>' +
            row.name +
            '(' +
            row.unit +
            ')</td>' +
            '<td>' +
            (ctx.overall.has.enteral ? fmtNum(en) : '-') +
            '</td>' +
            '<td>' +
            (ctx.overall.has.parenteral ? fmtNum(pn) : '-') +
            '</td>' +
            '<td>' +
            (ctx.overall.has.diet ? fmtNum(di) : '-') +
            '</td>' +
            '<td class="' +
            mark.cls +
            '">' +
            fmtNum(got) +
            (mark.arrow ? ' <i class="thr-ana-arrow">' + mark.arrow + '</i>' : '') +
            '</td>' +
            '<td>' +
            fmtNum(set) +
            '</td>' +
            '<td>' +
            (set > 0 ? low + ' ~ ' + high : '-') +
            '</td>' +
            '<td class="' +
            gapClass(remain) +
            '">' +
            fmtNum(remain) +
            '</td></tr>'
        })
      })
    } else {
      var intakeLabel = scope === 'rx' ? '处方合计摄入' : typeLabel + '合计摄入'
      var setLabel = typeLabel + '设定值'
      thead =
        '<tr><th>元素分类</th><th>元素名称</th><th>' +
        intakeLabel +
        '</th><th>' +
        setLabel +
        '</th><th>参考范围</th><th>还需摄入量</th></tr>'
      var groups2 = {}
      ANALYSIS_ROWS.forEach(function (row) {
        if (!groups2[row.cat]) groups2[row.cat] = []
        groups2[row.cat].push(row)
      })
      Object.keys(groups2).forEach(function (cat) {
        var list = groups2[cat]
        list.forEach(function (row, i) {
          var got = Number(ctx.intake[row.key]) || 0
          var set = Number(ctx.targets[row.key]) || 0
          var low = round2(set * (1 - deviation))
          var high = round2(set * (1 + deviation))
          var remain = round2(set - got)
          var mark = intakeMark(got, set, deviation)
      rows +=
            '<tr>' +
            (i === 0
              ? '<td class="thr-ana-catcell" rowspan="' + list.length + '">' + cat + '</td>'
              : '') +
            '<td>' +
        row.name +
            '(' +
        row.unit +
            ')</td>' +
            '<td class="' +
            mark.cls +
        '">' +
            fmtNum(got) +
            (mark.arrow ? ' <i class="thr-ana-arrow">' + mark.arrow + '</i>' : '') +
            '</td>' +
            '<td>' +
            fmtNum(set) +
            '</td>' +
            '<td>' +
            (set > 0 ? low + ' ~ ' + high : '-') +
            '</td>' +
            '<td class="' +
            gapClass(remain) +
            '">' +
            fmtNum(remain) +
        '</td></tr>'
    })
      })
    }

    return (
      '<div class="thr-ana-scroll"><table class="hy-table thr-ana-table' +
      (scope === 'overall' ? ' thr-ana-table--wide' : '') +
      '"><thead>' +
      thead +
      '</thead><tbody>' +
      rows +
      '</tbody></table></div>'
    )
  }

  function anaMacroIntakeCol(ctx) {
    if (state.anaScope === 'rx') return '处方合计摄入'
    if (state.anaScope === 'overall') return '总摄入'
    return (ctx.typeLabel || '肠内') + '合计摄入'
  }

  /** SVG 环图 + 外侧引线标注（三大营养素供能比） */
  function renderMacroDonutSvg(items) {
    var cx = 200
    var cy = 150
    var rOut = 72
    var rIn = 42
    var labelR = 118
    var total = items.reduce(function (s, it) {
      return s + (Number(it.pct) || 0)
    }, 0)
    if (!(total > 0)) {
      return (
        '<div class="thr-ana-macro__chart thr-ana-macro__chart--empty">' +
        '<svg viewBox="0 0 400 300" class="thr-ana-macro-svg" aria-hidden="true">' +
        '<circle cx="' +
        cx +
        '" cy="' +
        cy +
        '" r="' +
        rOut +
        '" fill="none" stroke="var(--hy-color-border-light)" stroke-width="' +
        (rOut - rIn) +
        '"/>' +
        '</svg><span class="thr-ana-macro__empty-tip">暂无供能数据</span></div>'
      )
    }

    function polar(deg, r) {
      var rad = ((deg - 90) * Math.PI) / 180
      return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) }
    }

    function arcPath(startDeg, endDeg) {
      var large = endDeg - startDeg > 180 ? 1 : 0
      var p0 = polar(startDeg, rOut)
      var p1 = polar(endDeg, rOut)
      var p2 = polar(endDeg, rIn)
      var p3 = polar(startDeg, rIn)
      return (
        'M ' +
        p0.x.toFixed(2) +
        ' ' +
        p0.y.toFixed(2) +
        ' A ' +
        rOut +
        ' ' +
        rOut +
        ' 0 ' +
        large +
        ' 1 ' +
        p1.x.toFixed(2) +
        ' ' +
        p1.y.toFixed(2) +
        ' L ' +
        p2.x.toFixed(2) +
        ' ' +
        p2.y.toFixed(2) +
        ' A ' +
        rIn +
        ' ' +
        rIn +
        ' 0 ' +
        large +
        ' 0 ' +
        p3.x.toFixed(2) +
        ' ' +
        p3.y.toFixed(2) +
        ' Z'
      )
    }

    var start = 0
    var paths = ''
    var guides = ''
    items.forEach(function (it) {
      var pct = Number(it.pct) || 0
      if (!(pct > 0)) return
      var sweep = (pct / total) * 360
      var end = start + sweep
      var mid = start + sweep / 2
      paths +=
        '<path d="' +
        arcPath(start, end) +
        '" fill="' +
        it.color +
        '" />'
      var edge = polar(mid, rOut + 4)
      var midPt = polar(mid, (rOut + labelR) / 2)
      var lab = polar(mid, labelR)
      var side = lab.x >= cx ? 1 : -1
      var elbowX = lab.x + side * 14
      var textAnchor = side > 0 ? 'start' : 'end'
      var textX = elbowX + side * 6
      guides +=
        '<polyline fill="none" stroke="' +
        it.color +
        '" stroke-width="1.2" points="' +
        edge.x.toFixed(1) +
        ',' +
        edge.y.toFixed(1) +
        ' ' +
        midPt.x.toFixed(1) +
        ',' +
        midPt.y.toFixed(1) +
        ' ' +
        elbowX.toFixed(1) +
        ',' +
        lab.y.toFixed(1) +
        '" />' +
        '<circle cx="' +
        elbowX.toFixed(1) +
        '" cy="' +
        lab.y.toFixed(1) +
        '" r="2.5" fill="' +
        it.color +
        '" />' +
        '<text class="thr-ana-macro-label" text-anchor="' +
        textAnchor +
        '" x="' +
        textX.toFixed(1) +
        '" y="' +
        (lab.y - 6).toFixed(1) +
        '">' +
        it.name +
        '</text>' +
        '<text class="thr-ana-macro-label thr-ana-macro-label--pct" text-anchor="' +
        textAnchor +
        '" x="' +
        textX.toFixed(1) +
        '" y="' +
        (lab.y + 10).toFixed(1) +
        '">' +
        pct +
        '%</text>' +
        '<text class="thr-ana-macro-label thr-ana-macro-label--kcal" text-anchor="' +
        textAnchor +
        '" x="' +
        textX.toFixed(1) +
        '" y="' +
        (lab.y + 24).toFixed(1) +
        '">' +
        fmtNum(it.kcal) +
        ' kcal</text>'
      start = end
    })

    return (
      '<div class="thr-ana-macro__chart">' +
      '<svg viewBox="0 0 400 300" class="thr-ana-macro-svg" role="img" aria-label="三大营养素供能比">' +
      paths +
      guides +
      '</svg></div>'
    )
  }

  function renderAnaMacroPanel(ctx) {
    var share = macroEnergyShare(ctx.intake)
    var intake = ctx.intake || {}
    var col = anaMacroIntakeCol(ctx)
    var items = [
      {
        key: 'protein',
        name: '蛋白质',
        unit: 'g',
        grams: round2(Number(intake.protein) || 0),
        kcal: share.proteinKcal,
        pct: share.protein,
        color: 'var(--hy-chart-protein)',
      },
      {
        key: 'fat',
        name: '脂肪',
        unit: 'g',
        grams: round2(Number(intake.fat) || 0),
        kcal: share.fatKcal,
        pct: share.fat,
        color: 'var(--hy-chart-fat)',
      },
      {
        key: 'carb',
        name: '碳水化合物',
        unit: 'g',
        grams: round2(Number(intake.carb) || 0),
        kcal: share.carbKcal,
        pct: share.carb,
        color: 'var(--hy-chart-carb)',
      },
    ]

    var rows = items
      .map(function (it) {
        return (
          '<tr><td>' +
          it.name +
          '</td><td>' +
          fmtNum(it.grams) +
          it.unit +
          ' , ' +
          fmtNum(it.kcal) +
          'kcal</td></tr>'
        )
      })
      .join('')

    return (
      '<div class="thr-ana-panel thr-ana-macro">' +
      '<div class="thr-ana-macro__table-wrap">' +
      '<table class="hy-table thr-ana-macro-table"><thead><tr>' +
      '<th>元素名称</th><th>' +
      col +
      '</th></tr></thead><tbody>' +
      rows +
      '</tbody></table></div>' +
      renderMacroDonutSvg(items) +
      '</div>'
    )
  }

  function renderAnaMealPanel(ctx) {
    var map = ctx.mealMap || {}
    var total = MEALS.reduce(function (s, m) {
      return s + (Number(map[m]) || 0)
    }, 0)
    var rows = MEALS.map(function (m) {
      var v = Number(map[m]) || 0
      var pct = total > 0 ? round2((v * 100) / total) : 0
      return (
        '<div class="thr-ana-meal-row">' +
        '<div class="thr-ana-meal-row__label">' +
        m +
        '</div>' +
        '<div class="thr-ana-meal-row__track"><span style="width:' +
        Math.min(100, pct) +
        '%"></span></div>' +
        '<div class="thr-ana-meal-row__vals"><b>' +
        fmtNum(v) +
        '</b> kcal · ' +
        pct +
        '%</div></div>'
      )
    }).join('')

    if (!total) {
      return (
        '<div class="thr-ana-panel thr-ana-empty">暂无餐次能量数据</div>'
      )
    }

    return (
      '<div class="thr-ana-panel thr-ana-meal">' +
      '<div class="thr-ana-meal__total">合计能量 <b>' +
      fmtNum(total) +
      '</b> kcal</div>' +
      rows +
      '</div>'
    )
  }

  function renderAnaContent(patient, override) {
    var ctx = buildAnalysisContext(patient, override)
    if (state.anaTab === 'macro') return renderAnaMacroPanel(ctx)
    if (state.anaTab === 'meal') return renderAnaMealPanel(ctx)
    return renderAnaDetailTable(ctx)
  }

  /**
   * @param {object} patient
   * @param {{ fromOrder?: boolean, override?: object }} [opts]
   *   fromOrder=true 时展示「当前处方」；列表入口隐藏
   *   override 注入外部处方摄入（宣教食谱等），见 buildAnalysisContext
   */
  function openAnalysisModal(patient, opts) {
    opts = opts || {}
    var fromOrder = opts.fromOrder != null ? !!opts.fromOrder : state.mode === 'order'
    var analysisOverride = opts.override || null
    if (!state.anaTab) state.anaTab = 'detail'
    /* 入口决定默认维度：开嘱→当前处方；列表→整体（列表不提供处方维） */
    state.anaScope = fromOrder ? 'rx' : 'overall'

    var box = document.getElementById('thr-ana-modal')
    if (!box) {
      box = document.createElement('div')
      box.id = 'thr-ana-modal'
      box.className = 'hy-modal thr-modal'
      document.body.appendChild(box)
    }

    function currentCtx() {
      return buildAnalysisContext(patient, analysisOverride)
    }

    function paintAnaBody() {
      var ctx = currentCtx()
      if (state.anaTab === 'macro') return renderAnaMacroPanel(ctx)
      if (state.anaTab === 'meal') return renderAnaMealPanel(ctx)
      return renderAnaDetailTable(ctx)
    }

    function paint() {
      if (!fromOrder && state.anaScope === 'rx') state.anaScope = 'overall'
      var ctx = currentCtx()
      var typeLabel = ctx.typeLabel || '肠内'
      var typeRadioLabel = '当前' + typeLabel + '分析'
      var rxRadio = fromOrder
        ? '<label class="hy-radio hy-radio--inline"><input type="radio" name="thr-ana-scope" value="rx"' +
          (state.anaScope === 'rx' ? ' checked' : '') +
          ' /><span class="hy-radio__dot"></span><span class="hy-radio__text">当前处方分析</span></label>'
        : ''
      box.innerHTML =
        '<div class="hy-modal__dialog thr-ana-dialog">' +
        '<div class="hy-modal__header"><h3 class="hy-modal__title">营养分析</h3>' +
        '<button type="button" class="hy-modal__close" data-thr-ana-close>×</button></div>' +
        '<div class="hy-modal__body thr-ana-body">' +
        '<div class="thr-ana-toolbar">' +
        '<div class="thr-ana-tabs">' +
        '<button type="button" data-thr-ana-tab="detail"' +
        (state.anaTab === 'detail' ? ' class="is-active"' : '') +
        '>营养素明细分析</button>' +
        '<button type="button" data-thr-ana-tab="macro"' +
        (state.anaTab === 'macro' ? ' class="is-active"' : '') +
        '>三大营养素占比分析</button>' +
        '<button type="button" data-thr-ana-tab="meal"' +
        (state.anaTab === 'meal' ? ' class="is-active"' : '') +
        '>餐次供能比</button></div>' +
        '<div class="thr-ana-scope">' +
        rxRadio +
        '<label class="hy-radio hy-radio--inline"><input type="radio" name="thr-ana-scope" value="type"' +
        (state.anaScope === 'type' ? ' checked' : '') +
        ' /><span class="hy-radio__dot"></span><span class="hy-radio__text">' +
        typeRadioLabel +
        '</span></label>' +
        '<label class="hy-radio hy-radio--inline"><input type="radio" name="thr-ana-scope" value="overall"' +
        (state.anaScope === 'overall' ? ' checked' : '') +
        ' /><span class="hy-radio__dot"></span><span class="hy-radio__text">整体营养素分析</span></label></div>' +
        '</div>' +
        '<div class="thr-ana-content" id="thr-ana-content">' +
        paintAnaBody() +
        '</div></div>' +
        '<div class="hy-modal__footer">' +
        '<button type="button" class="hy-btn hy-btn--primary" data-thr-ana-close>关闭</button></div></div>'
    }

    paint()
    box.hidden = false
    box.onclick = function (e) {
      if (e.target === box || e.target.closest('[data-thr-ana-close]')) {
        box.hidden = true
        return
      }
      var tabBtn = e.target.closest('[data-thr-ana-tab]')
      if (tabBtn) {
        state.anaTab = tabBtn.getAttribute('data-thr-ana-tab') || 'detail'
        paint()
        return
      }
    }
    box.onchange = function (e) {
      var input = e.target
      if (input && input.name === 'thr-ana-scope') {
        var next = input.value || 'type'
        if (!fromOrder && next === 'rx') next = 'overall'
        state.anaScope = next
        paint()
      }
    }
  }

  function openSuccessModal(rerender) {
    var box = document.getElementById('thr-ok-modal')
    if (!box) {
      box = document.createElement('div')
      box.id = 'thr-ok-modal'
      box.className = 'hy-modal thr-modal'
      document.body.appendChild(box)
    }
    box.innerHTML =
      '<div class="hy-modal__dialog thr-ok-dialog">' +
      '<div class="hy-modal__header"><h3 class="hy-modal__title">提示</h3>' +
      '<button type="button" class="hy-modal__close" data-thr-ok-close>×</button></div>' +
      '<div class="hy-modal__body thr-ok-body">' +
      '<div class="thr-ok-icon">?</div>' +
      '<h4>医嘱开立成功</h4></div>' +
      '<div class="hy-modal__footer">' +
      '<button type="button" class="hy-btn hy-btn--ghost" data-thr-ok-continue>继续开方</button>' +
      '<button type="button" class="hy-btn hy-btn--primary" data-thr-ok-done>确定</button></div></div>'
    box.hidden = false
    box.onclick = function (e) {
      if (
        e.target === box ||
        e.target.closest('[data-thr-ok-done]') ||
        e.target.closest('[data-thr-ok-close]')
      ) {
        box.hidden = true
        resetToList()
        if (rerender) rerender()
      }
      if (e.target.closest('[data-thr-ok-continue]')) {
        box.hidden = true
        state.editingOrderId = ''
        state.draftLines = []
        state.selectedProductId = ''
        if (rerender) rerender()
      }
    }
  }

  /* ========== 主渲染 ========== */
  function render(patient) {
    if (state.mode === 'settings-form') return renderSettingsForm(patient)
    if (state.mode === 'order') return renderOrderForm(patient)
    if (state.mode === 'order-detail') return renderOrderDetail(patient)
    return renderOrderList(patient)
  }

  function orderProductCategory() {
    if (state.orderCategory === '肠外') return '肠外'
    if (isEnteralOrderCat(state.orderCategory)) return '肠内'
    return ''
  }

  var PROD_SEARCH_LIMIT = 40
  var _prodSearchDebounce = null

  function closeOrderProdSearchPanel() {
    var pn = document.querySelector('.thr-prod-search-panel')
    if (pn && pn.parentNode) pn.parentNode.removeChild(pn)
  }

  /** 库存检索结果面板（点搜索后弹出；大数据量仅展示上限条数） */
  function openOrderProdSearchPanel(anchorEl, rerender) {
    closeOrderProdSearchPanel()
    var kwEl = document.getElementById('thr-prod-kw')
    var kw = (kwEl || {}).value || ''
    var res = global.TherapyMock.searchInventory
      ? global.TherapyMock.searchInventory(kw, orderProductCategory(), {
          limit: PROD_SEARCH_LIMIT,
          offset: 0,
          onlyInStock: true,
        })
      : { total: 0, items: [], hasMore: false }
    var panel = document.createElement('div')
    panel.className = 'hy-select-panel thr-prod-search-panel'
    var items = res.items || []
    var rows = items
      .map(function (p) {
        return (
          '<button type="button" class="hy-select-option thr-prod-option" data-thr-pick-prod="' +
          p.id +
          '">' +
          '<span class="thr-prod-option__name">' +
          p.name +
          '</span>' +
          '<span class="thr-prod-option__meta">' +
          (p.code || '') +
          ' · 库存 ' +
          (p.stockQty != null ? p.stockQty : '-') +
          ' · ￥' +
          Number(p.price || 0).toFixed(2) +
          '/' +
          (p.unit || '') +
          '</span></button>'
        )
      })
      .join('')
    var foot =
      '<div class="thr-prod-picker__foot">' +
      (items.length
        ? '已显示 ' +
          items.length +
          ' / ' +
          res.total +
          ' 条' +
          (res.hasMore ? '，请输入关键字缩小范围' : '')
        : '未找到库存商品') +
      '</div>'
    panel.innerHTML = (rows || '<div class="hy-select-empty">未找到商品</div>') + foot

    var rect = (anchorEl || kwEl || document.body).getBoundingClientRect()
    var width = Math.max(rect.width, 360)
    var left = rect.left
    if (left + width > window.innerWidth - 8) {
      left = Math.max(8, window.innerWidth - width - 8)
    }
    panel.style.left = left + 'px'
    panel.style.width = width + 'px'
    panel.style.top = rect.bottom + 6 + 'px'
    panel.style.maxHeight = '320px'
    document.body.appendChild(panel)

    panel.addEventListener('mousedown', function (e) {
      e.preventDefault()
    })
    panel.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-thr-pick-prod]')
      if (!btn) return
      closeOrderProdSearchPanel()
      addProductLine(btn.getAttribute('data-thr-pick-prod'))
      if (rerender) rerender()
    })
  }

  function addProductLine(productId) {
    var p = global.TherapyMock.getProductById(productId)
    if (!p) return
    var isPn = p.category === '肠外' || state.orderCategory === '肠外'
    var isEn = isEnteralOrderCat(state.orderCategory) || p.category === '预包装' || p.category === '配制'
    var line = {
      productId: productId,
      qty: p.category === '配制' ? 2 : 1,
      usage: p.usage,
      dose: p.dose,
      freq: p.freq,
      days: 3,
      liquid: p.liquid,
      meals: isPn ? ['随医嘱'] : ['早餐', '晚餐'],
      label: '',
    }
    if (isEn && !isPn) {
      var meta = global.TherapyMock.calcCompoundMeta(p, line)
      line.days = meta.availableDays
      if (p.defaultPrep && !state.draftLines.length) {
        state.prepForm = p.defaultPrep
      }
    }
    state.draftLines.push(line)
    state.selectedProductId = productId
    toast('已添加「' + p.name + '」')
  }

  function orderStatusHtml(status) {
    if (status === '已作废') return '<span class="scr-status">已作废</span>'
    if (status === '已停止') return '<span class="scr-status">已停止</span>'
    if (status === '暂存') return '<span class="scr-status is-pending">暂存</span>'
    if (status === '生效中' || status === '已提交') {
      return '<span class="scr-status is-done">生效中</span>'
    }
    return '<span class="scr-status is-done">' + (status || '生效中') + '</span>'
  }

  function buildOrderFromDraft(patient, status, signed) {
    if (state.orderCategory === '膳食') {
      syncDietDayFromDraft()
      var planLines = []
      var items = []
      var amount = 0
      var mealSet = {}
      state.dietDays.forEach(function (day) {
        ;(day.lines || []).forEach(function (l) {
          var dish = global.TherapyMock.getDietDishById(l.dishId)
          if (!dish) return
          planLines.push({
            dishId: l.dishId,
            meal: l.meal || '早餐',
            qty: Number(l.qty) || 1,
            unit: l.unit || dish.unit || '份',
            dateKey: day.dateKey,
          })
          items.push({
            name: dish.name + '（' + day.dateLabel + '）',
            qtyText: (l.qty || 1) + (l.unit || dish.unit || '份'),
          })
          amount += dish.price * (Number(l.qty) || 1)
          mealSet[l.meal || '早餐'] = true
        })
      })
      var avgIntake = dietPlanAverageIntake()
      var avgMealEnergy = dietPlanAverageMealEnergy()
      return {
        id: state.editingOrderId || global.TherapyMock.nextOrderId(),
        signed: !!signed,
        orderTime: nowStr(),
        isNew: true,
        category: '膳食',
        type: state.orderType || '临嘱',
        items: items.length
          ? items.slice(0, 6)
          : [{ name: '膳食方案', qtyText: state.dietDays.length + '天' }],
        lines: planLines,
        dietPlan: state.dietDays.map(function (d) {
          return {
            dateKey: d.dateKey,
            dateLabel: d.dateLabel,
            lines: (d.lines || []).slice(),
          }
        }),
        nutrientSnapshot: avgIntake,
        mealEnergy: avgMealEnergy,
        prep: '-',
        usage: '按餐次配送',
        days: state.dietDays.length || 7,
        meals: Object.keys(mealSet).join('、') || '-',
        status: status,
        stopAt: '-',
        amount: round2(amount),
        urgent: !!state.urgent,
        orderDept: state.orderDept || '',
        deliverMeal: state.deliverMeal || '',
      }
    }

    var items2 = state.draftLines.map(function (l) {
      var p = global.TherapyMock.getProductById(l.productId)
      return {
        name: p ? p.name : l.productId,
        qtyText: (l.qty || 1) + (p ? p.unit : ''),
      }
    })
    var amount2 = state.draftLines.reduce(function (s, l) {
      var p = global.TherapyMock.getProductById(l.productId)
      return s + (p ? p.price * (l.qty || 1) : 0)
    }, 0)
    var first = state.draftLines[0]
    var p0 = global.TherapyMock.getProductById(first.productId)
    var lines = state.draftLines.map(function (l) {
      return {
        productId: l.productId,
        qty: l.qty,
        usage: l.usage,
        dose: l.dose,
        freq: l.freq,
        days: l.days,
        liquid: l.liquid,
        meals: (l.meals || []).slice(),
        label: l.label || '',
      }
    })
    var intakeSnap = draftIntake()
    if (isEnteralOrderCat(state.orderCategory)) {
      lines = state.draftLines.map(function (l) {
        var p = global.TherapyMock.getProductById(l.productId)
        var meta = global.TherapyMock.calcCompoundMeta(p, l)
        return {
          productId: l.productId,
          qty: l.qty,
          usage: l.usage,
          dose: l.dose,
          freq: l.freq,
          days: meta.availableDays,
          liquid: l.liquid,
          meals: (l.meals || []).slice(),
          label: l.label || '',
        }
      })
    }
    return {
      id: state.editingOrderId || global.TherapyMock.nextOrderId(),
      signed: !!signed,
      orderTime: nowStr(),
      isNew: true,
      category: normalizeOrderCategory(state.orderCategory),
      type: state.orderType || '临嘱',
      items: items2,
      lines: lines,
      prep: isEnteralOrderCat(state.orderCategory) ? state.prepForm || '液' : '-',
      usage:
        (first.usage || '口服') +
        '，' +
        (first.freq || '') +
        '，每次' +
        (first.dose || '') +
        (p0 ? p0.doseUnit : ''),
      days: first.days || 3,
      meals: (first.meals || []).join('、') || '-',
      status: status,
      stopAt: '-',
      amount: amount2,
      productId: first.productId,
      urgent: !!state.urgent,
      orderDept: state.orderDept || '',
      deliverMeal: state.deliverMeal || '',
      nutrientSnapshot: intakeSnap,
    }
  }

  function persistOrder(patient, status, signed) {
    var payload = buildOrderFromDraft(patient, status, signed)
    if (state.editingOrderId) {
      global.TherapyMock.updateOrder(patient.id, state.editingOrderId, payload)
    } else {
      global.TherapyMock.addOrder(patient.id, payload)
    }
  }

  function dietPlanHasLines() {
    syncDietDayFromDraft()
    return state.dietDays.some(function (d) {
      return d.lines && d.lines.length
    })
  }

  function submitOrder(patient, signed, rerender) {
    if (state.orderCategory === '膳食') {
      if (!dietPlanHasLines()) {
        toast('请先添加膳食商品', 'warning')
        return
      }
    } else if (!state.draftLines.length) {
      toast('请先添加商品', 'warning')
      return
    }
    persistOrder(patient, '生效中', signed)
    openSuccessModal(rerender)
  }

  function saveDraftOrder(patient, rerender) {
    if (state.orderCategory === '膳食') {
      if (!dietPlanHasLines()) {
        toast('请先添加膳食商品', 'warning')
        return
      }
    } else if (!state.draftLines.length) {
      toast('请先添加商品', 'warning')
      return
    }
    persistOrder(patient, '暂存', false)
    toast(state.editingOrderId ? '已更新暂存' : '已暂存')
    resetToList()
    if (rerender) rerender()
  }

  /** 将历史医嘱内容填入当前开嘱草稿（不改 editingOrderId / mode / orderType） */
  function applyOrderContentToDraft(ord) {
    if (!ord) return false
    state.orderCategory = normalizeOrderCategory(ord.category || state.orderCategory || '肠内')
    /* 类型保持当前开嘱，不随历史单切换 */
    state.orderDept = ord.orderDept || state.orderDept || '营养科'
    state.deliverMeal = ord.deliverMeal || state.deliverMeal || '早餐'
    state.urgent = !!ord.urgent
    state.prepForm =
      ord.prep === '粉' || ord.prep === '液' ? ord.prep : state.prepForm || '液'
    state.recommendOpen =
      state.orderCategory === '膳食' || isEnteralOrderCat(state.orderCategory)
    if (ord.category === '膳食') {
      if (ord.dietPlan && ord.dietPlan.length) {
        state.dietDays = ord.dietPlan.map(function (d) {
          return {
            dateKey: d.dateKey,
            dateLabel: d.dateLabel,
            lines: (d.lines || []).map(function (l) {
              return {
                dishId: l.dishId,
                meal: l.meal || '早餐',
                qty: Number(l.qty) || 1,
                unit: l.unit || '份',
              }
            }),
          }
        })
        state.dietDayCount = state.dietDays.length
        state.dietActiveDay = 0
        state.draftLines = (state.dietDays[0].lines || []).slice()
      } else {
        initDietPlan(ord.days || 7)
        state.draftLines = (ord.lines || [])
          .filter(function (l) {
            return l.dishId
          })
          .map(function (l) {
            return {
              dishId: l.dishId,
              meal: l.meal || '早餐',
              qty: Number(l.qty) || 1,
              unit: l.unit || '份',
            }
          })
        syncDietDayFromDraft()
      }
      state.selectedProductId = ''
      return true
    }
    state.dietDays = []
    if (ord.lines && ord.lines.length) {
      state.draftLines = ord.lines.map(function (l) {
        return {
          productId: l.productId,
          qty: l.qty || 1,
          usage: l.usage,
          dose: l.dose,
          freq: l.freq,
          days: l.days || 3,
          liquid: l.liquid,
          meals: (l.meals && l.meals.length ? l.meals : ord.category === '肠外' ? ['随医嘱'] : []).slice(),
          label: l.label || '',
        }
      })
    } else if (ord.productId) {
      var p = global.TherapyMock.getProductById(ord.productId)
      var isPn = (p && p.category === '肠外') || ord.category === '肠外'
      state.draftLines = [
        {
          productId: ord.productId,
          qty: 1,
          usage: (p && p.usage) || (isPn ? '静脉滴注' : '口服'),
          dose: (p && p.dose) || '',
          freq: (p && p.freq) || '',
          days: ord.days || 3,
          liquid: (p && p.liquid) || '',
          meals:
            isPn
              ? ['随医嘱']
              : ord.meals && ord.meals !== '-'
                ? ord.meals.split('、')
                : ['早餐', '晚餐'],
          label: '',
        },
      ]
    } else {
      state.draftLines = []
    }
    state.selectedProductId = state.draftLines[0] ? state.draftLines[0].productId : ''
    return true
  }

  function loadOrderForEdit(patientId, orderId, asNew) {
    var ord = global.TherapyMock.getOrderById
      ? global.TherapyMock.getOrderById(patientId, orderId)
      : global.TherapyMock.getOrders(patientId, 'all').find(function (o) {
          return o.id === orderId
        })
    if (!ord) return false
    state.editingOrderId = asNew ? '' : ord.id
    state.mode = 'order'
    state.orderType = ord.type === '长嘱' ? '长嘱' : '临嘱'
    return applyOrderContentToDraft(ord)
  }

  /** 详情「复制为临嘱/长嘱」：带入内容开新单，强制目标类型 */
  function copyOrderAsType(patientId, orderId, orderType) {
    var ord = global.TherapyMock.getOrderById
      ? global.TherapyMock.getOrderById(patientId, orderId)
      : global.TherapyMock.getOrders(patientId, 'all').find(function (o) {
          return o.id === orderId
        })
    if (!ord) return { ok: false, reason: 'missing' }
    var cat = normalizeOrderCategory(ord.category)
    if (cat !== '肠内' && cat !== '肠外' && cat !== '膳食') {
      return { ok: false, reason: 'unsupported' }
    }
    if (cat === '膳食' && orderType === '长嘱') {
      return { ok: false, reason: 'diet-long' }
    }
    state.editingOrderId = ''
    state.mode = 'order'
    if (!applyOrderContentToDraft(ord)) return { ok: false, reason: 'missing' }
    state.orderType = orderType === '长嘱' ? '长嘱' : '临嘱'
    return { ok: true }
  }

  function openHistoryOrderModal(patient, rerender) {
    var box = document.getElementById('thr-hist-modal')
    if (!box) {
      box = document.createElement('div')
      box.id = 'thr-hist-modal'
      box.className = 'hy-modal thr-modal'
      box.hidden = true
      document.body.appendChild(box)
    } else {
      box.className = 'hy-modal thr-modal'
    }
    var curCat = normalizeOrderCategory(state.orderCategory || '肠内')

    function listForCurrent() {
      var all = global.TherapyMock.getOrders(patient.id, 'all') || []
      return all.filter(function (o) {
        if (o.status === '已作废') return false
        if (global.TherapyMock.matchOrderCategoryKey) {
          return global.TherapyMock.matchOrderCategoryKey(o.category, curCat)
        }
        return global.TherapyMock.orderGroup(o.category) === global.TherapyMock.orderGroup(curCat)
      })
    }

    function itemsText(o) {
      return (o.items || [])
        .map(function (it) {
          return it.name + (it.qtyText ? ' · ' + it.qtyText : '')
        })
        .join('；')
    }

    function applyHistory(orderId) {
      var ord = global.TherapyMock.getOrderById(patient.id, orderId)
      if (!ord || !applyOrderContentToDraft(ord)) {
        toast('调用失败', 'warning')
        return
      }
      close()
      toast('已调用历史医嘱')
      if (rerender) rerender()
    }

    function paint() {
      var list = listForCurrent()
      var rows =
        list.length === 0
          ? '<tr><td colspan="9" class="screen-empty">暂无历史医嘱</td></tr>'
          : list
              .map(function (o) {
                return (
                  '<tr>' +
                  '<td class="ellipsis" title="' +
                  itemsText(o).replace(/"/g, '&quot;') +
                  '">' +
                  itemsText(o) +
                  '</td>' +
                  '<td>' +
                  (o.prep || '-') +
                  '</td>' +
                  '<td class="ellipsis" title="' +
                  (o.usage || '-') +
                  '">' +
                  (o.usage || '-') +
                  '</td>' +
                  '<td>' +
                  (o.days == null || o.days === '-' ? '-' : o.days) +
                  '</td>' +
                  '<td class="ellipsis" title="' +
                  (o.meals || '-') +
                  '">' +
                  (o.meals || '-') +
                  '</td>' +
                  '<td>' +
                  (o.amount != null ? Number(o.amount).toFixed(2) : '-') +
                  '</td>' +
                  '<td>' +
                  o.orderTime +
                  '</td>' +
                  '<td>' +
                  orderStatusHtml(o.status) +
                  '</td>' +
                  '<td><div class="action-cell">' +
                  linkBtn('data-thr-hist-apply', o.id, '调用') +
                  '</div></td></tr>'
                )
              })
              .join('')
      box.innerHTML =
        '<div class="hy-modal__dialog thr-hist-dialog" role="dialog" aria-modal="true">' +
        '<div class="hy-modal__header"><h3 class="hy-modal__title">历史医嘱</h3>' +
        '<button type="button" class="hy-modal__close" data-thr-hist-close aria-label="关闭">×</button></div>' +
        '<div class="hy-modal__body thr-hist-body">' +
        '<div class="thr-hist-section">' +
        '<div class="thr-hist-section__title">分类：' +
        curCat +
        '</div>' +
        '<div class="hy-table-wrap thr-hist-table-wrap"><table class="hy-table thr-hist-table">' +
        '<thead><tr>' +
        '<th style="width:180px">项目内容</th>' +
        '<th style="width:56px">制剂</th>' +
        '<th style="width:160px">用法用量</th>' +
        '<th style="width:72px">疗程(天)</th>' +
        '<th style="width:100px">餐次</th>' +
        '<th style="width:80px">金额(元)</th>' +
        '<th style="width:150px">开嘱时间</th>' +
        '<th style="width:72px">状态</th>' +
        '<th style="width:72px">操作</th>' +
        '</tr></thead><tbody>' +
        rows +
        '</tbody></table></div></div></div>' +
        '<div class="hy-modal__footer">' +
        '<button type="button" class="hy-btn hy-btn--ghost" data-thr-hist-close>关闭</button>' +
        '</div></div>'
      box.hidden = false
    }

    function close() {
      box.hidden = true
      box.onclick = null
    }

    paint()
    box.onclick = function (e) {
      if (e.target === box || e.target.closest('[data-thr-hist-close]')) {
        close()
        return
      }
      var applyBtn = e.target.closest('[data-thr-hist-apply]')
      if (applyBtn) {
        applyHistory(applyBtn.getAttribute('data-thr-hist-apply'))
      }
    }
  }

  function syncDietFiltersFromDom() {
    var map = {
      category: 'thr-diet-f-category',
      meal: 'thr-diet-f-meal',
      dishType: 'thr-diet-f-dishType',
      nutritionTrait: 'thr-diet-f-nutritionTrait',
      dietCrowd: 'thr-diet-f-dietCrowd',
      taste: 'thr-diet-f-taste',
      cuisine: 'thr-diet-f-cuisine',
      dietType: 'thr-diet-f-dietType',
      cookMethod: 'thr-diet-f-cookMethod',
    }
    Object.keys(map).forEach(function (k) {
      var el = document.getElementById(map[k])
      if (!el) return
      var v = el._hyGet ? el._hyGet() : el.getAttribute('data-value') || ''
      state.dietFilters[k] = v || ''
    })
    var kw =
      document.getElementById('thr-diet-kw-top') || document.getElementById('thr-diet-kw')
    if (kw) state.dietFilters.keyword = kw.value || ''
  }

  function daysBetween(startIso, endIso) {
    var a = new Date(startIso)
    var b = new Date(endIso)
    if (isNaN(a.getTime()) || isNaN(b.getTime())) return 1
    var diff = Math.round((b - a) / 86400000) + 1
    return diff > 0 ? diff : 1
  }

  function addDaysIso(startIso, days) {
    var d = new Date(startIso)
    if (isNaN(d.getTime())) d = new Date()
    d.setHours(0, 0, 0, 0)
    d.setDate(d.getDate() + (Number(days) || 1) - 1)
    return formatDietIsoDate(d)
  }

  function openDietDateModal(rerender) {
    syncDietDayFromDraft()
    var startKey =
      (state.dietDays[0] && state.dietDays[0].dateKey) || formatDietIsoDate(new Date())
    var endKey =
      (state.dietDays.length && state.dietDays[state.dietDays.length - 1].dateKey) ||
      startKey
    var dayCount = state.dietDays.length || 1
    var lock = false

    var box = document.getElementById('thr-diet-date-modal')
    if (!box) {
      box = document.createElement('div')
      box.id = 'thr-diet-date-modal'
      box.className = 'hy-modal thr-modal'
      document.body.appendChild(box)
    }

    function paint() {
      box.hidden = false
      box.innerHTML =
        '<div class="hy-modal__dialog hy-modal__dialog--sm" role="dialog" aria-modal="true">' +
        '<div class="hy-modal__header"><h3 class="hy-modal__title">调整日期</h3>' +
        '<button type="button" class="hy-modal__close" data-thr-diet-date-close aria-label="关闭">×</button></div>' +
        '<div class="hy-modal__body thr-diet-date-body">' +
        '<div class="hy-field">' +
        '<span class="hy-field__label"><span class="is-required">*</span>开始日期</span>' +
        '<div id="thr-diet-date-start" data-hy-date data-placeholder="开始日期" data-value="' +
        startKey +
        '"></div></div>' +
        '<div class="hy-field">' +
        '<span class="hy-field__label"><span class="is-required">*</span>结束日期</span>' +
        '<div id="thr-diet-date-end" data-hy-date data-placeholder="结束日期" data-value="' +
        endKey +
        '"></div></div>' +
        '<div class="hy-field">' +
        '<span class="hy-field__label"><span class="is-required">*</span>食谱天数</span>' +
        '<label class="hy-input hy-input--block">' +
        '<input id="thr-diet-date-days" type="number" min="1" max="30" value="' +
        dayCount +
        '" />' +
        '<span class="hy-input__suffix">天</span></label></div>' +
        '</div>' +
        '<div class="hy-modal__footer">' +
        '<button type="button" class="hy-btn hy-btn--ghost" data-thr-diet-date-close>取消</button>' +
        '<button type="button" class="hy-btn hy-btn--primary" data-thr-diet-date-ok>确定</button>' +
        '</div></div>'
      if (global.HyWidgets && global.HyWidgets.autoMount) {
        global.HyWidgets.autoMount(box)
      }
    }

    function readStart() {
      return global.HyWidgets && global.HyWidgets.getValue
        ? global.HyWidgets.getValue('thr-diet-date-start')
        : startKey
    }
    function readEnd() {
      return global.HyWidgets && global.HyWidgets.getValue
        ? global.HyWidgets.getValue('thr-diet-date-end')
        : endKey
    }
    function readDays() {
      var el = document.getElementById('thr-diet-date-days')
      return Number(el && el.value) || 1
    }

    function close() {
      box.hidden = true
      box.innerHTML = ''
    }

    function applyPlan(start, days) {
      var n = Math.max(1, Math.min(30, Number(days) || 1))
      var keep = state.dietDays.map(function (d) {
        return d.lines || []
      })
      initDietPlan(n, start)
      for (var i = 0; i < state.dietDays.length && i < keep.length; i++) {
        state.dietDays[i].lines = keep[i]
      }
      state.draftLines = (state.dietDays[0].lines || []).slice()
      toast('已调整为 ' + n + ' 天方案')
      close()
      if (rerender) rerender()
    }

    paint()
    box.onclick = function (e) {
      if (e.target === box || e.target.closest('[data-thr-diet-date-close]')) {
        close()
        return
      }
      if (e.target.closest('[data-thr-diet-date-ok]')) {
        var s = readStart()
        var n = readDays()
        if (!s) {
          toast('请选择开始日期', 'warning')
          return
        }
        applyPlan(s, n)
      }
    }
    box.onchange = function (e) {
      if (lock) return
      var hitDate =
        e.target.id === 'thr-diet-date-start' ||
        e.target.id === 'thr-diet-date-end' ||
        (e.target.closest &&
          (e.target.closest('#thr-diet-date-start') ||
            e.target.closest('#thr-diet-date-end')))
      if (!hitDate) return
      lock = true
      try {
        var s = readStart()
        var en = readEnd()
        if (!s || !en) return
        if (new Date(en) < new Date(s)) {
          en = s
          if (global.HyWidgets && global.HyWidgets.setValue) {
            global.HyWidgets.setValue('thr-diet-date-end', en)
          }
        }
        var n = daysBetween(s, en)
        if (n > 30) {
          n = 30
          en = addDaysIso(s, n)
          if (global.HyWidgets && global.HyWidgets.setValue) {
            global.HyWidgets.setValue('thr-diet-date-end', en)
          }
        }
        var daysEl = document.getElementById('thr-diet-date-days')
        if (daysEl) daysEl.value = String(n)
      } finally {
        lock = false
      }
    }
    box.oninput = function (e) {
      if (lock) return
      if (e.target && e.target.id === 'thr-diet-date-days') {
        lock = true
        try {
          var s = readStart()
          var n = Math.max(1, Math.min(30, Number(e.target.value) || 1))
          e.target.value = String(n)
          if (s && global.HyWidgets && global.HyWidgets.setValue) {
            global.HyWidgets.setValue('thr-diet-date-end', addDaysIso(s, n))
          }
        } finally {
          lock = false
        }
      }
    }
  }

  function addDietDishLine(dishId) {
    var dish = global.TherapyMock.getDietDishById(dishId)
    if (!dish) return
    var defaultMeal =
      (dish.mealTags && dish.mealTags[0]) || state.deliverMeal || '早餐'
    state.draftLines.push({
      dishId: dish.id,
      meal: defaultMeal,
      qty: 1,
      unit: dish.unit || '份',
    })
  }

  function submitSetting(patient, rerender) {
    syncSettingsInputsFromDom()
    syncDraftTargetsFromDom()
    var d = state.draftTargets || {}
    var r =
      state.calcResult ||
      global.TherapyMock.calcNutritionSetting(state.formulaTab, settingsCalcOpts(patient))
    var enteralRatio = (Number(state.enteralRatio) || 0) / 100
    if (enteralRatio <= 0) enteralRatio = 0.2
    function scale(v, fallback) {
      var n = Number(v)
      if (isNaN(n)) n = fallback
      return Math.round(n * enteralRatio * 100) / 100
    }
    global.TherapyMock.addSetting(patient.id, {
      id: global.TherapyMock.nextSettingId(),
      formula: state.formulaTab,
      energy: d.energy,
      protein: d.protein,
      fat: d.fat,
      carb: d.carb,
      creator: (global.HySession && global.HySession.userName) || '演示',
      createdAt: nowStr(),
      startAt: nowStr(),
      endAt: '',
      status: '生效中',
      weightMode: state.weightMode,
      params: {
        beeMethod: state.beeMethod,
        burnMethod: state.burnMethod,
        activity: state.activityLabel,
        activityFactor: state.activityFactor,
        stressFactor: state.stressFactor,
        disease: state.diseaseOption,
        popType: state.popType,
        deviation: state.deviation,
        dietRatio: state.dietRatio,
        enteralRatio: state.enteralRatio,
        parenteralRatio: state.parenteralRatio,
        pnKcal: state.pnKcal,
        tbsa: state.tbsa,
        pbd: state.pbd,
        bee: r.bee || 0,
        note: r.note || '',
        diseaseLabel: global.TherapyMock.getDiseaseNutrientRanges(patientDiseaseText(patient))
          .diseaseLabel,
      },
      targets: global.TherapyMock.clone(d),
      enteralTargets: {
        energy: scale(d.energy, 0),
        protein: scale(d.protein, 0),
        fat: scale(d.fat, 0),
        carb: scale(d.carb, 0),
        na: scale(d.na, 1500),
        k: scale(d.k, 2000),
        ca: scale(d.ca, 800),
        mg: scale(d.mg, 330),
        p: scale(d.p, 720),
        cl: scale(d.cl, 2300),
        fe: scale(d.fe, 12),
        zn: scale(d.zn, 8.5),
        cu: scale(d.cu, 0.8),
        mn: scale(d.mn, 4),
        i: scale(d.i, 120),
      },
    })
    toast('营养设定已提交并生效')
    state.mode = 'list'
    state.calcResult = null
    state.draftTargets = null
    if (rerender) rerender()
  }

  function bind(root, patient, rerender) {
    if (!root) return
    if (global.HyWidgets && global.HyWidgets.autoMount) {
      global.HyWidgets.autoMount(root)
    }

    root.addEventListener('click', function (e) {
      var t
      if ((t = e.target.closest('[data-thr-toast]'))) {
        toast(t.getAttribute('data-thr-toast'), 'info')
        return
      }
      if ((t = e.target.closest('[data-thr-go]'))) {
        var go = t.getAttribute('data-thr-go')
        if (go === 'list') {
          requestLeaveForm(function () {
            rerender()
          })
          return
        }
        if (go === 'settings-form') {
          openSettingsAdd(patient)
        }
        rerender()
        return
      }
      if (e.target.closest('[data-thr-open-settings]')) {
        openSettingsModal(patient, rerender)
        return
      }
      if (e.target.closest('[data-thr-settings-back]')) {
        if (state.settingsReadonly) {
          resetToList()
          rerender()
          return
        }
        requestLeaveForm(function () {
          rerender()
        })
        return
      }
      if ((t = e.target.closest('[data-thr-open-menu]'))) {
        var mid = t.getAttribute('data-thr-open-menu')
        var menu = document.getElementById(mid === 'long' ? 'thr-long-menu' : 'thr-temp-menu')
        var other = document.getElementById(mid === 'long' ? 'thr-temp-menu' : 'thr-long-menu')
        if (other) other.hidden = true
        if (menu) menu.hidden = !menu.hidden
        return
      }
      if ((t = e.target.closest('[data-thr-open-order]'))) {
        var cat = t.getAttribute('data-thr-open-order')
        var otype = t.getAttribute('data-thr-order-type') || '临嘱'
        var m1 = document.getElementById('thr-temp-menu')
        var m2 = document.getElementById('thr-long-menu')
        if (m1) m1.hidden = true
        if (m2) m2.hidden = true
        if (cat === '膳食' && otype === '长嘱') {
          toast('长嘱不支持膳食', 'warning')
          return
        }
        if (cat !== '肠内' && cat !== '膳食' && cat !== '肠外') {
          toast(cat + '开嘱界面后续补充', 'info')
          return
        }
        state.mode = 'order'
        state.orderCategory = cat
        state.orderType = otype
        state.editingOrderId = ''
        state.draftLines = []
        state.selectedProductId = ''
        state.prepForm = '液'
        state.recommendOpen = cat === '肠外' || cat === '肠内'
        if (cat === '膳食') {
          state.dietCatalogTab = '膳食'
          initDietPlan(state.dietDayCount || 7)
        } else {
          state.dietDays = []
        }
        rerender()
        return
      }
      if ((t = e.target.closest('[data-thr-filter]'))) {
        state.mode = 'list'
        state.orderFilter = t.getAttribute('data-thr-filter') || 'all'
        rerender()
        return
      }
      if ((t = e.target.closest('[data-thr-history]'))) {
        openHistoryOrderModal(patient, rerender)
        return
      }
      if ((t = e.target.closest('[data-thr-back-list]'))) {
        if (state.mode === 'order' || state.mode === 'settings-form') {
          requestLeaveForm(function () {
            rerender()
          })
          return
        }
        state.mode = 'list'
        state.detailOrderId = ''
        state.detailTab = 'info'
        rerender()
        return
      }
      if ((t = e.target.closest('[data-thr-detail-tab]'))) {
        state.detailTab = t.getAttribute('data-thr-detail-tab') || 'info'
        rerender()
        return
      }
      if ((t = e.target.closest('[data-thr-sign]'))) {
        global.TherapyMock.updateOrder(patient.id, t.getAttribute('data-thr-sign'), {
          signed: true,
        })
        toast('签名成功')
        rerender()
        return
      }
      if ((t = e.target.closest('[data-thr-void]'))) {
        var voidId = t.getAttribute('data-thr-void')
        var doVoid = function () {
          global.TherapyMock.updateOrder(patient.id, voidId, { status: '已作废' })
          toast('已作废')
          rerender()
        }
        if (global.HyWidgets && global.HyWidgets.confirmDanger) {
          global.HyWidgets.confirmDanger('作废', '该医嘱', doVoid)
        } else if (confirm('确定作废该医嘱吗？')) {
          doVoid()
        }
        return
      }
      if ((t = e.target.closest('[data-thr-stop]'))) {
        var stopId = t.getAttribute('data-thr-stop')
        var doStop = function () {
          global.TherapyMock.updateOrder(patient.id, stopId, {
            status: '已停止',
            stopAt: nowStr(),
          })
          toast('已停止')
          rerender()
        }
        if (global.HyWidgets && global.HyWidgets.confirmDanger) {
          global.HyWidgets.confirmDanger({
            action: '停止',
            message: '确定停止该医嘱吗？停止后将记录停用时间。',
            okText: '确认停止',
            onConfirm: doStop,
          })
        } else if (confirm('确定停止该医嘱吗？')) {
          doStop()
        }
        return
      }
      if ((t = e.target.closest('[data-thr-edit]'))) {
        if (!loadOrderForEdit(patient.id, t.getAttribute('data-thr-edit'), false)) {
          toast('未找到该医嘱', 'warning')
          return
        }
        toast('已打开暂存医嘱')
        rerender()
        return
      }
      if ((t = e.target.closest('[data-thr-reopen]'))) {
        if (!loadOrderForEdit(patient.id, t.getAttribute('data-thr-reopen'), true)) {
          toast('未找到该医嘱', 'warning')
          return
        }
        toast('已载入重开')
        rerender()
        return
      }
      if ((t = e.target.closest('[data-thr-copy-as]'))) {
        var copyType = t.getAttribute('data-thr-copy-as') || '临嘱'
        var copyId = t.getAttribute('data-thr-copy-id') || ''
        var copied = copyOrderAsType(patient.id, copyId, copyType)
        if (!copied.ok) {
          if (copied.reason === 'diet-long') toast('长嘱不支持膳食', 'warning')
          else if (copied.reason === 'unsupported') toast('该分类暂不支持复制开嘱', 'info')
          else toast('未找到该医嘱', 'warning')
          return
        }
        toast('已复制为' + (copyType === '长嘱' ? '长嘱' : '临嘱'))
        rerender()
        return
      }
      if ((t = e.target.closest('[data-thr-detail]'))) {
        openOrderDetail(t.getAttribute('data-thr-detail'))
        rerender()
        return
      }
      if ((t = e.target.closest('[data-thr-print]'))) {
        toast('已发送打印（原型演示）', 'info')
        return
      }
      if (e.target.closest('[data-thr-analysis-list]')) {
        openAnalysisModal(patient, { fromOrder: false })
        return
      }
      if ((t = e.target.closest('[data-thr-setting-stop]'))) {
        var stopSettingId = t.getAttribute('data-thr-setting-stop')
        global.HyWidgets.confirmDanger('停止', '该营养设定', function () {
          global.TherapyMock.stopSetting(patient.id, stopSettingId)
          toast('已停止')
          rerender()
        })
        return
      }
      if ((t = e.target.closest('[data-thr-setting-void]'))) {
        var voidSettingId = t.getAttribute('data-thr-setting-void')
        global.HyWidgets.confirmDanger('作废', '该营养设定', function () {
          global.TherapyMock.voidSetting(patient.id, voidSettingId)
          toast('已作废')
          rerender()
        })
        return
      }
      if ((t = e.target.closest('[data-thr-setting-view]'))) {
        if (openSettingsView(patient, t.getAttribute('data-thr-setting-view'))) {
          var modal = document.getElementById('thr-settings-modal')
          if (modal) modal.hidden = true
          rerender()
        }
        return
      }
      if ((t = e.target.closest('[data-thr-formula]'))) {
        if (state.settingsReadonly) return
        syncSettingsInputsFromDom()
        state.formulaTab = t.getAttribute('data-thr-formula')
        state.weightMode = 'actual'
        if (state.formulaTab === '烧伤公式' && state.pbd > 14) state.burnMethod = 'ratio'
        if (state.formulaTab === '烧伤公式' && state.pbd <= 14) state.burnMethod = 'Toronto'
        refreshSettingsDraft(patient)
        rerender()
        return
      }
      if ((t = e.target.closest('[data-thr-calc]'))) {
        if (state.settingsReadonly) return
        syncSettingsInputsFromDom()
        var calcMode = t.getAttribute('data-thr-calc')
        if (calcMode === 'actual' || calcMode === 'ideal') {
          state.weightMode = calcMode
        }
        refreshSettingsDraft(patient)
        rerender()
        return
      }
      if (e.target.closest('[data-thr-setting-submit]')) {
        if (state.settingsReadonly) return
        submitSetting(patient, rerender)
        return
      }
      if (e.target.closest('[data-thr-toggle-recommend]')) {
        state.recommendOpen = !state.recommendOpen
        rerender()
        return
      }
      if ((t = e.target.closest('[data-thr-diet-tab]'))) {
        state.dietCatalogTab = t.getAttribute('data-thr-diet-tab') || '膳食'
        rerender()
        return
      }
      if (e.target.closest('[data-thr-diet-more-filter]')) {
        syncDietFiltersFromDom()
        state.dietFilterMore = !state.dietFilterMore
        rerender()
        return
      }
      if (e.target.closest('[data-thr-diet-search]')) {
        syncDietFiltersFromDom()
        rerender()
        return
      }
      if ((t = e.target.closest('[data-thr-diet-day]'))) {
        switchDietDay(Number(t.getAttribute('data-thr-diet-day')))
        rerender()
        return
      }
      if ((t = e.target.closest('[data-thr-diet-add]'))) {
        addDietDishLine(t.getAttribute('data-thr-diet-add'))
        rerender()
        return
      }
      if ((t = e.target.closest('[data-thr-diet-remove]'))) {
        var dietRemoveIdx = Number(t.getAttribute('data-thr-diet-remove'))
        global.HyWidgets.confirmDanger('删除', '该菜品', function () {
          state.draftLines.splice(dietRemoveIdx, 1)
          rerender()
        })
        return
      }
      if (e.target.closest('[data-thr-diet-adjust-date]')) {
        openDietDateModal(rerender)
        return
      }
      if ((t = e.target.closest('[data-thr-add-prod]'))) {
        addProductLine(t.getAttribute('data-thr-add-prod'))
        rerender()
        return
      }
      if ((t = e.target.closest('[data-thr-remove-line]'))) {
        var removeLineIdx = Number(t.getAttribute('data-thr-remove-line'))
        global.HyWidgets.confirmDanger('移除', '该行', function () {
          state.draftLines.splice(removeLineIdx, 1)
          rerender()
        })
        return
      }
      if (e.target.closest('[data-thr-search-prod]')) {
        openOrderProdSearchPanel(document.getElementById('thr-prod-kw'), rerender)
        return
      }
      if (e.target.closest('[data-thr-open-tpl]')) {
        openTplModal(rerender)
        return
      }
      if (e.target.closest('[data-thr-save-tpl]')) {
        openSaveOrderTpl(rerender)
        return
      }
      if (e.target.closest('[data-thr-open-analysis]')) {
        openAnalysisModal(patient, { fromOrder: true })
        return
      }
      if (e.target.closest('[data-thr-draft]')) {
        saveDraftOrder(patient, rerender)
        return
      }
      if ((t = e.target.closest('[data-thr-submit]'))) {
        submitOrder(patient, t.getAttribute('data-thr-submit') === '1', rerender)
        return
      }
    })

    root.addEventListener('change', function (e) {
      if (
        e.target.id === 'thr-order-type-filter' ||
        (e.target.closest && e.target.closest('#thr-order-type-filter'))
      ) {
        state.orderTypeFilter = selectVal('thr-order-type-filter', 'all') || 'all'
        rerender()
        return
      }
      if (
        e.target.id === 'thr-order-cat-filter' ||
        (e.target.closest && e.target.closest('#thr-order-cat-filter'))
      ) {
        state.orderCatGroup = selectVal('thr-order-cat-filter', 'all') || 'all'
        rerender()
        return
      }
      if (
        e.target.id === 'thr-order-status-filter' ||
        (e.target.closest && e.target.closest('#thr-order-status-filter'))
      ) {
        state.orderStatusFilter = selectVal('thr-order-status-filter', 'all') || 'all'
        rerender()
        return
      }
      if (e.target.matches('[data-thr-urgent]') || e.target.id === 'thr-urgent') {
        state.urgent = !!e.target.checked
        return
      }
      if (e.target.id === 'thr-order-dept' || (e.target.closest && e.target.closest('#thr-order-dept'))) {
        state.orderDept = selectVal('thr-order-dept', state.orderDept)
        return
      }
      if (e.target.id === 'thr-deliver-meal' || (e.target.closest && e.target.closest('#thr-deliver-meal'))) {
        state.deliverMeal = selectVal('thr-deliver-meal', state.deliverMeal)
        return
      }
      if (e.target.id === 'thr-prep-form' || (e.target.closest && e.target.closest('#thr-prep-form'))) {
        state.prepForm = selectVal('thr-prep-form', state.prepForm || '液')
        return
      }
      if (state.mode === 'settings-form' && state.settingsReadonly) return
      if (
        state.mode === 'settings-form' &&
        (e.target.id === 'thr-bee-method' ||
          e.target.id === 'thr-burn-method' ||
          e.target.id === 'thr-dris-physio' ||
          e.target.id === 'thr-activity' ||
          e.target.id === 'thr-activity-factor' ||
          e.target.id === 'thr-stress' ||
          e.target.id === 'thr-disease' ||
          e.target.id === 'thr-pop-type' ||
          e.target.id === 'thr-sex' ||
          e.target.id === 'thr-birth' ||
          e.target.id === 'thr-height' ||
          e.target.id === 'thr-weight' ||
          e.target.id === 'thr-tbsa' ||
          e.target.id === 'thr-pbd' ||
          e.target.id === 'thr-prior-kcal' ||
          e.target.id === 'thr-temp' ||
          e.target.id === 'thr-thumb-kcal' ||
          e.target.id === 'thr-deviation' ||
          e.target.id === 'thr-diet-ratio' ||
          e.target.id === 'thr-enteral-ratio' ||
          e.target.id === 'thr-parenteral-ratio' ||
          e.target.id === 'thr-pn-kcal' ||
          (e.target.closest &&
            e.target.closest(
              '#thr-bee-method,#thr-burn-method,#thr-dris-physio,#thr-activity,#thr-disease,#thr-pop-type,#thr-sex',
            )))
      ) {
        var prevActivity = state.activityLabel
        var prevDisease = state.diseaseOption
        var calcAffecting =
          e.target.id === 'thr-bee-method' ||
          e.target.id === 'thr-burn-method' ||
          e.target.id === 'thr-dris-physio' ||
          e.target.id === 'thr-activity' ||
          e.target.id === 'thr-activity-factor' ||
          e.target.id === 'thr-stress' ||
          e.target.id === 'thr-disease' ||
          e.target.id === 'thr-sex' ||
          e.target.id === 'thr-birth' ||
          e.target.id === 'thr-height' ||
          e.target.id === 'thr-weight' ||
          e.target.id === 'thr-tbsa' ||
          e.target.id === 'thr-pbd' ||
          e.target.id === 'thr-prior-kcal' ||
          e.target.id === 'thr-temp' ||
          e.target.id === 'thr-thumb-kcal' ||
          (e.target.closest &&
            e.target.closest(
              '#thr-bee-method,#thr-burn-method,#thr-dris-physio,#thr-activity,#thr-disease,#thr-sex',
            ))
        syncSettingsInputsFromDom()
        if (state.activityLabel !== prevActivity) {
          state.activityFactor = global.TherapyMock.palByActivity(state.activityLabel)
        }
        if (state.diseaseOption !== prevDisease) {
          state.stressFactor = global.TherapyMock.stressByDisease(state.diseaseOption)
        }
        if (calcAffecting) {
          state.weightMode = 'actual'
          refreshSettingsDraft(patient)
        }
        rerender()
        return
      }
      if (state.mode === 'settings-form' && e.target.getAttribute('data-thr-nutrient')) {
        var nKey = e.target.getAttribute('data-thr-nutrient')
        if (MACRO_SYNC_KEYS.indexOf(nKey) >= 0) {
          applyMacroEdit(nKey, patient)
          rerender()
        } else {
          syncDraftTargetsFromDom()
        }
        return
      }
      var fieldEl = e.target.closest
        ? e.target.closest('[data-thr-line-field]')
        : null
      if (!fieldEl && e.target.getAttribute) {
        fieldEl = e.target.getAttribute('data-thr-line-field') != null ? e.target : null
      }
      if (fieldEl) {
        var idx = fieldEl.getAttribute('data-idx')
        var field = fieldEl.getAttribute('data-thr-line-field')
        var line = state.draftLines[Number(idx)]
        if (!line || field == null) return
        var val =
          fieldEl._hyGet
            ? fieldEl._hyGet()
            : fieldEl.value != null
              ? fieldEl.value
              : fieldEl.getAttribute('data-value')
        line[field] = val
        if (
          field === 'qty' ||
          field === 'freq' ||
          field === 'days' ||
          ((field === 'dose' || field === 'liquid') && isEnteralOrderCat(state.orderCategory))
        ) {
          if (
            isEnteralOrderCat(state.orderCategory) &&
            (field === 'qty' || field === 'freq' || field === 'dose' || field === 'liquid')
          ) {
            var cp = global.TherapyMock.getProductById(line.productId)
            var meta = global.TherapyMock.calcCompoundMeta(cp, line)
            line.days = meta.availableDays
          }
          rerender()
        }
        return
      }
      var dietField = e.target.closest
        ? e.target.closest('[data-thr-diet-field]')
        : null
      if (!dietField && e.target.getAttribute && e.target.getAttribute('data-thr-diet-field') != null) {
        dietField = e.target
      }
      if (dietField) {
        var di = Number(dietField.getAttribute('data-idx'))
        var df = dietField.getAttribute('data-thr-diet-field')
        var dline = state.draftLines[di]
        if (!dline || !df) return
        var dv =
          dietField._hyGet
            ? dietField._hyGet()
            : dietField.value != null
              ? dietField.value
              : dietField.getAttribute('data-value')
        if (df === 'qty') dline.qty = Number(dv) || 1
        else dline[df] = dv
        rerender()
        return
      }
      if (
        (e.target.id && String(e.target.id).indexOf('thr-diet-f-') === 0) ||
        (e.target.closest && e.target.closest('[id^="thr-diet-f-"]'))
      ) {
        syncDietFiltersFromDom()
        rerender()
        return
      }
      if (e.target.matches('[data-thr-meal]')) {
        var i = Number(e.target.getAttribute('data-thr-meal'))
        var line2 = state.draftLines[i]
        if (!line2) return
        var meal = e.target.value
        line2.meals = line2.meals || []
        if (e.target.checked) {
          if (line2.meals.indexOf(meal) < 0) line2.meals.push(meal)
        } else {
          line2.meals = line2.meals.filter(function (m) {
            return m !== meal
          })
        }
      }
    })

    root.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' && e.target && e.target.id === 'thr-prod-kw') {
        e.preventDefault()
        openOrderProdSearchPanel(e.target, rerender)
      }
    })

    if (!document._thrProdSearchDocBound) {
      document._thrProdSearchDocBound = true
      document.addEventListener('mousedown', function (e) {
        var pn = document.querySelector('.thr-prod-search-panel')
        if (!pn) return
        if (pn.contains(e.target)) return
        if (
          e.target &&
          (e.target.id === 'thr-prod-kw' || e.target.closest('[data-thr-search-prod]'))
        ) {
          return
        }
        closeOrderProdSearchPanel()
      })
    }

    root.addEventListener('input', function (e) {
      if (e.target.id === 'thr-prod-kw') {
        if (_prodSearchDebounce) clearTimeout(_prodSearchDebounce)
        var el = e.target
        _prodSearchDebounce = setTimeout(function () {
          openOrderProdSearchPanel(el, rerender)
        }, 280)
        return
      }
      if (e.target.id === 'thr-rec-kw') {
        var list = document.getElementById('thr-rec-list')
        if (list) {
          list.innerHTML = renderRecommendCards(
            e.target.value,
            state.orderCategory === '肠外'
              ? '肠外'
              : isEnteralOrderCat(state.orderCategory)
                ? '肠内'
                : '',
          )
        }
      }
      if (
        state.mode === 'settings-form' &&
        !state.settingsReadonly &&
        e.target.getAttribute('data-thr-nutrient')
      ) {
        var key = e.target.getAttribute('data-thr-nutrient')
        if (MACRO_SYNC_KEYS.indexOf(key) < 0) {
          syncDraftTargetsFromDom()
          return
        }
        applyMacroEdit(key, patient)
        paintMacroInputsFromDraft()
      }
    })
  }

  global.PatientTherapyUI = {
    render: render,
    bind: bind,
    resetToList: resetToList,
    getMode: getMode,
    isFormEditing: isFormEditing,
    requestLeaveForm: requestLeaveForm,
    /** 营养分析弹框（开嘱 / 食谱等可注入 override） */
    openNutrientAnalysis: openAnalysisModal,
    renderNutriCompareBlock: renderNutriCompareBlock,
  }
})(window)
