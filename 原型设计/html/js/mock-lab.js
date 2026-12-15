/**
 * 检验检查 mock（LIS 同步 + 手工录入）
 */
;(function (global) {
  /** @type {Record<string, Array>} */
  var STORE = {
    p1: [
      {
        id: 'lab-p1-cbc',
        reportTime: '2026-11-16 16:00:00',
        applyTime: '2026-11-16 16:00:00',
        projectName: '常规检查',
        title: '血常规检查',
        type: 'LIS',
        status: '已审核',
        sample: '检验标本',
        applyDept: '神经外科',
        applyDoctor: '',
        clinicalNote: '乏力、面色苍白2月余，活动后心悸1周。',
        reportUrl: 'http://example.com/doc3url',
        items: [
          { id: 'wbc', name: '白细胞', value: '5.6', flag: '', unit: '10^9/L', ref: '3.5-9.5', starred: false },
          { id: 'neut', name: '中性粒细胞百分比', value: '62.3', flag: '', unit: '%', ref: '40-75', starred: true },
          { id: 'hgb', name: '血红蛋白', value: '72', flag: 'L', unit: 'g/L', ref: '115-150', starred: true },
          { id: 'rbc', name: '红细胞', value: '3.1', flag: 'L', unit: '10^12/L', ref: '3.8-5.1', starred: false },
          { id: 'hct', name: '红细胞压积', value: '24.5', flag: 'L', unit: '%', ref: '35-45', starred: false },
          { id: 'mcv', name: '平均红细胞体积', value: '72', flag: 'L', unit: 'fL', ref: '82-100', starred: false },
          { id: 'mch', name: '平均血红蛋白含量', value: '23.2', flag: 'L', unit: 'pg', ref: '27-34', starred: false },
          { id: 'mchc', name: '平均血红蛋白浓度', value: '301', flag: 'L', unit: 'g/L', ref: '316-354', starred: false },
          { id: 'plt', name: '血小板', value: '246', flag: '', unit: '10^9/L', ref: '125-350', starred: false },
          { id: 'ret', name: '网织红细胞', value: '1.8', flag: 'H', unit: '%', ref: '0.5-1.5', starred: false },
        ],
      },
      {
        id: 'lab-p1-bio',
        reportTime: '2026-11-10 08:20:00',
        applyTime: '2026-11-10 07:50:00',
        projectName: '生化检验',
        title: '肝肾功能与营养相关生化',
        type: 'LIS',
        status: '已审核',
        sample: '血清',
        applyDept: '内分泌科',
        applyDoctor: '周医生',
        clinicalNote: '2型糖尿病，营养不良风险。',
        reportUrl: 'http://example.com/lab-p1-bio',
        items: [
          { id: 'alb', name: '白蛋白', value: '28', flag: 'L', unit: 'g/L', ref: '40-55', starred: true },
          { id: 'pa', name: '前白蛋白', value: '150', flag: 'L', unit: 'mg/L', ref: '200-400', starred: true },
          { id: 'glu', name: '空腹血糖', value: '8.6', flag: 'H', unit: 'mmol/L', ref: '3.9-6.1', starred: false },
          { id: 'hgb2', name: '血红蛋白', value: '112', flag: 'L', unit: 'g/L', ref: '130-175', starred: true },
          { id: 'k', name: '钾', value: '3.4', flag: 'L', unit: 'mmol/L', ref: '3.5-5.3', starred: false },
        ],
      },
      {
        id: 'lab-p1-te',
        reportTime: '2026-11-06 10:12:00',
        applyTime: '2026-11-06 09:30:00',
        projectName: '微量元素',
        title: '微量元素检测',
        type: 'LIS',
        status: '已审核',
        sample: '血清',
        applyDept: '内分泌科',
        applyDoctor: '周医生',
        clinicalNote: '营养评估跟进。',
        reportUrl: 'http://example.com/lab-p1-te',
        items: [
          { id: 'na', name: '钠', value: '130.71', flag: 'L', unit: 'mmol/L', ref: '137-147', starred: false },
          { id: 'cl', name: '氯', value: '106.61', flag: '', unit: 'mmol/L', ref: '99-110', starred: false },
          { id: 'ca', name: '钙', value: '2.65', flag: 'H', unit: 'mmol/L', ref: '2.11-2.52', starred: false },
          { id: 'fe', name: '铁', value: '9.61', flag: 'L', unit: 'μmol/L', ref: '10.7-32.2', starred: true },
          { id: 'k2', name: '钾', value: '3.1', flag: 'L', unit: 'mmol/L', ref: '3.5-5.3', starred: false },
          { id: 'alb2', name: '白蛋白', value: '28', flag: 'L', unit: 'g/L', ref: '40-55', starred: true },
        ],
      },
    ],
    p2: [
      {
        id: 'lab-p2-1',
        reportTime: '2026-11-08 09:10:00',
        applyTime: '2026-11-08 08:40:00',
        projectName: '常规检查',
        title: '血常规检查',
        type: 'LIS',
        status: '已审核',
        sample: '全血',
        applyDept: '普外科',
        applyDoctor: '陈医生',
        clinicalNote: '胃部分切除术后复查。',
        reportUrl: 'http://example.com/lab-p2-1',
        items: [
          { id: 'wbc', name: '白细胞', value: '6.2', flag: '', unit: '10^9/L', ref: '3.5-9.5', starred: false },
          { id: 'hgb', name: '血红蛋白', value: '118', flag: '', unit: 'g/L', ref: '115-150', starred: false },
          { id: 'plt', name: '血小板', value: '210', flag: '', unit: '10^9/L', ref: '125-350', starred: false },
        ],
      },
    ],
    p3: [
      {
        id: 'lab-p3-1',
        reportTime: '2026-12-06 06:50:00',
        applyTime: '2026-12-06 06:20:00',
        projectName: '生化检验',
        title: '营养相关生化',
        type: 'LIS',
        status: '已审核',
        sample: '血清',
        applyDept: 'ICU',
        applyDoctor: '赵医生',
        clinicalNote: '肠外营养监测。',
        reportUrl: 'http://example.com/lab-p3-1',
        items: [
          { id: 'pa', name: '前白蛋白', value: '120', flag: 'L', unit: 'mg/L', ref: '200-400', starred: true },
          { id: 'k', name: '钾', value: '3.1', flag: 'L', unit: 'mmol/L', ref: '3.5-5.3', starred: true },
          { id: 'alb', name: '白蛋白', value: '26', flag: 'L', unit: 'g/L', ref: '40-55', starred: true },
        ],
      },
    ],
  }

  var syncMeta = {}

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj))
  }

  function ensureList(pid) {
    if (!STORE[pid]) STORE[pid] = []
    return STORE[pid]
  }

  function getReports(patientId) {
    return clone(ensureList(patientId)).sort(function (a, b) {
      if (a.reportTime === b.reportTime) return a.id < b.id ? 1 : -1
      return a.reportTime < b.reportTime ? 1 : -1
    })
  }

  function getReport(patientId, reportId) {
    var list = ensureList(patientId)
    for (var i = 0; i < list.length; i++) {
      if (list[i].id === reportId) return clone(list[i])
    }
    return null
  }

  function findReport(patientId, reportId) {
    var list = ensureList(patientId)
    for (var i = 0; i < list.length; i++) {
      if (list[i].id === reportId) return list[i]
    }
    return null
  }

  function getSyncMeta(patientId) {
    return syncMeta[patientId] || null
  }

  function syncFromLis(patientId) {
    var now = new Date()
    function p(n) {
      return n < 10 ? '0' + n : '' + n
    }
    var ts =
      now.getFullYear() +
      '-' +
      p(now.getMonth() + 1) +
      '-' +
      p(now.getDate()) +
      ' ' +
      p(now.getHours()) +
      ':' +
      p(now.getMinutes()) +
      ':' +
      p(now.getSeconds())
    syncMeta[patientId] = { source: 'LIS', syncTime: ts }
    return getSyncMeta(patientId)
  }

  function voidReport(patientId, reportId) {
    var r = findReport(patientId, reportId)
    if (!r || r.status === '已作废') return false
    r.status = '已作废'
    return true
  }

  function toggleStar(patientId, reportId, itemId) {
    var r = findReport(patientId, reportId)
    if (!r) return null
    for (var i = 0; i < (r.items || []).length; i++) {
      if (r.items[i].id === itemId) {
        r.items[i].starred = !r.items[i].starred
        return r.items[i].starred
      }
    }
    return null
  }

  function seriesByItemName(patientId, itemName) {
    var out = []
    getReports(patientId).forEach(function (r) {
      if (r.status === '已作废') return
      ;(r.items || []).forEach(function (it) {
        if (it.name === itemName) {
          out.push({
            time: r.reportTime,
            value: it.value,
            flag: it.flag || '',
            unit: it.unit || '',
            ref: it.ref || '',
            reportTitle: r.title,
          })
        }
      })
    })
    out.sort(function (a, b) {
      return a.time < b.time ? -1 : 1
    })
    return out
  }

  function addManualReport(patientId, payload) {
    var list = ensureList(patientId)
    var id = 'lab-manual-' + Date.now()
    var now = new Date()
    function p(n) {
      return n < 10 ? '0' + n : '' + n
    }
    var ts =
      now.getFullYear() +
      '-' +
      p(now.getMonth() + 1) +
      '-' +
      p(now.getDate()) +
      ' ' +
      p(now.getHours()) +
      ':' +
      p(now.getMinutes()) +
      ':' +
      p(now.getSeconds())
    var row = {
      id: id,
      reportTime: ts,
      applyTime: ts,
      projectName: payload.projectName || '手工检验',
      title: payload.title || payload.projectName || '手工检验',
      type: '手工',
      status: '已审核',
      sample: payload.sample || '检验标本',
      applyDept: payload.applyDept || '营养科',
      applyDoctor: payload.applyDoctor || '',
      clinicalNote: payload.clinicalNote || '',
      reportUrl: '',
      items: (payload.items || []).map(function (it, idx) {
        return {
          id: 'm-' + idx + '-' + Date.now(),
          name: it.name,
          value: String(it.value),
          flag: it.flag || '',
          unit: it.unit || '',
          ref: it.ref || '',
          starred: !!it.starred,
        }
      }),
    }
    list.unshift(row)
    return clone(row)
  }

  /** 供病历总览聚合：对齐 timeline 所需字段 */
  function getTimelineLabs(patientId) {
    return getReports(patientId)
      .filter(function (r) {
        return r.status !== '已作废'
      })
      .map(function (r) {
        return {
          id: r.id,
          reportTime: r.reportTime,
          title: r.title || r.projectName || '检验检查',
          source: (r.type || 'LIS') + ' 报告',
          items: (r.items || []).map(function (it) {
            return {
              name: it.name,
              result: it.value,
              unit: it.unit,
              ref: it.ref,
              flag: it.flag || '',
            }
          }),
        }
      })
  }

  global.LabMock = {
    getReports: getReports,
    getReport: getReport,
    getSyncMeta: getSyncMeta,
    syncFromLis: syncFromLis,
    voidReport: voidReport,
    toggleStar: toggleStar,
    seriesByItemName: seriesByItemName,
    addManualReport: addManualReport,
    getTimelineLabs: getTimelineLabs,
  }
})(typeof window !== 'undefined' ? window : this)
