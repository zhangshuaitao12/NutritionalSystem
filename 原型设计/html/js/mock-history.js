/**
 * 患者病史（院方同步 · 只读）
 */
;(function (global) {
  var FIELDS = [
    { key: 'chief', label: '主诉' },
    { key: 'present', label: '现病史' },
    { key: 'past', label: '既往史' },
    { key: 'allergy', label: '过敏史' },
    { key: 'family', label: '家族史' },
    { key: 'exam', label: '体检' },
    { key: 'course', label: '病程' },
    { key: 'advice', label: '建议' },
    { key: 'marriage', label: '婚姻史' },
  ]

  var STORE = {
    p1: {
      syncTime: '2026-11-10 08:15:00',
      source: '医院系统',
      chief: '近 3 月体重下降约 8kg，食欲减退，乏力。',
      present:
        '患者因 2 型糖尿病入院。近 3 月进食量较前减少约 50%，伴乏力、活动耐量下降；无发热、腹痛、腹泻。近期血糖控制欠佳。',
      past: '2 型糖尿病病史 10 余年，口服降糖药；否认肝炎、结核病史。',
      allergy: '青霉素过敏；否认食物过敏。',
      family: '父亲有糖尿病病史；母亲体健。',
      exam:
        'T 36.6℃，P 78 次/分，R 18 次/分，BP 128/76 mmHg。消瘦貌，皮肤弹性稍差，双肺呼吸音清，腹软无压痛，双下肢无水肿。',
      course:
        '入院后完善检验，白蛋白偏低；已行营养风险筛查，存在营养风险，拟启动肠内营养支持并监测耐受情况。',
      advice: '加强营养支持，监测体重与白蛋白；控制血糖，观察胃肠道耐受。',
      marriage: '已婚已育。',
    },
    p2: {
      syncTime: '2026-11-08 14:20:00',
      source: '医院系统',
      chief: '胃部分切除术后进食量少，伴腹胀。',
      present:
        '患者因胃部分切除术后入院。术后第 5 天，流质饮食耐受一般，偶有腹胀、恶心，无呕吐、黑便。',
      past: '慢性胃炎病史；否认高血压、糖尿病。',
      allergy: '否认药物及食物过敏。',
      family: '否认家族遗传病史。',
      exam:
        'T 36.8℃，P 82 次/分，R 18 次/分，BP 118/72 mmHg。腹部切口愈合可，腹软轻压痛，肠鸣音可及。',
      course: '术后恢复中，已开少渣半流膳食医嘱，观察进食耐受，逐步过渡饮食。',
      advice: '少食多餐，避免产气食物；监测体重与伤口愈合。',
      marriage: '已婚。',
    },
    p3: {
      syncTime: '2026-12-06 07:05:00',
      source: '医院系统',
      chief: '重症监护中，经口进食不能，需营养支持。',
      present:
        '患者因重症转入 ICU。目前经口进食不能，胃肠功能部分恢复，拟肠外联合肠内过渡。',
      past: '慢性阻塞性肺疾病、高血压病史。',
      allergy: '磺胺类过敏。',
      family: '不详。',
      exam:
        '机械通气辅助，循环尚稳。腹软，肠鸣音弱。双下肢轻度水肿。',
      course: '肠外营养进行中，试启低速肠内输注，监测胃储留与耐受。',
      advice: '逐步过渡至肠内营养，监测电解质与肝肾功能。',
      marriage: '已婚。',
    },
  }

  function emptyRecord() {
    var rec = { syncTime: '', source: '医院系统' }
    FIELDS.forEach(function (f) {
      rec[f.key] = ''
    })
    return rec
  }

  function cloneRecord(src) {
    var out = emptyRecord()
    if (!src) return out
    out.syncTime = src.syncTime || ''
    out.source = src.source || '医院系统'
    FIELDS.forEach(function (f) {
      out[f.key] = src[f.key] != null ? String(src[f.key]) : ''
    })
    return out
  }

  function getHistory(patientId) {
    return cloneRecord(STORE[patientId] || null)
  }

  function displayValue(v) {
    var s = v != null ? String(v).trim() : ''
    return s || '-'
  }

  function fieldList(record) {
    var rec = record || emptyRecord()
    return FIELDS.map(function (f) {
      return {
        key: f.key,
        label: f.label,
        value: displayValue(rec[f.key]),
        raw: rec[f.key] || '',
      }
    })
  }

  function toClinicalRows(patient) {
    var p = patient || {}
    var rec = getHistory(p.id)
    return FIELDS.map(function (f) {
      var val = displayValue(rec[f.key])
      return {
        id: 'h-' + f.key,
        label: f.label,
        text: f.label + '：' + val,
      }
    })
  }

  function pad(n) {
    return n < 10 ? '0' + n : '' + n
  }

  function nowStr() {
    var d = new Date()
    return (
      d.getFullYear() +
      '-' +
      pad(d.getMonth() + 1) +
      '-' +
      pad(d.getDate()) +
      ' ' +
      pad(d.getHours()) +
      ':' +
      pad(d.getMinutes()) +
      ':' +
      pad(d.getSeconds())
    )
  }

  /** 原型：模拟从院方重新拉取并刷新同步时间 */
  function syncFromHospital(patientId) {
    var cur = STORE[patientId] ? cloneRecord(STORE[patientId]) : emptyRecord()
    if (!STORE[patientId]) {
      STORE[patientId] = cur
    }
    STORE[patientId].syncTime = nowStr()
    STORE[patientId].source = '医院系统'
    return getHistory(patientId)
  }

  global.HistoryMock = {
    FIELDS: FIELDS,
    getHistory: getHistory,
    fieldList: fieldList,
    toClinicalRows: toClinicalRows,
    syncFromHospital: syncFromHospital,
  }
})(typeof window !== 'undefined' ? window : this)
