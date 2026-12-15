/**
 * 会诊 · Mock 数据
 * 院方会诊任务 / 患者会诊记录 / 公共·个人模板
 */
;(function (global) {
  var recSeq = 2
  var tplSeq = 4

  var CONSULT_CATEGORIES = ['营养风险', '肠内营养', '肠外营养', '肿瘤营养', '个人常用']

  var templates = [
    {
      id: 'ct1',
      scope: 'public',
      category: '营养风险',
      name: '营养风险会诊意见',
      desc: '筛查阳性常规会诊回复',
      content:
        '【会诊意见】\n患者存在营养风险，建议营养科介入评估。\n1. 完善营养评估与实验室指标；\n2. 评估肠内营养指征，必要时启动营养支持；\n3. 监测体重、白蛋白及摄入量，3 日内复评。',
    },
    {
      id: 'ct2',
      scope: 'public',
      category: '肠内营养',
      name: '肠内营养启动建议',
      desc: '建议启动 EN 的会诊模板',
      content:
        '【会诊意见】\n结合病史与筛评结果，建议启动肠内营养支持：\n1. 首选口服营养补充（ONS），不足部分经管饲补充；\n2. 能量与蛋白按现行营养设定目标执行，耐受良好后逐步加量；\n3. 观察腹胀、腹泻、胃储留等并发症，及时调整输注速度。',
    },
    {
      id: 'ct3',
      scope: 'public',
      category: '肿瘤营养',
      name: '肿瘤患者营养会诊',
      desc: '肿瘤科常见会诊回复',
      content:
        '【会诊意见】\n肿瘤患者营养状况欠佳，建议：\n1. 完成 PG-SGA / GLIM 评估并明确营养不良程度；\n2. 优先口服营养补充，必要时联合肠内营养；\n3. 与主诊沟通治疗期营养目标，关注恶液质风险。',
    },
    {
      id: 'ct4',
      scope: 'public',
      category: '肠外营养',
      name: '肠外营养指征评估',
      desc: '胃肠功能障碍时 PN 建议',
      content:
        '【会诊意见】\n患者短期内无法经口/肠内满足营养需求，建议评估肠外营养指征：\n1. 完善肝肾功能、血脂与电解质；\n2. 如符合指征，按营养设定配制 TNA，注意输注通路管理；\n3. 条件允许时尽早过渡至肠内营养。',
    },
    {
      id: 'ct5',
      scope: 'personal',
      category: '个人常用',
      name: '我的风险会诊简记',
      desc: '个人快速回复模板',
      content:
        '【会诊意见】\n营养风险阳性，建议营养干预。已阅筛评与检验，拟完善评估并制定营养方案。请临床配合监测摄入与体重。',
    },
    {
      id: 'ct6',
      scope: 'personal',
      category: '个人常用',
      name: '我的 EN 启动意见',
      desc: '个人肠内启动模板',
      content:
        '【会诊意见】\n建议启动肠内营养，按设定能量蛋白目标执行。先半量观察耐受，无不适后加至目标量。',
    },
  ]

  /** patientId → records[] */
  var recordsByPatient = {
    p1: [
      {
        id: 'cr1',
        taskId: 'c9',
        consultTime: '2026-11-08 10:30:00',
        operator: '李营养',
        dept: '营养科',
        content:
          '【会诊意见】\nNRS2002 提示存在营养风险。建议完善评估并启动口服营养补充，必要时肠内支持。已同步营养设定方案。',
        signed: true,
        status: '已会诊',
        source: '本系统',
        synced: true,
      },
    ],
    p3: [
      {
        id: 'cr2',
        taskId: 'c8',
        consultTime: '2026-12-01 15:20:00',
        operator: '李营养',
        dept: '营养科',
        content:
          '【会诊意见】\nICU 患者重度营养不良风险，建议肠外+肠内联合支持，严密监测胃储留与电解质。',
        signed: true,
        status: '已会诊',
        source: '本系统',
        synced: true,
      },
    ],
  }

  /**
   * 会诊任务（对接院方会诊单）
   * status: pending | done | void
   */
  var DEFAULT_SUMMARY =
    '患者近 2 月余感乏力、面色苍白，活动后心悸 1 周。平素食欲差、进食量少，偏食，铁摄入不足；月经量偏多。查体结膜苍白，腹软，肝脾肋下未及。请协助指导营养治疗。'

  var tasks = [
    {
      id: 'c1',
      patientId: 'p1',
      hisApplyId: 'HIS-C-20261208001',
      reqDate: '2026-12-08 09:12:00',
      status: 'pending',
      consultType: '普通会诊',
      invitedDept: '营养科',
      reqDept: '内分泌科',
      reqDoctor: '陈医生',
      purpose: '筛查阳性，请营养科评估是否需要营养支持',
      caseSummary:
        '2 型糖尿病入院，近 3 月体重下降，食欲减退，NRS2002 筛查阳性。请贵科协助评估营养风险并指导营养治疗。',
      hospitalTag: '',
      assessSummary: '待评估',
      starred: true,
    },
    {
      id: 'c2',
      patientId: 'p3',
      hisApplyId: 'HIS-C-20261208002',
      reqDate: '2026-12-08 08:40:00',
      status: 'pending',
      consultType: '紧急会诊',
      invitedDept: '营养科',
      reqDept: 'ICU',
      reqDoctor: '刘医生',
      purpose: '脓毒症患者营养支持方案调整',
      caseSummary:
        '脓毒症、呼吸衰竭，目前 PN+EN 联合支持，胃储留偏多，请评估营养方案并协助调整。',
      hospitalTag: 'ICU重点',
      assessSummary: '已评估 · 重度营养不良',
      starred: true,
    },
    {
      id: 'c3',
      patientId: 'p5',
      hisApplyId: 'HIS-C-20261207011',
      reqDate: '2026-12-07 16:22:00',
      status: 'pending',
      consultType: '普通会诊',
      invitedDept: '营养科',
      reqDept: '肿瘤科',
      reqDoctor: '周医生',
      purpose: '请贵科协助指导营养治疗',
      caseSummary: DEFAULT_SUMMARY,
      hospitalTag: '肿瘤',
      assessSummary: '24分 · 肿瘤患者主观整体评估 · 26/10/13',
      starred: false,
    },
    {
      id: 'c4',
      patientId: 'p6',
      hisApplyId: 'HIS-C-20261207008',
      reqDate: '2026-12-07 11:05:00',
      status: 'pending',
      consultType: '普通会诊',
      invitedDept: '营养科',
      reqDept: '肾内科',
      reqDoctor: '吴医生',
      purpose: '慢性肾病合并摄入不足，请评估膳食方案',
      caseSummary: '慢性肾病患者近期摄入明显不足，伴乏力，请协助制定膳食与营养支持方案。',
      hospitalTag: '',
      assessSummary: '-',
      starred: false,
    },
    {
      id: 'c5',
      patientId: 'p7',
      hisApplyId: 'HIS-C-20261206021',
      reqDate: '2026-12-06 14:18:00',
      status: 'pending',
      consultType: '普通会诊',
      invitedDept: '营养科',
      reqDept: '肿瘤科',
      reqDoctor: '赵医生',
      purpose: '放化疗期间体重下降，请营养干预',
      caseSummary: '放化疗期间体重持续下降，进食量约半量，请协助营养干预。',
      hospitalTag: '肿瘤科',
      assessSummary: 'PG-SGA · B 级',
      starred: false,
    },
    {
      id: 'c6',
      patientId: 'p4',
      hisApplyId: 'HIS-C-20261205004',
      reqDate: '2026-12-05 10:00:00',
      status: 'done',
      consultType: '普通会诊',
      invitedDept: '营养科',
      reqDept: '产科',
      reqDoctor: '孙医生',
      purpose: '孕期营养指导',
      caseSummary: '孕中期，进食不规律，请协助孕期营养指导。',
      hospitalTag: '',
      assessSummary: '孕期营养评估已完成',
      starred: false,
      doneTime: '2026-12-05 15:40:00',
      opinionSummary: '建议按孕期 DRIs 调整膳食，补充叶酸与铁剂。',
    },
    {
      id: 'c7',
      patientId: 'p8',
      hisApplyId: 'HIS-C-20261204019',
      reqDate: '2026-12-04 09:30:00',
      status: 'done',
      consultType: '普通会诊',
      invitedDept: '营养科',
      reqDept: '老年科',
      reqDoctor: '郑医生',
      purpose: '老年患者进食减少',
      caseSummary: '老年患者近期进食减少、乏力，请协助评估并指导营养支持。',
      hospitalTag: '',
      assessSummary: 'MNA · 营养不良风险',
      starred: true,
      doneTime: '2026-12-04 16:10:00',
      opinionSummary: '建议 ONS + 饮食指导，监测摄入量。',
    },
    {
      id: 'c8',
      patientId: 'p3',
      hisApplyId: 'HIS-C-20261201003',
      reqDate: '2026-12-01 11:00:00',
      status: 'done',
      consultType: '紧急会诊',
      invitedDept: '营养科',
      reqDept: 'ICU',
      reqDoctor: '刘医生',
      purpose: '重症营养支持启动',
      caseSummary: '重症患者需启动营养支持，请评估肠外/肠内指征并制定方案。',
      hospitalTag: 'ICU重点',
      assessSummary: '已评估',
      starred: true,
      doneTime: '2026-12-01 15:20:00',
      opinionSummary: '建议肠外+肠内联合支持。',
    },
    {
      id: 'c9',
      patientId: 'p1',
      hisApplyId: 'HIS-C-20261108002',
      reqDate: '2026-11-08 08:50:00',
      status: 'done',
      consultType: '普通会诊',
      invitedDept: '营养科',
      reqDept: '内分泌科',
      reqDoctor: '陈医生',
      purpose: '糖尿病合并营养风险',
      caseSummary: '糖尿病合并营养风险，筛查阳性，请营养科会诊评估。',
      hospitalTag: '',
      assessSummary: '待评估',
      starred: true,
      doneTime: '2026-11-08 10:30:00',
      opinionSummary: '建议 ONS，完善评估。',
    },
    {
      id: 'c10',
      patientId: 'p2',
      hisApplyId: 'HIS-C-20261203007',
      reqDate: '2026-12-03 13:20:00',
      status: 'void',
      consultType: '普通会诊',
      invitedDept: '营养科',
      reqDept: '普外科',
      reqDoctor: '钱医生',
      purpose: '术后营养评估（已作废）',
      caseSummary: '术后营养评估申请（院方已作废）。',
      hospitalTag: '',
      assessSummary: 'PG-SGA 已评',
      starred: false,
    },
  ]

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj))
  }

  function nextRecNo() {
    recSeq += 1
    return 'cr' + recSeq
  }

  function nextTplNo() {
    tplSeq += 1
    return 'ct' + tplSeq
  }

  function getPatient(id) {
    return global.getInpatientById ? global.getInpatientById(id) : null
  }

  function assessText(task, patient) {
    if (task.assessSummary && task.assessSummary !== '-') return task.assessSummary
    if (patient && patient.assess && patient.assess !== '-') return patient.assess
    return '-'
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
      assessDisplay: assessText(task, p),
      patient: p.id ? p : null,
    })
  }

  function statusLabel(status) {
    if (status === 'done') return '已会诊'
    if (status === 'void') return '已作废'
    return '待会诊'
  }

  function getCategories() {
    return CONSULT_CATEGORIES.slice()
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

  function hasTemplateName(name, scope) {
    var n = String(name || '').trim()
    return templates.some(function (t) {
      return t.name === n && (!scope || t.scope === scope)
    })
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
    if (row.category && CONSULT_CATEGORIES.indexOf(row.category) < 0) {
      CONSULT_CATEGORIES.push(row.category)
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
        id: nextRecNo(),
        taskId: '',
        consultTime: '',
        operator: '演示',
        dept: '营养科',
        content: '',
        signed: false,
        status: '已会诊',
        source: '本系统',
        synced: false,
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

  function deleteRecord(patientId, recordId) {
    var list = recordsByPatient[patientId] || []
    var idx = list.findIndex(function (x) {
      return x.id === recordId
    })
    if (idx < 0) return false
    list.splice(idx, 1)
    return true
  }

  function getTasks(statusFilter) {
    var list = tasks
    if (statusFilter && statusFilter !== 'all') {
      list = tasks.filter(function (t) {
        return t.status === statusFilter
      })
    }
    return list.map(enrichTask)
  }

  function getTaskById(id) {
    var t = tasks.find(function (x) {
      return x.id === id
    })
    return t ? enrichTask(t) : null
  }

  function getPendingTaskForPatient(patientId) {
    var t = tasks.find(function (x) {
      return x.patientId === patientId && x.status === 'pending'
    })
    return t ? enrichTask(t) : null
  }

  function getTasksByPatient(patientId) {
    return tasks
      .filter(function (t) {
        return t.patientId === patientId && t.status !== 'void'
      })
      .map(enrichTask)
      .sort(function (a, b) {
        return String(b.reqDate || '').localeCompare(String(a.reqDate || ''))
      })
  }

  function getRecordByTaskId(patientId, taskId) {
    var list = recordsByPatient[patientId] || []
    var r = list.find(function (x) {
      return x.taskId === taskId
    })
    return r ? clone(r) : null
  }

  /**
   * 申请单工作状态（列表展示）
   * pending | draft | submitted
   */
  function getApplyStatus(task, patientId) {
    if (!task) return 'pending'
    if (task.status === 'done') return 'submitted'
    if (task.status === 'void') return 'void'
    var rec = getRecordByTaskId(patientId || task.patientId, task.id)
    if (rec && rec.draft) return 'draft'
    if (rec && !rec.draft) return 'submitted'
    return 'pending'
  }

  function applyStatusLabel(status) {
    if (status === 'draft') return '草稿'
    if (status === 'submitted') return '已提交'
    if (status === 'void') return '已作废'
    return '待会诊'
  }

  function toggleStar(taskId) {
    var t = tasks.find(function (x) {
      return x.id === taskId
    })
    if (!t) return null
    t.starred = !t.starred
    var p = getPatient(t.patientId)
    if (p) p.starred = t.starred
    return enrichTask(t)
  }

  function markTaskDone(taskId, opts) {
    opts = opts || {}
    var t = tasks.find(function (x) {
      return x.id === taskId
    })
    if (!t) return null
    t.status = 'done'
    t.doneTime = opts.consultTime || ''
    t.opinionSummary = String(opts.content || '')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 48)
    var p = getPatient(t.patientId)
    if (p) p.consult = '已完成'
    return enrichTask(t)
  }

  function countByStatus(status) {
    return tasks.filter(function (t) {
      return t.status === status
    }).length
  }

  function syncFromHis() {
    /* 原型：模拟从院方拉取后刷新 */
    return getTasks('all')
  }

  global.ConsultMock = {
    getCategories: getCategories,
    getTemplates: getTemplates,
    getTemplateById: getTemplateById,
    hasTemplateName: hasTemplateName,
    addTemplate: addTemplate,
    getRecords: getRecords,
    getRecordById: getRecordById,
    addRecord: addRecord,
    updateRecord: updateRecord,
    deleteRecord: deleteRecord,
    getTasks: getTasks,
    getTaskById: getTaskById,
    getPendingTaskForPatient: getPendingTaskForPatient,
    getTasksByPatient: getTasksByPatient,
    getRecordByTaskId: getRecordByTaskId,
    getApplyStatus: getApplyStatus,
    applyStatusLabel: applyStatusLabel,
    toggleStar: toggleStar,
    markTaskDone: markTaskDone,
    countByStatus: countByStatus,
    statusLabel: statusLabel,
    syncFromHis: syncFromHis,
    clone: clone,
    nextRecNo: nextRecNo,
  }
})(window)
