/**
 * 查房 · Mock 数据
 * 任务列表 / 患者查房记录 / 模板 / 便捷选项 / 查房计划 / 不良事件附件
 */
;(function (global) {
  var seq = 3
  var aeSeq = 2
  var tplSeq = 3

  var QUICK_OPTIONS = [
    { id: 'q1', label: '腹泻', enabled: true },
    { id: 'q2', label: '腹痛', enabled: true },
    { id: 'q3', label: '腹胀', enabled: true },
    { id: 'q4', label: '反流', enabled: true },
    { id: 'q5', label: '胃储留', enabled: true },
    { id: 'q6', label: '贫血', enabled: true },
    { id: 'q7', label: '吸入性肺炎', enabled: true },
    { id: 'q8', label: '胃出血', enabled: true },
    { id: 'q9', label: '水肿', enabled: true },
    { id: 'q10', label: '其它', enabled: true },
  ]

  var ROUND_CATEGORIES = ['肠内耐受', '肠外随访', '筛查随访', '并发症观察', '个人常用']

  var templates = [
    {
      id: 'rt1',
      scope: 'public',
      category: '肠内耐受',
      name: '肠内耐受随访',
      desc: '常规肠内营养耐受与并发症观察',
      content:
        '【查房记录】\n患者肠内营养耐受可，无腹泻、腹胀、反流。胃储留量正常。继续现行肠内方案，明日复评耐受情况。',
    },
    {
      id: 'rt2',
      scope: 'public',
      category: '筛查随访',
      name: '营养风险随访',
      desc: '筛查阳性患者随访模板',
      content:
        '【查房记录】\n成人营养风险筛查阳性，需营养治疗。已通知营养科介入。今日查房：饮食摄入约半量，建议继续监测体重与白蛋白。',
    },
    {
      id: 'rt4',
      scope: 'public',
      category: '肠内耐受',
      name: '肠内加量随访',
      desc: '耐受良好后逐步加量观察',
      content:
        '【查房记录】\n昨日耐受可，今日拟加量。观察腹胀、腹泻及胃储留。加量后 4 小时复评。',
    },
    {
      id: 'rt5',
      scope: 'public',
      category: '肠外随访',
      name: 'PN 常规随访',
      desc: '肠外营养输注与穿刺点观察',
      content:
        '【查房记录】\n肠外营养输注顺利，穿刺点无红肿渗液。电解质与肝功待复查。继续现行 PN 方案。',
    },
    {
      id: 'rt6',
      scope: 'public',
      category: '并发症观察',
      name: '腹泻腹胀观察',
      desc: '肠内相关消化道症状随访',
      content:
        '【查房记录】\n患者诉腹胀、腹泻。已减慢输注速度并评估渗透压。暂观察，必要时调整配方。',
    },
    {
      id: 'rt3',
      scope: 'personal',
      category: '个人常用',
      name: '我的肠外随访',
      desc: '个人常用 PN 随访',
      content:
        '【查房记录】\n肠外营养输注顺利，穿刺点无红肿渗液。电解质与肝功待复查。继续现行 PN 方案。',
    },
    {
      id: 'rt7',
      scope: 'personal',
      category: '个人常用',
      name: '我的耐受简记',
      desc: '个人快速记录模板',
      content: '【查房记录】\n耐受可。无特殊不适。继续现行方案。',
    },
  ]

  /** patientId → plan */
  var plans = {
    p1: {
      active: true,
      mode: 'interval',
      intervalDays: 1,
      nextDate: '2026-12-09',
      remark: '每 1 天查房',
    },
    p3: {
      active: true,
      mode: 'once',
      intervalDays: null,
      nextDate: '2026-12-08',
      remark: '指定下次查房',
    },
  }

  /** patientId → records[] */
  var recordsByPatient = {
    p1: [
      {
        id: 'rd1',
        roundTime: '2026-12-07 09:20:00',
        operator: '李营养',
        dept: '营养科',
        content:
          '【查房记录】\n肠内耐受可，无腹泻腹胀。白蛋白偏低，继续监测。已调整肠内加量方案。',
        quickOptions: ['腹胀'],
        signed: true,
        status: '完成',
        adverseEvents: [],
        source: '本系统',
      },
    ],
    p3: [
      {
        id: 'rd2',
        roundTime: '2026-12-06 16:40:00',
        operator: '李营养',
        dept: '营养科',
        content:
          '【查房记录】\nICU 患者 PN 输注中，观察胃储留偏多。已记录不良事件并调整输注速度。',
        quickOptions: ['胃储留', '其它'],
        signed: true,
        status: '完成',
        adverseEvents: [
          {
            id: 'ae1',
            title: '胃储留偏多',
            level: '一般',
            type: '肠内相关',
            desc: '胃储留量持续 >200ml，已减慢输注并抬高床头。',
            reportTime: '2026-12-06 16:45:00',
          },
        ],
        source: '本系统',
      },
    ],
  }

  /**
   * 查房任务
   * tab: today | history
   * status: pending | done | overdue | cancelled
   */
  var tasks = [
    {
      id: 't1',
      patientId: 'p1',
      taskDate: '2026-12-08',
      status: 'pending',
      overdue: false,
      hospitalTag: '',
      recentRx: '肠内长嘱·瑞代 500ml',
      lastRoundSummary: '2026-12-07 肠内耐受可，无腹泻腹胀',
      admitStatus: '住院中',
      source: '长期医嘱',
    },
    {
      id: 't2',
      patientId: 'p3',
      taskDate: '2026-12-08',
      status: 'pending',
      overdue: false,
      hospitalTag: 'ICU重点',
      recentRx: '肠外长嘱·TNA',
      lastRoundSummary: '2026-12-06 胃储留偏多，已调整输注',
      admitStatus: '住院中',
      source: '长期医嘱',
    },
    {
      id: 't3',
      patientId: 'p4',
      taskDate: '2026-12-08',
      status: 'pending',
      overdue: false,
      hospitalTag: '',
      recentRx: '膳食·少渣半流',
      lastRoundSummary: '-',
      admitStatus: '住院中',
      source: '手动新增',
    },
    {
      id: 't4',
      patientId: 'p5',
      taskDate: '2026-12-08',
      status: 'pending',
      overdue: false,
      hospitalTag: '',
      recentRx: '肠内配制·已签收',
      lastRoundSummary: '2026-12-05 耐受可，继续现行方案',
      admitStatus: '住院中',
      source: '配送签收',
    },
    {
      id: 't5',
      patientId: 'p6',
      taskDate: '2026-12-08',
      status: 'pending',
      overdue: false,
      hospitalTag: '',
      recentRx: '-',
      lastRoundSummary: '-',
      admitStatus: '住院中',
      source: '定期规则',
    },
    {
      id: 't6',
      patientId: 'p7',
      taskDate: '2026-12-08',
      status: 'pending',
      overdue: false,
      hospitalTag: '肿瘤科',
      recentRx: '肠内临嘱',
      lastRoundSummary: '2026-12-04 食欲差，饮食摄入约半量',
      admitStatus: '住院中',
      source: '定期规则',
    },
    {
      id: 't7',
      patientId: 'p2',
      taskDate: '2026-12-07',
      status: 'overdue',
      overdue: true,
      hospitalTag: '',
      recentRx: '膳食·少渣半流',
      lastRoundSummary: '-',
      admitStatus: '住院中',
      source: '定期规则',
    },
    {
      id: 't8',
      patientId: 'p8',
      taskDate: '2026-12-06',
      status: 'overdue',
      overdue: true,
      hospitalTag: '',
      recentRx: '肠内长嘱·已签收',
      lastRoundSummary: '2026-12-03 腹泻一次，已对症处理',
      admitStatus: '住院中',
      source: '配送签收',
    },
    {
      id: 't9',
      patientId: 'p1',
      taskDate: '2026-12-07',
      status: 'done',
      overdue: false,
      hospitalTag: '',
      recentRx: '肠内长嘱·瑞代 500ml',
      lastRoundSummary: '2026-12-07 肠内耐受可，无腹泻腹胀',
      admitStatus: '住院中',
      source: '长期医嘱',
      doneTime: '2026-12-07 09:20:00',
    },
  ]

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj))
  }

  function nextRoundNo() {
    seq += 1
    return 'rd' + seq
  }

  function nextAeNo() {
    aeSeq += 1
    return 'ae' + aeSeq
  }

  function nextTplNo() {
    tplSeq += 1
    return 'rt' + tplSeq
  }

  function nextTaskNo() {
    return 't' + (tasks.length + 1) + '_' + Date.now().toString(36)
  }

  function getPatient(id) {
    return global.getInpatientById ? global.getInpatientById(id) : null
  }

  function enrichTask(task) {
    var p = getPatient(task.patientId) || {}
    return Object.assign({}, task, {
      hospNo: p.hospNo || '-',
      name: p.name || '-',
      sex: p.sex || '',
      age: p.age,
      ageMonth: p.ageMonth,
      dept: p.dept || '-',
      ward: p.ward || '-',
      bed: p.bed || '-',
      patient: p.id ? p : null,
    })
  }

  function getQuickOptions() {
    return clone(QUICK_OPTIONS.filter(function (o) {
      return o.enabled !== false
    }))
  }

  function getAllQuickOptions() {
    return clone(QUICK_OPTIONS)
  }

  function setQuickOptions(list) {
    QUICK_OPTIONS.length = 0
    ;(list || []).forEach(function (o, i) {
      QUICK_OPTIONS.push({
        id: o.id || 'q_' + (i + 1),
        label: String(o.label || '').trim(),
        enabled: o.enabled !== false,
      })
    })
  }

  function getCategories() {
    return ROUND_CATEGORIES.slice()
  }

  function getTemplates(scope) {
    var list = templates
    if (scope === 'public' || scope === 'personal') {
      list = templates.filter(function (t) {
        return t.scope === scope
      })
    }
    return clone(list)
  }

  function getTemplateById(id) {
    var t = templates.find(function (x) {
      return x.id === id
    })
    return t ? clone(t) : null
  }

  function addTemplate(tpl) {
    var row = Object.assign(
      {
        id: nextTplNo(),
        scope: 'personal',
        category: '个人常用',
        name: '',
        desc: '',
        content: '',
      },
      tpl || {},
    )
    if (row.category && ROUND_CATEGORIES.indexOf(row.category) < 0) {
      ROUND_CATEGORIES.push(row.category)
    }
    templates.unshift(row)
    return clone(row)
  }

  function getRecords(patientId) {
    return clone(recordsByPatient[patientId] || [])
  }

  function getRecordById(patientId, recordId) {
    var list = recordsByPatient[patientId] || []
    var r = list.find(function (x) {
      return x.id === recordId
    })
    return r ? clone(r) : null
  }

  function addRecord(patientId, record) {
    if (!recordsByPatient[patientId]) recordsByPatient[patientId] = []
    var row = Object.assign(
      {
        id: nextRoundNo(),
        roundTime: '',
        operator: '演示',
        dept: '',
        content: '',
        quickOptions: [],
        signed: false,
        status: '完成',
        adverseEvents: [],
        source: '本系统',
        draft: false,
      },
      record || {},
    )
    recordsByPatient[patientId].unshift(row)
    return clone(row)
  }

  function updateRecord(patientId, recordId, patch) {
    var list = recordsByPatient[patientId] || []
    var r = list.find(function (x) {
      return x.id === recordId
    })
    if (!r) return null
    Object.assign(r, patch || {})
    return clone(r)
  }

  function getPlan(patientId) {
    return plans[patientId] ? clone(plans[patientId]) : null
  }

  function setPlan(patientId, plan) {
    if (!plan || plan.active === false) {
      delete plans[patientId]
      var p = getPatient(patientId)
      if (p) p.roundPlan = '-'
      return null
    }
    plans[patientId] = clone(plan)
    plans[patientId].active = true
    var patient = getPatient(patientId)
    if (patient) {
      if (plan.mode === 'interval' && plan.intervalDays) {
        patient.roundPlan = '每' + plan.intervalDays + '天查房'
      } else if (plan.nextDate) {
        patient.roundPlan = plan.nextDate
      } else {
        patient.roundPlan = '已设计划'
      }
    }
    return clone(plans[patientId])
  }

  function stopPlan(patientId) {
    return setPlan(patientId, null)
  }

  function isOverdueTask(t) {
    return t.status === 'overdue' || !!t.overdue
  }

  /** range: today | history | overdue | all */
  function getTasks(range) {
    var list = tasks.map(enrichTask).filter(function (t) {
      return t.status !== 'cancelled'
    })
    if (range === 'today') {
      return list.filter(function (t) {
        return t.taskDate === '2026-12-08' && !isOverdueTask(t)
      })
    }
    if (range === 'history') {
      return list.filter(function (t) {
        return t.taskDate < '2026-12-08' && !isOverdueTask(t)
      })
    }
    if (range === 'overdue') {
      return list.filter(isOverdueTask)
    }
    return list
  }

  function getTaskById(id) {
    var t = tasks.find(function (x) {
      return x.id === id
    })
    return t ? enrichTask(t) : null
  }

  function addTask(task) {
    var row = Object.assign(
      {
        id: nextTaskNo(),
        taskDate: '2026-12-08',
        status: 'pending',
        overdue: false,
        hospitalTag: '',
        recentRx: '-',
        lastRoundSummary: '-',
        admitStatus: '住院中',
        source: '手动新增',
      },
      task || {},
    )
    tasks.unshift(row)
    return enrichTask(row)
  }

  /**
   * 开具长期医嘱 / 营养制剂配送签收后 → 自动生成明日查房计划与任务（原型模拟）
   * @param {string} patientId
   * @param {'长期医嘱'|'配送签收'} source
   * @param {object} [extra]
   */
  function autoGenerateTomorrowPlan(patientId, source, extra) {
    var patient = getPatient(patientId)
    if (!patient) return null
    patient.roundPlan = '明日查房'
    var tomorrow = '2026-12-09'
    var existing = tasks.find(function (t) {
      return (
        t.patientId === patientId &&
        t.taskDate === tomorrow &&
        t.status !== 'cancelled'
      )
    })
    if (existing) {
      existing.source = source || existing.source
      return enrichTask(existing)
    }
    return addTask(
      Object.assign(
        {
          patientId: patientId,
          taskDate: tomorrow,
          source: source === '配送签收' ? '配送签收' : '长期医嘱',
          recentRx: (extra && extra.recentRx) || patient.treat || '-',
          lastRoundSummary: '-',
          admitStatus: '住院中',
        },
        extra || {},
      ),
    )
  }

  function cancelTask(id) {
    var t = tasks.find(function (x) {
      return x.id === id
    })
    if (!t) return null
    t.status = 'cancelled'
    return enrichTask(t)
  }

  function markTaskDone(patientId, summary) {
    tasks.forEach(function (t) {
      if (
        t.patientId === patientId &&
        (t.status === 'pending' || t.status === 'overdue') &&
        t.taskDate <= '2026-12-08'
      ) {
        t.status = 'done'
        t.overdue = false
        t.doneTime = summary && summary.roundTime
        if (summary && summary.content) {
          t.lastRoundSummary = String(summary.content).replace(/\s+/g, ' ').trim()
        }
      }
    })
  }

  function countToday() {
    return getTasks('today').length
  }

  function countHistory() {
    return getTasks('history').length
  }

  function countOverdue() {
    return getTasks('overdue').length
  }

  /** @deprecated 兼容旧调用 */
  function countTodayPending() {
    return getTasks('today').filter(function (t) {
      return t.status === 'pending'
    }).length
  }

  /** @deprecated 兼容旧调用 */
  function countHistoryOverdue() {
    return countOverdue()
  }

  global.RoundsMock = {
    clone: clone,
    nextRoundNo: nextRoundNo,
    nextAeNo: nextAeNo,
    nextTplNo: nextTplNo,
    getQuickOptions: getQuickOptions,
    getAllQuickOptions: getAllQuickOptions,
    setQuickOptions: setQuickOptions,
    getCategories: getCategories,
    getTemplates: getTemplates,
    getTemplateById: getTemplateById,
    addTemplate: addTemplate,
    getRecords: getRecords,
    getRecordById: getRecordById,
    addRecord: addRecord,
    updateRecord: updateRecord,
    getPlan: getPlan,
    setPlan: setPlan,
    stopPlan: stopPlan,
    getTasks: getTasks,
    getTaskById: getTaskById,
    addTask: addTask,
    autoGenerateTomorrowPlan: autoGenerateTomorrowPlan,
    cancelTask: cancelTask,
    markTaskDone: markTaskDone,
    countToday: countToday,
    countHistory: countHistory,
    countOverdue: countOverdue,
    countTodayPending: countTodayPending,
    countHistoryOverdue: countHistoryOverdue,
  }
})(window)
