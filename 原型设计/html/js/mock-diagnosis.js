/**
 * 营养诊断 mock：49 种 ICD 诊断库 + 模板 + 患者记录
 * 依据：需求文档/49种营养诊断完整清单（国家临床版2.0）
 */
;(function (global) {
  var CATEGORIES = [
    '营养风险与营养不良',
    '维生素缺乏',
    '矿物质缺乏',
    '综合及其他',
    '营养过度与后遗症',
  ]

  var DIAGNOSIS_DICT = [
    { code: 'R63.801', name: '营养风险', category: '营养风险与营养不良' },
    { code: 'E40.X00', name: '营养不良病[恶性营养不良病]', category: '营养风险与营养不良' },
    { code: 'E41.X00', name: '营养性消瘦', category: '营养风险与营养不良' },
    { code: 'E41.X01', name: '重度营养不良伴消瘦', category: '营养风险与营养不良' },
    { code: 'E42.X00X001', name: '消瘦性恶性营养不良病', category: '营养风险与营养不良' },
    { code: 'E46.X00', name: '蛋白质-能量营养不良', category: '营养风险与营养不良' },
    { code: 'E43.X00', name: '重度蛋白质-能量营养不良', category: '营养风险与营养不良' },
    { code: 'E43.X00X001', name: '严重营养不良', category: '营养风险与营养不良' },
    { code: 'E43.X00X002', name: '营养性水肿', category: '营养风险与营养不良' },
    { code: 'E44.000', name: '中度蛋白质-能量营养不良', category: '营养风险与营养不良' },
    { code: 'E44.000X001', name: '中度营养不良', category: '营养风险与营养不良' },
    { code: 'E44.100', name: '轻度蛋白质-能量营养不良', category: '营养风险与营养不良' },
    { code: 'E44.100X002', name: '轻度营养不良', category: '营养风险与营养不良' },
    {
      code: 'E45.X00',
      name: '继后于蛋白质-能量营养不良的发育迟缓',
      category: '营养风险与营养不良',
    },
    { code: 'E45.X00X001', name: '营养不良性发育缓慢', category: '营养风险与营养不良' },
    { code: 'E45.X00X003', name: '营养不良性身材矮小', category: '营养风险与营养不良' },
    { code: 'E46.X00X003', name: '营养不良', category: '营养风险与营养不良' },
    { code: 'E50.900X001', name: '维生素A缺乏', category: '维生素缺乏' },
    { code: 'E51.200', name: '韦尼克脑病', category: '维生素缺乏' },
    { code: 'E51.900x001', name: '维生素B1缺乏（硫胺素缺乏）', category: '维生素缺乏' },
    { code: 'E53.000', name: '核黄素缺乏', category: '维生素缺乏' },
    { code: 'E53.100x001', name: '维生素B6缺乏', category: '维生素缺乏' },
    { code: 'E53.800X021', name: '维生素B12缺乏', category: '维生素缺乏' },
    { code: 'E53.802', name: '叶酸缺乏', category: '维生素缺乏' },
    { code: 'E53.800x011', name: '生物素缺乏', category: '维生素缺乏' },
    { code: 'E53.800x013', name: '泛酸缺乏', category: '维生素缺乏' },
    { code: 'E53.900x001', name: '复合维生素B缺乏症', category: '维生素缺乏' },
    { code: 'E54.x00x001', name: '坏血病', category: '维生素缺乏' },
    { code: 'E54.x00x002', name: '维生素C缺乏（抗坏血酸缺乏）', category: '维生素缺乏' },
    { code: 'E55.001', name: '佝偻病', category: '维生素缺乏' },
    { code: 'E55.000x004', name: '婴儿的骨软化性佝偻病', category: '维生素缺乏' },
    { code: 'E55.000x003', name: '幼年的骨软化性佝偻病', category: '维生素缺乏' },
    { code: 'E55.900', name: '维生素D缺乏病', category: '维生素缺乏' },
    { code: 'E55.002', name: '维生素D缺乏性手足抽搐症', category: '维生素缺乏' },
    { code: 'E58.x00', name: '饮食性钙缺乏', category: '矿物质缺乏' },
    { code: 'E59.X01', name: '克山病', category: '矿物质缺乏' },
    { code: 'E59.x00', name: '饮食性硒缺乏', category: '矿物质缺乏' },
    { code: 'E60.x00x001', name: '锌缺乏', category: '矿物质缺乏' },
    { code: 'E60.x00', name: '饮食性锌缺乏', category: '矿物质缺乏' },
    { code: 'E61.000', name: '铜缺乏', category: '矿物质缺乏' },
    { code: 'E61.100', name: '铁缺乏', category: '矿物质缺乏' },
    { code: 'E61.200', name: '镁缺乏', category: '矿物质缺乏' },
    { code: 'E61.300', name: '锰缺乏', category: '矿物质缺乏' },
    { code: 'E61.400', name: '铬缺乏', category: '矿物质缺乏' },
    { code: 'E61.700', name: '多种营养元素缺乏', category: '综合及其他' },
    { code: 'E61.700X001', name: '多个营养元素缺乏', category: '综合及其他' },
    { code: 'R63.200x002', name: '营养过度', category: '营养过度与后遗症' },
    { code: 'E64.000', name: '蛋白质-能量营养不良后遗症', category: '营养过度与后遗症' },
    { code: 'E68.x00', name: '营养过度后遗症', category: '营养过度与后遗症' },
  ]

  /** 量表展示名：优先短码，便于依据文案阅读 */
  var SCALE_SHORT_NAME = {
    nrs2002: 'NRS2002',
    'nrs2002-inpatient': 'NRS2002',
    must: 'MUST',
    'mna-sf': 'MNA-SF',
    mna: 'MNA',
    nutric: 'Nutric',
    'pg-sga': 'PG-SGA',
    glim: 'GLIM',
    'sarc-f': 'SARC-F',
    sga: 'SGA',
  }

  function scaleTableName(rec) {
    if (!rec) return '-'
    var id = String(rec.templateId || '').toLowerCase()
    if (SCALE_SHORT_NAME[id]) return SCALE_SHORT_NAME[id]
    var name = String(rec.templateName || '').trim()
    if (/NRS\s*2002/i.test(name)) return 'NRS2002'
    return name || '-'
  }

  /** 插入文案优先用完整量表名 */
  function scaleFullName(rec) {
    var name = String((rec && rec.templateName) || '').trim()
    return name || scaleTableName(rec)
  }

  function cleanClause(text) {
    return String(text || '-')
      .replace(/^[，,;；\s]+/, '')
      .replace(/[。；;]+$/g, '')
  }

  /** 诊疗插入时间：26/11/11 11:34 */
  function formatClinicalTime(t) {
    var s = String(t || '').trim()
    if (!s || s === '-') return '-'
    var m = s.match(/(\d{2})?(\d{2})[-\/.](\d{1,2})[-\/.](\d{1,2})(?:[ T](\d{1,2}):(\d{2}))?/)
    if (!m) return s
    var yy = m[2]
    var mm = ('0' + m[3]).slice(-2)
    var dd = ('0' + m[4]).slice(-2)
    if (m[5] != null && m[6] != null) {
      var hh = ('0' + m[5]).slice(-2)
      return yy + '/' + mm + '/' + dd + ' ' + hh + ':' + m[6]
    }
    return yy + '/' + mm + '/' + dd
  }

  /** 筛查插入文案（多行） */
  function formatScreenBasis(rec) {
    var lines = [scaleFullName(rec)]
    if (rec && rec.score != null && rec.score !== '') {
      lines.push('分数：' + String(rec.score))
    }
    lines.push('结果：' + cleanClause(rec && rec.result))
    lines.push('筛查时间：' + formatClinicalTime(rec && rec.surveyTime))
    return lines.join('\n')
  }

  /** 评估插入文案（多行；无分数则省略） */
  function formatAssessBasis(rec) {
    var lines = [scaleFullName(rec)]
    if (rec && rec.score != null && rec.score !== '') {
      lines.push('分数：' + String(rec.score))
    }
    lines.push('结果：' + cleanClause(rec && rec.result))
    lines.push('评估时间：' + formatClinicalTime(rec && rec.surveyTime))
    return lines.join('\n')
  }

  /** 检验指标插入文案（不含报告标题；同报告标题只在组装时写一次） */
  function formatLabItem(item) {
    var tip = item && item.tip ? '（' + item.tip + '）' : ''
    var lines = [
      (item && item.name ? item.name : '指标') +
        '：' +
        (item && item.value != null ? item.value : '-') +
        (item && item.unit ? ' ' + item.unit : '') +
        tip,
    ]
    if (item && item.ref) lines.push('参考：' + item.ref)
    return lines.join('\n')
  }

  /** 营养设定插入文案 */
  function formatSettingBasis(s) {
    var energy = s.energy != null ? s.energy : s.targets && s.targets.energy
    var protein = s.protein != null ? s.protein : s.targets && s.targets.protein
    var fat = s.fat != null ? s.fat : s.targets && s.targets.fat
    var carb = s.carb != null ? s.carb : s.targets && s.targets.carb
    var lines = [(s.formula || '营养设定') + (s.status ? ' · ' + s.status : '')]
    lines.push('能量：' + (energy != null ? energy + ' kcal' : '-'))
    lines.push('蛋白：' + (protein != null ? protein + ' g' : '-'))
    lines.push('脂肪：' + (fat != null ? fat + ' g' : '-'))
    lines.push('碳水：' + (carb != null ? carb + ' g' : '-'))
    if (s.createdAt) lines.push('制定时间：' + formatClinicalTime(s.createdAt))
    return lines.join('\n')
  }

  /** 营养诊断插入文案 */
  function formatDiagnosisBasis(r) {
    var lines = [itemsSummary(r.items)]
    lines.push('诊断依据：' + cleanClause(r.basis))
    lines.push('诊断时间：' + formatClinicalTime(r.diagTime))
    return lines.join('\n')
  }

  var TEMPLATES = [
    {
      id: 'tpl-risk',
      name: '营养风险',
      scope: 'public',
      scopeLabel: '公共',
      category: '营养风险与营养不良',
      desc: '筛查阳性常用模板',
      items: [{ code: 'R63.801', name: '营养风险' }],
      basis: formatScreenBasis({
        templateId: 'nrs2002',
        templateName: 'NRS2002',
        score: 4,
        result: '患者存在营养风险，需要营养治疗，请通知营养科',
      }),
    },
    {
      id: 'tpl-pem-mod',
      name: '中度蛋白质-能量营养不良',
      scope: 'public',
      scopeLabel: '公共',
      category: '营养风险与营养不良',
      desc: '中度 PEM 常用依据',
      items: [{ code: 'E44.000', name: '中度蛋白质-能量营养不良' }],
      basis: formatAssessBasis({
        templateId: 'pg-sga',
        templateName: 'PG-SGA',
        score: 8,
        result: '中度营养不良',
      }),
    },
    {
      id: 'tpl-pem-sev',
      name: '重度蛋白质-能量营养不良',
      scope: 'public',
      scopeLabel: '公共',
      category: '营养风险与营养不良',
      desc: '重度 PEM 常用依据',
      items: [{ code: 'E43.X00', name: '重度蛋白质-能量营养不良' }],
      basis: formatAssessBasis({
        templateId: 'glim',
        templateName: 'GLIM',
        score: 3,
        result: '重度营养不良',
      }),
    },
    {
      id: 'tpl-malnu',
      name: '营养不良',
      scope: 'public',
      scopeLabel: '公共',
      category: '营养风险与营养不良',
      desc: '通用营养不良',
      items: [{ code: 'E46.X00X003', name: '营养不良' }],
      basis:
        formatScreenBasis({
          templateId: 'nrs2002',
          templateName: 'NRS2002',
          score: 4,
          result: '患者存在营养风险，需要营养治疗，请通知营养科',
        }) +
        formatAssessBasis({
          templateId: 'pg-sga',
          templateName: 'PG-SGA',
          score: 8,
          result: '中度营养不良',
        }),
    },
    {
      id: 'tpl-vd',
      name: '维生素D缺乏病',
      scope: 'public',
      scopeLabel: '公共',
      category: '维生素缺乏',
      desc: '维生素D缺乏常用依据',
      items: [{ code: 'E55.900', name: '维生素D缺乏病' }],
      basis: '检验指标：25-OH-D 偏低，结合临床表现支持维生素D缺乏病；',
    },
    {
      id: 'tpl-fe',
      name: '铁缺乏',
      scope: 'public',
      scopeLabel: '公共',
      category: '矿物质缺乏',
      desc: '铁缺乏常用依据',
      items: [{ code: 'E61.100', name: '铁缺乏' }],
      basis: '检验指标：铁 9.61 μmol/L 偏低，结合临床表现支持铁缺乏；',
    },
    {
      id: 'tpl-personal-risk',
      name: '我的·营养风险简版',
      scope: 'personal',
      scopeLabel: '个人',
      category: '营养风险与营养不良',
      desc: '个人常用简版依据',
      items: [{ code: 'R63.801', name: '营养风险' }],
      basis: formatScreenBasis({
        templateId: 'nrs2002',
        templateName: 'NRS2002',
        score: 3,
        result: '患者存在营养风险，需要营养治疗，请通知营养科',
      }),
    },
  ]

  function defaultBasisFor(code) {
    var d = getDictByCode(code)
    if (!d) return ''
    return '结合患者临床表现及相关营养筛查、评估与检验结果，符合「' + d.name + '」诊断；'
  }

  /** 按诊断编码取系统模板依据：优先个人模板，其次公共模板，否则生成默认依据文案 */
  function getBasisByDiagCode(code) {
    if (!code) return ''
    var personal = null
    var pub = null
    for (var i = 0; i < TEMPLATES.length; i++) {
      var t = TEMPLATES[i]
      var first = t.items && t.items[0]
      if (!first || first.code !== code) continue
      if (t.scope === 'personal' && !personal) personal = t
      if (t.scope !== 'personal' && !pub) pub = t
    }
    var hit = personal || pub
    if (hit && hit.basis) return hit.basis
    return defaultBasisFor(code)
  }

  function getTemplateByDiagCode(code) {
    if (!code) return null
    for (var i = 0; i < TEMPLATES.length; i++) {
      var t = TEMPLATES[i]
      var first = t.items && t.items[0]
      if (first && first.code === code) return clone(t)
    }
    var d = getDictByCode(code)
    if (!d) return null
    return {
      id: 'auto-' + code,
      name: d.name,
      scope: 'public',
      scopeLabel: '系统',
      items: [{ code: d.code, name: d.name }],
      basis: defaultBasisFor(code),
    }
  }

  var seq = 3
  var recordsByPatient = {
    p1: [
      {
        id: 'ND-001',
        items: [{ code: 'R63.801', name: '营养风险' }],
        basis: formatScreenBasis({
          templateId: 'nrs2002',
          templateName: 'NRS2002',
          score: 4,
          result: '患者存在营养风险，需要营养治疗，请通知营养科',
        }),
        diagTime: '2026-11-08 10:20:00',
        operator: '李营养',
        dept: '内分泌科',
        source: '本系统',
        signed: true,
        status: '完成',
      },
    ],
    p3: [
      {
        id: 'ND-002',
        items: [
          { code: 'E43.X00', name: '重度蛋白质-能量营养不良' },
          { code: 'E61.100', name: '铁缺乏' },
        ],
        basis:
          formatAssessBasis({
            templateId: 'pg-sga',
            templateName: 'PG-SGA',
            score: 12,
            result: '重度营养不良',
          }) + '检验指标：铁 9.61 μmol/L 偏低，支持铁缺乏；',
        diagTime: '2026-11-07 15:40:00',
        operator: '王营养',
        dept: '肿瘤科',
        source: '本系统',
        signed: false,
        status: '完成',
      },
    ],
  }

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj))
  }

  function nextNo() {
    seq += 1
    var n = seq
    return 'ND-' + (n < 100 ? (n < 10 ? '00' : '0') : '') + n
  }

  function getCategories() {
    return CATEGORIES.slice()
  }

  function getDict() {
    return DIAGNOSIS_DICT.slice()
  }

  function getDictByCode(code) {
    for (var i = 0; i < DIAGNOSIS_DICT.length; i++) {
      if (DIAGNOSIS_DICT[i].code === code) return DIAGNOSIS_DICT[i]
    }
    return null
  }

  function filterDict(category, keyword) {
    var kw = String(keyword || '')
      .trim()
      .toLowerCase()
    return DIAGNOSIS_DICT.filter(function (d) {
      if (category && d.category !== category) return false
      if (!kw) return true
      return (
        String(d.code).toLowerCase().indexOf(kw) >= 0 ||
        String(d.name).toLowerCase().indexOf(kw) >= 0
      )
    })
  }

  var tplSeq = 10

  function getTemplates(scope) {
    return TEMPLATES.filter(function (t) {
      if (!scope) return true
      return t.scope === scope
    }).map(clone)
  }

  function getTemplateById(id) {
    for (var i = 0; i < TEMPLATES.length; i++) {
      if (TEMPLATES[i].id === id) return clone(TEMPLATES[i])
    }
    return null
  }

  function hasTemplateName(name, scope) {
    var n = String(name || '').trim()
    if (!n) return false
    for (var i = 0; i < TEMPLATES.length; i++) {
      var t = TEMPLATES[i]
      if (scope && t.scope !== scope) continue
      if (String(t.name || '').trim() === n) return true
    }
    return false
  }

  function addTemplate(tpl) {
    tplSeq += 1
    var first = (tpl.items || [])[0]
    var dict = first ? getDictByCode(first.code) : null
    var item = {
      id: tpl.id || 'tpl-user-' + tplSeq,
      name: tpl.name || '未命名模板',
      scope: tpl.scope || 'personal',
      scopeLabel: tpl.scopeLabel || (tpl.scope === 'public' ? '公共' : '个人'),
      category: tpl.category || (dict ? dict.category : '其他'),
      desc: tpl.desc || '',
      items: clone(tpl.items || []),
      basis: tpl.basis || '',
    }
    TEMPLATES.unshift(item)
    return item
  }

  function getRecords(patientId) {
    return (recordsByPatient[patientId] || []).slice()
  }

  function getRecordById(patientId, recordId) {
    var list = recordsByPatient[patientId] || []
    for (var i = 0; i < list.length; i++) {
      if (list[i].id === recordId) return list[i]
    }
    return null
  }

  function addRecord(patientId, record) {
    if (!recordsByPatient[patientId]) recordsByPatient[patientId] = []
    recordsByPatient[patientId].unshift(record)
    return record
  }

  function voidRecord(patientId, recordId) {
    var rec = getRecordById(patientId, recordId)
    if (!rec) return null
    rec.status = '作废'
    rec.voided = true
    rec.signed = false
    return rec
  }

  function itemsSummary(items) {
    if (!items || !items.length) return '-'
    return items
      .map(function (it) {
        return it.name
      })
      .join('、')
  }

  function primaryCode(items) {
    if (!items || !items.length) return '-'
    return items[0].code || '-'
  }

  function clinicalTabs() {
    return [
      { key: 'basic', label: '基本信息' },
      { key: 'history', label: '病史记录' },
      { key: 'screen', label: '筛查记录' },
      { key: 'assess', label: '评估记录' },
      { key: 'consult', label: '会诊记录' },
      { key: 'labexam', label: '检验检查' },
      { key: 'diagnosis', label: '营养诊断' },
      { key: 'setting', label: '营养设定' },
    ]
  }

  function labFlagTip(flag, tip) {
    if (tip) return tip
    if (flag === 'L' || flag === '偏低') return '偏低'
    if (flag === 'H' || flag === '偏高') return '偏高'
    return '正常'
  }

  function mapLabReportForClinical(r) {
    var title = (r && (r.title || r.projectName)) || '检验报告'
    var time = (r && (r.reportTime || r.time)) || ''
    return {
      id: r.id,
      title: title,
      time: time,
      kind: 'lab',
      items: (r.items || []).map(function (it) {
        var tip = labFlagTip(it.flag, it.tip)
        var item = {
          id: r.id + '-' + (it.id || it.name),
          name: it.name,
          value: it.value != null ? String(it.value) : '-',
          tip: tip,
          ref: it.ref || '-',
          unit: it.unit || '',
        }
        item.text = formatLabItem(item)
        item.reportTitle = title
        item.reportTime = time
        return item
      }),
    }
  }

  function buildClinicalData(patient) {
    var p = patient || {}
    var name = p.name || '-'
    var sex = p.sex || '-'
    var ageText =
      p.age != null
        ? p.age + '岁' + (p.ageMonth != null ? p.ageMonth + '月' : '')
        : '-'
    var height = p.height != null ? p.height + 'cm' : '-'
    var weight = p.weight != null ? p.weight + 'kg' : '-'
    var bmi = p.bmi != null ? String(p.bmi) : '-'
    var tags = (p.tags || []).join('、') || '-'

    var screenRecs =
      global.ScreeningMock && global.ScreeningMock.getRecords
        ? global.ScreeningMock.getRecords(p.id)
        : []
    var assessRecs =
      global.AssessmentMock && global.AssessmentMock.getRecords
        ? global.AssessmentMock.getRecords(p.id)
        : []
    var diagRecs = getRecords(p.id)
    var settingRecs =
      global.TherapyMock && global.TherapyMock.getSettings
        ? global.TherapyMock.getSettings(p.id)
        : []

    return {
      basic: {
        type: 'kv',
        hint: '点击灰色区域选择数据',
        rows: [
          { id: 'b-name', label: '姓名', text: '姓名：' + name },
          { id: 'b-sex', label: '性别', text: '性别：' + sex },
          { id: 'b-age', label: '年龄', text: '年龄：' + ageText },
          { id: 'b-height', label: '身高', text: '身高：' + height },
          { id: 'b-weight', label: '体重', text: '体重：' + weight },
          { id: 'b-bmi', label: 'BMI', text: 'BMI：' + bmi },
          { id: 'b-tags', label: '标签', text: '标签：' + tags },
          { id: 'b-dept', label: '科室', text: '科室：' + (p.dept || '-') },
          { id: 'b-ward', label: '病区', text: '病区：' + (p.ward || '-') },
          {
            id: 'b-admit',
            label: '入院诊断',
            text: '入院诊断：' + (p.admitDiagnosis || '-'),
          },
        ],
      },
      history: {
        type: 'kv',
        hint: '点击灰色区域选择数据',
        rows:
          global.HistoryMock && global.HistoryMock.toClinicalRows
            ? global.HistoryMock.toClinicalRows(p)
            : [
                {
                  id: 'h-chief',
                  label: '主诉',
                  text: '主诉：近 3 月体重下降，食欲减退。',
                },
                {
                  id: 'h-present',
                  label: '现病史',
                  text:
                    '现病史：患者因基础疾病入院，近期进食量较前减少约 50%，伴乏力。',
                },
                {
                  id: 'h-past',
                  label: '既往史',
                  text: '既往史：' + (p.admitDiagnosis || '慢性病病史') + '。',
                },
              ],
      },
      screen: {
        type: 'scale-table',
        kind: 'screen',
        columns: [
          { key: 'tool', label: '筛查工具' },
          { key: 'score', label: '筛查分数' },
          { key: 'result', label: '筛查结果' },
          { key: 'time', label: '筛查时间' },
        ],
        rows: (screenRecs.length
          ? screenRecs
          : [
              {
                id: 'scr-demo',
                templateId: 'adult-nrs',
                templateName: '成人营养风险筛查表',
                surveyTime: '2026-11-11 11:34:00',
                score: 6,
                result: '患者存在营养风险，需要营养治疗，请通知营养科',
                risk: 'high',
              },
            ]
        ).map(function (r) {
          return {
            id: r.id,
            tool: r.templateName || scaleTableName(r),
            score: r.score != null && r.score !== '' ? String(r.score) : '-',
            result: cleanClause(r.result),
            time: r.surveyTime || '-',
            risk: r.risk || '',
            text: formatScreenBasis(r),
          }
        }),
      },
      assess: {
        type: 'scale-table',
        kind: 'assess',
        columns: [
          { key: 'tool', label: '评估工具' },
          { key: 'score', label: '评估分数' },
          { key: 'result', label: '评估结果' },
          { key: 'time', label: '评估时间' },
        ],
        rows: (assessRecs.length
          ? assessRecs
          : [
              {
                id: 'asr-demo',
                templateId: 'sga',
                templateName: '主观整体评估表 (SGA)',
                surveyTime: '2026-11-11 11:35:00',
                result: '中度营养不良',
                risk: 'mid',
              },
            ]
        ).map(function (r) {
          return {
            id: r.id,
            tool: r.templateName || scaleTableName(r),
            score: r.score != null && r.score !== '' ? String(r.score) : '-',
            result: cleanClause(r.result),
            time: r.surveyTime || '-',
            risk: r.risk || '',
            text: formatAssessBasis(r),
          }
        }),
      },
      consult: {
        type: 'kv',
        hint: '点击灰色区域选择数据',
        rows: [
          {
            id: 'c-1',
            label: '会诊意见',
            text: '建议营养科介入，评估肠内营养指征。',
          },
        ],
      },
      labexam: {
        type: 'labexam',
        hint: '点击左侧报告，右侧勾选检验指标或检查结论',
        reports: (function () {
          var labReports = []
          if (global.LabMock && global.LabMock.getReports) {
            labReports = global.LabMock.getReports(p.id).map(mapLabReportForClinical)
          }
          if (!labReports.length) {
            labReports = [
              mapLabReportForClinical({
                id: 'lab-1',
                title: '微量元素检测',
                reportTime: '2026-11-06 10:12:00',
                items: [
                  { id: 'na', name: '钠', value: '130.71', tip: '偏低', ref: '137-147', unit: 'mmol/L' },
                  { id: 'cl', name: '氯', value: '106.61', tip: '正常', ref: '99-110', unit: 'mmol/L' },
                  { id: 'ca', name: '钙', value: '2.65', tip: '正常', ref: '2.11-2.52', unit: 'mmol/L' },
                  { id: 'fe', name: '铁', value: '9.61', tip: '偏低', ref: '10.7-32.2', unit: 'μmol/L' },
                  { id: 'k', name: '钾', value: '3.1', tip: '偏低', ref: '3.5-5.3', unit: 'mmol/L' },
                  {
                    id: 'alb',
                    name: '白蛋白',
                    value: p.labAbnormal ? '28' : '35',
                    tip: p.labAbnormal ? '偏低' : '正常',
                    ref: '40-55',
                    unit: 'g/L',
                  },
                ],
              }),
            ]
          }
          var examReports = [
            {
              id: 'exam-bca',
              title: '人体成分分析',
              time: '2026-11-08 15:20:00',
              kind: 'exam',
              lines: [
                {
                  id: 'e-bca',
                  label: '检查结论',
                  text: '结果：瘦组织量偏低',
                },
              ],
            },
          ]
          return labReports.concat(examReports)
        })(),
      },
      diagnosis: {
        type: 'reports',
        hint: '点击灰色区域或者表格行，选择数据',
        reports: (diagRecs.length ? diagRecs : []).map(function (r) {
          return {
            id: r.id,
            title: itemsSummary(r.items),
            time: r.diagTime,
            lines: [
              {
                id: r.id + '-sum',
                label: '诊断摘要',
                text: formatDiagnosisBasis(r),
              },
            ],
          }
        }),
      },
      setting: {
        type: 'kv',
        hint: '点击灰色区域选择数据',
        rows: (settingRecs.length
          ? settingRecs
          : [
              {
                id: 'ns-demo',
                formula: 'BEE',
                energy: 1800,
                protein: 70,
                fat: 50,
                carb: 250,
                status: '生效中',
                createdAt: '2026-11-09 16:24:00',
              },
            ]
        ).map(function (s) {
          return {
            id: s.id || 'ns-demo',
            label: (s.formula || '营养设定') + (s.status ? ' · ' + s.status : ''),
            text: formatSettingBasis(s),
          }
        }),
      },
    }
  }

  global.DiagnosisMock = {
    getCategories: getCategories,
    getDict: getDict,
    getDictByCode: getDictByCode,
    filterDict: filterDict,
    getTemplates: getTemplates,
    getTemplateById: getTemplateById,
    hasTemplateName: hasTemplateName,
    getTemplateByDiagCode: getTemplateByDiagCode,
    getBasisByDiagCode: getBasisByDiagCode,
    addTemplate: addTemplate,
    getRecords: getRecords,
    getRecordById: getRecordById,
    addRecord: addRecord,
    voidRecord: voidRecord,
    nextNo: nextNo,
    clone: clone,
    itemsSummary: itemsSummary,
    primaryCode: primaryCode,
    clinicalTabs: clinicalTabs,
    buildClinicalData: buildClinicalData,
  }
})(window)
