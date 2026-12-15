/**
 * 营养监测 · mock 数据
 * 字段树 + 时序点（含住院/门诊）；首次营养干预节点
 */
;(function (global) {
  var TREE = [
    {
      id: 'basic',
      name: '基础信息',
      children: [
        { id: 'height', name: '身高(cm)', unit: 'cm', category: 'basic' },
        { id: 'weight', name: '体重(kg)', unit: 'kg', category: 'basic' },
        { id: 'bmi', name: 'BMI(kg/m²)', unit: '', category: 'basic' },
      ],
    },
    {
      id: 'vitals',
      name: '体征指标',
      children: [
        { id: 'sbp', name: '收缩压(mmHg)', unit: 'mmHg', category: 'vitals' },
        { id: 'dbp', name: '舒张压(mmHg)', unit: 'mmHg', category: 'vitals' },
        { id: 'hr', name: '心率(次/分)', unit: '次/分', category: 'vitals' },
      ],
    },
    {
      id: 'screen',
      name: '营养筛评',
      children: [
        {
          id: 'scr-adult',
          name: '成年人营养风险筛查表',
          unit: '分',
          category: 'screen',
        },
        {
          id: 'scr-nrs',
          name: '营养风险筛查 (NRS 2002)',
          unit: '分',
          category: 'screen',
        },
      ],
    },
    {
      id: 'lab',
      name: '检验指标',
      children: [
        { id: 'alb', name: '白蛋白(g/L)', unit: 'g/L', category: 'lab', starred: true },
        { id: 'hgb', name: '血红蛋白(g/L)', unit: 'g/L', category: 'lab', starred: true },
        { id: 'neut', name: '中性粒细胞百分比(%)', unit: '%', category: 'lab', starred: true },
        { id: 'prealb', name: '前白蛋白(mg/L)', unit: 'mg/L', category: 'lab' },
      ],
    },
    {
      id: 'nutrient',
      name: '营养素',
      children: [
        { id: 'energy', name: '能量(kcal)', unit: 'kcal', category: 'nutrient' },
        { id: 'protein', name: '蛋白质(g)', unit: 'g', category: 'nutrient' },
        { id: 'fat', name: '脂肪(g)', unit: 'g', category: 'nutrient' },
        { id: 'carb', name: '碳水化合物(g)', unit: 'g', category: 'nutrient' },
        { id: 'fiber', name: '膳食纤维(g)', unit: 'g', category: 'nutrient' },
        { id: 'na', name: '钠(mg)', unit: 'mg', category: 'nutrient' },
        { id: 'k', name: '钾(mg)', unit: 'mg', category: 'nutrient' },
        { id: 'ca', name: '钙(mg)', unit: 'mg', category: 'nutrient' },
      ],
    },
  ]

  /** 默认展示在监测面板（表格）的字段 */
  var DEFAULT_PANEL = ['weight', 'bmi', 'scr-adult', 'scr-nrs', 'alb', 'hgb', 'neut']

  /**
   * 患者监测序列
   * visitType: in | out
   * scope: current 本次诊疗可纳入的点（admitDate 起）
   */
  var byPatient = {
    p1: {
      admitDate: '2026-11-02',
      firstIntervention: '2026-12-09 15:50',
      series: {
        height: [
          { time: '2026-10-20 09:00', value: 168, visitType: 'out' },
          { time: '2026-11-02 10:00', value: 168, visitType: 'in' },
        ],
        weight: [
          { time: '2026-10-26 10:18', value: 46, visitType: 'out' },
          { time: '2026-11-02 10:05', value: 45.5, visitType: 'in' },
          { time: '2026-11-17 09:30', value: 44.8, visitType: 'in' },
          { time: '2026-12-04 10:35', value: 44, visitType: 'in' },
        ],
        bmi: [
          { time: '2026-10-26 10:18', value: 18.4, visitType: 'out' },
          { time: '2026-11-02 10:05', value: 18.1, visitType: 'in' },
          { time: '2026-11-17 09:30', value: 17.9, visitType: 'in' },
          { time: '2026-12-04 10:35', value: 17.6, visitType: 'in' },
        ],
        sbp: [
          { time: '2026-11-03 08:00', value: 138, visitType: 'in' },
          { time: '2026-11-20 08:00', value: 132, visitType: 'in' },
          { time: '2026-12-05 08:00', value: 128, visitType: 'in' },
        ],
        dbp: [
          { time: '2026-11-03 08:00', value: 86, visitType: 'in' },
          { time: '2026-11-20 08:00', value: 82, visitType: 'in' },
          { time: '2026-12-05 08:00', value: 80, visitType: 'in' },
        ],
        hr: [
          { time: '2026-11-03 08:00', value: 78, visitType: 'in' },
          { time: '2026-12-05 08:00', value: 74, visitType: 'in' },
        ],
        'scr-adult': [
          { time: '2026-11-07 09:20', value: 4, visitType: 'in' },
          { time: '2026-12-03 14:10', value: 4, visitType: 'in' },
        ],
        'scr-nrs': [
          { time: '2026-10-28 11:00', value: 2, visitType: 'out' },
          { time: '2026-11-04 20:13', value: 3, visitType: 'in' },
          { time: '2026-11-17 18:35', value: 3, visitType: 'in' },
          { time: '2026-12-04 14:24', value: 4, visitType: 'in' },
          { time: '2026-12-09 15:50', value: 6, visitType: 'in' },
        ],
        alb: [
          { time: '2026-11-05 07:30', value: 32, visitType: 'in' },
          { time: '2026-11-16 07:40', value: 30, visitType: 'in' },
          { time: '2026-12-02 07:30', value: 28, visitType: 'in' },
        ],
        hgb: [
          { time: '2026-10-22 08:00', value: 118, visitType: 'out' },
          { time: '2026-11-16 07:40', value: 112, visitType: 'in' },
          { time: '2026-12-02 07:30', value: 108, visitType: 'in' },
        ],
        neut: [
          { time: '2026-11-16 07:40', value: 68.2, visitType: 'in' },
          { time: '2026-12-02 07:30', value: 71.5, visitType: 'in' },
        ],
        prealb: [
          { time: '2026-11-16 07:40', value: 180, visitType: 'in' },
          { time: '2026-12-02 07:30', value: 165, visitType: 'in' },
        ],
        energy: [
          { time: '2026-11-08 12:00', value: 1600, visitType: 'in' },
          { time: '2026-11-20 12:00', value: 1750, visitType: 'in' },
          { time: '2026-12-06 12:00', value: 1800, visitType: 'in' },
        ],
        protein: [
          { time: '2026-11-08 12:00', value: 65, visitType: 'in' },
          { time: '2026-11-20 12:00', value: 72, visitType: 'in' },
          { time: '2026-12-06 12:00', value: 78, visitType: 'in' },
        ],
        fat: [
          { time: '2026-11-08 12:00', value: 45, visitType: 'in' },
          { time: '2026-12-06 12:00', value: 50, visitType: 'in' },
        ],
        carb: [
          { time: '2026-11-08 12:00', value: 210, visitType: 'in' },
          { time: '2026-12-06 12:00', value: 230, visitType: 'in' },
        ],
        fiber: [
          { time: '2026-11-20 12:00', value: 18, visitType: 'in' },
          { time: '2026-12-06 12:00', value: 20, visitType: 'in' },
        ],
        na: [
          { time: '2026-11-20 12:00', value: 1800, visitType: 'in' },
          { time: '2026-12-06 12:00', value: 1600, visitType: 'in' },
        ],
        k: [
          { time: '2026-11-20 12:00', value: 2200, visitType: 'in' },
          { time: '2026-12-06 12:00', value: 2400, visitType: 'in' },
        ],
        ca: [
          { time: '2026-11-20 12:00', value: 650, visitType: 'in' },
          { time: '2026-12-06 12:00', value: 700, visitType: 'in' },
        ],
      },
    },
    p2: {
      admitDate: '2026-11-05',
      firstIntervention: '2026-11-12 10:00',
      series: {
        height: [{ time: '2026-11-05 09:00', value: 160, visitType: 'in' }],
        weight: [
          { time: '2026-11-05 09:00', value: 55, visitType: 'in' },
          { time: '2026-11-18 09:00', value: 54.2, visitType: 'in' },
        ],
        bmi: [
          { time: '2026-11-05 09:00', value: 21.5, visitType: 'in' },
          { time: '2026-11-18 09:00', value: 21.2, visitType: 'in' },
        ],
        'scr-nrs': [
          { time: '2026-11-05 14:00', value: 2, visitType: 'in' },
          { time: '2026-11-19 10:00', value: 1, visitType: 'in' },
        ],
        alb: [{ time: '2026-11-06 07:30', value: 36, visitType: 'in' }],
        hgb: [{ time: '2026-11-06 07:30', value: 125, visitType: 'in' }],
        energy: [{ time: '2026-11-13 12:00', value: 1700, visitType: 'in' }],
        protein: [{ time: '2026-11-13 12:00', value: 70, visitType: 'in' }],
      },
    },
  }

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj))
  }

  function getTree() {
    return clone(TREE)
  }

  function getFieldMeta(fieldId) {
    for (var i = 0; i < TREE.length; i++) {
      var kids = TREE[i].children || []
      for (var j = 0; j < kids.length; j++) {
        if (kids[j].id === fieldId) return clone(kids[j])
      }
    }
    return null
  }

  function flattenFields() {
    var list = []
    TREE.forEach(function (g) {
      ;(g.children || []).forEach(function (f) {
        list.push(clone(f))
      })
    })
    return list
  }

  function getPatientPack(patientId) {
    var pack = byPatient[patientId] || byPatient.p1
    return {
      admitDate: pack.admitDate,
      firstIntervention: pack.firstIntervention,
      series: clone(pack.series),
    }
  }

  function parseTime(str) {
    if (!str) return 0
    return new Date(String(str).replace(/-/g, '/')).getTime() || 0
  }

  /**
   * 按范围过滤序列点
   * @param {object} opts
   * @param {'current'|'full'} opts.scope
   * @param {string} opts.admitDate
   * @param {string} [opts.rangeStart] YYYY-MM-DD
   * @param {string} [opts.rangeEnd]
   * @param {'in'|'all'} opts.visitFilter 仅住院 | 含门诊
   */
  function filterPoints(points, opts) {
    opts = opts || {}
    var list = (points || []).slice()
    var admitTs = parseTime((opts.admitDate || '') + ' 00:00:00')

    list = list.filter(function (p) {
      var ts = parseTime(p.time)
      if (opts.scope === 'current') {
        if (admitTs && ts < admitTs) return false
      } else {
        if (opts.rangeStart) {
          var rs = parseTime(opts.rangeStart + ' 00:00:00')
          if (ts < rs) return false
        }
        if (opts.rangeEnd) {
          var re = parseTime(opts.rangeEnd + ' 23:59:59')
          if (ts > re) return false
        }
      }
      if (opts.visitFilter === 'in' && p.visitType === 'out') return false
      return true
    })

    list.sort(function (a, b) {
      return parseTime(a.time) - parseTime(b.time)
    })
    return list
  }

  function getDefaultPanelIds() {
    return DEFAULT_PANEL.slice()
  }

  global.MonitorMock = {
    getTree: getTree,
    getFieldMeta: getFieldMeta,
    flattenFields: flattenFields,
    getPatientPack: getPatientPack,
    filterPoints: filterPoints,
    getDefaultPanelIds: getDefaultPanelIds,
    parseTime: parseTime,
  }
})(window)
