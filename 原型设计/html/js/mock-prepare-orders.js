/**
 * 配制中心 · 配制工单 mock
 * 演示日：2026-12-09；覆盖配制中 / 已配制、合并展示、异常行
 */
window.PREPARE_WO_DEMO_TODAY = '2026-12-09'
window.PREPARE_WO_CREATOR = '王配制'

window.PREPARE_WO_STATUS = {
  preparing: { label: '配制中', cls: 'is-preparing' },
  done: { label: '已配制', cls: 'is-done' },
}

function prepWoItem(partial) {
  var product = partial.product
  var form = partial.form
  var volume = partial.volume || ''
  var productKey = product + '|' + form + '|' + volume
  return Object.assign(
    {
      productKey: productKey,
      productLabel: product + ' · ' + form + (volume ? ' · ' + volume : ''),
      lineStatus: 'normal',
      exceptionNote: '',
      exceptionAt: '',
      exceptionBy: '',
      unit: '袋',
      campus: '总院',
    },
    partial
  )
}

window.prepareWorkOrderList = [
  {
    id: 'wo1',
    woNo: 'PG20261209001',
    createdAt: '2026-12-09 08:20',
    createdDate: '2026-12-09',
    creator: '王配制',
    status: 'preparing',
    items: [
      prepWoItem({
        id: 'wi1',
        orderId: 'pr1',
        product: '短肽型肠内营养混悬液（配制）',
        form: '液',
        volume: '200ml',
        execDate: '2026-12-09',
        execMeal: '早餐',
        hospNo: 'ZY202611018',
        patientId: 'p2',
        name: '李四',
        sex: '女',
        age: 54,
        ageMonth: 2,
        dept: '普外科',
        ward: '外科二区',
        bed: '12床',
        qty: 2,
      }),
      prepWoItem({
        id: 'wi2',
        orderId: 'pr1b',
        product: '短肽型肠内营养混悬液（配制）',
        form: '液',
        volume: '200ml',
        execDate: '2026-12-09',
        execMeal: '早餐',
        hospNo: 'ZY202611018',
        patientId: 'p2',
        name: '李四',
        sex: '女',
        age: 54,
        ageMonth: 2,
        dept: '普外科',
        ward: '外科二区',
        bed: '12床',
        qty: 1,
      }),
      prepWoItem({
        id: 'wi3',
        orderId: 'pr2',
        product: '短肽型肠内营养混悬液（配制）',
        form: '液',
        volume: '200ml',
        execDate: '2026-12-09',
        execMeal: '午餐',
        hospNo: 'ZY202611001',
        patientId: 'p1',
        name: '张三',
        sex: '男',
        age: 68,
        ageMonth: 4,
        dept: '内分泌科',
        ward: '内分泌一区',
        bed: '08床',
        qty: 1,
      }),
      prepWoItem({
        id: 'wi4',
        orderId: 'pr3',
        product: '整蛋白型肠内营养粉剂（配制）',
        form: '粉',
        volume: '250ml',
        execDate: '2026-12-09',
        execMeal: '晚餐',
        hospNo: 'ZY202611033',
        patientId: 'p4',
        name: '赵六',
        sex: '女',
        age: 31,
        ageMonth: 0,
        dept: '产科',
        ward: '产科一区',
        bed: '03床',
        qty: 3,
      }),
      prepWoItem({
        id: 'wi5',
        orderId: 'pr3b',
        product: '整蛋白型肠内营养粉剂（配制）',
        form: '粉',
        volume: '250ml',
        execDate: '2026-12-09',
        execMeal: '晚餐',
        hospNo: 'ZY202611040',
        patientId: 'p5',
        name: '钱七',
        sex: '男',
        age: 62,
        ageMonth: 1,
        dept: '肿瘤科',
        ward: '肿瘤三区',
        bed: '15床',
        qty: 2,
      }),
      prepWoItem({
        id: 'wi6',
        orderId: 'pr-ex1',
        product: '糖尿病专用肠内营养液（配制）',
        form: '液',
        volume: '200ml',
        execDate: '2026-12-09',
        execMeal: '午餐',
        hospNo: 'ZY202611026',
        patientId: 'p3',
        name: '王五',
        sex: '男',
        age: 59,
        ageMonth: 6,
        dept: '内分泌科',
        ward: '内分泌一区',
        bed: '05床',
        qty: 2,
        lineStatus: 'exception',
        exceptionNote: '患者临时禁食，暂停配制',
        exceptionAt: '2026-12-09 09:10',
        exceptionBy: '王配制',
      }),
    ],
  },
  {
    id: 'wo2',
    woNo: 'PG20261209002',
    createdAt: '2026-12-09 09:05',
    createdDate: '2026-12-09',
    creator: '王配制',
    status: 'preparing',
    items: [
      prepWoItem({
        id: 'wi7',
        orderId: 'pr8',
        product: '高蛋白肠内营养混悬液（配制）',
        form: '液',
        volume: '180ml',
        execDate: '2026-12-09',
        execMeal: '早餐',
        hospNo: 'ZY202611018',
        patientId: 'p2',
        name: '李四',
        sex: '女',
        age: 54,
        ageMonth: 2,
        dept: '普外科',
        ward: '外科二区',
        bed: '12床',
        qty: 2,
      }),
      prepWoItem({
        id: 'wi8',
        orderId: 'pr9',
        product: '高蛋白肠内营养混悬液（配制）',
        form: '液',
        volume: '180ml',
        execDate: '2026-12-09',
        execMeal: '早餐',
        hospNo: 'ZY202611001',
        patientId: 'p1',
        name: '张三',
        sex: '男',
        age: 68,
        ageMonth: 4,
        dept: '内分泌科',
        ward: '内分泌一区',
        bed: '08床',
        qty: 1,
      }),
      prepWoItem({
        id: 'wi9',
        orderId: 'pr10',
        product: '匀浆膳全营养粉（配制）',
        form: '粉',
        volume: '300ml',
        execDate: '2026-12-09',
        execMeal: '午餐',
        hospNo: 'ZY202611052',
        patientId: 'p6',
        name: '孙八',
        sex: '女',
        age: 47,
        ageMonth: 3,
        dept: '肾内科',
        ward: '内科一区',
        bed: '21床',
        qty: 2,
      }),
    ],
  },
  {
    id: 'wo3',
    woNo: 'PG20261208003',
    createdAt: '2026-12-08 14:40',
    createdDate: '2026-12-08',
    creator: '李技师',
    status: 'done',
    items: [
      prepWoItem({
        id: 'wi10',
        orderId: 'pr4',
        product: '要素膳（配制）',
        form: '液',
        volume: '300ml',
        execDate: '2026-12-08',
        execMeal: '午餐',
        hospNo: 'ZY202611026',
        patientId: 'p3',
        name: '王五',
        sex: '男',
        age: 59,
        ageMonth: 6,
        dept: '内分泌科',
        ward: '内分泌一区',
        bed: '05床',
        qty: 2,
      }),
      prepWoItem({
        id: 'wi11',
        orderId: 'pr4b',
        product: '要素膳（配制）',
        form: '液',
        volume: '300ml',
        execDate: '2026-12-08',
        execMeal: '午餐',
        hospNo: 'ZY202611026',
        patientId: 'p3',
        name: '王五',
        sex: '男',
        age: 59,
        ageMonth: 6,
        dept: '内分泌科',
        ward: '内分泌一区',
        bed: '05床',
        qty: 1,
      }),
      prepWoItem({
        id: 'wi12',
        orderId: 'pr14',
        product: '要素膳（配制）',
        form: '液',
        volume: '300ml',
        execDate: '2026-12-08',
        execMeal: '晚餐',
        hospNo: 'ZY202611052',
        patientId: 'p6',
        name: '孙八',
        sex: '女',
        age: 47,
        ageMonth: 3,
        dept: '肾内科',
        ward: '内科一区',
        bed: '21床',
        qty: 2,
      }),
    ],
  },
  {
    id: 'wo4',
    woNo: 'PG20261207004',
    createdAt: '2026-12-07 10:15',
    createdDate: '2026-12-07',
    creator: '李技师',
    status: 'done',
    items: [
      prepWoItem({
        id: 'wi13',
        orderId: 'pr-old1',
        product: '肿瘤高蛋白配制粉',
        form: '粉',
        volume: '250ml',
        execDate: '2026-12-07',
        execMeal: '早餐',
        hospNo: 'ZY202611040',
        patientId: 'p5',
        name: '钱七',
        sex: '男',
        age: 62,
        ageMonth: 1,
        dept: '肿瘤科',
        ward: '肿瘤三区',
        bed: '15床',
        qty: 4,
        lineStatus: 'exception',
        exceptionNote: '原料缺货，改日配制',
        exceptionAt: '2026-12-07 11:00',
        exceptionBy: '李技师',
      }),
      prepWoItem({
        id: 'wi14',
        orderId: 'pr-old2',
        product: '低脂肠内营养液（配制）',
        form: '液',
        volume: '200ml',
        execDate: '2026-12-07',
        execMeal: '午餐',
        hospNo: 'ZY202611001',
        patientId: 'p1',
        name: '张三',
        sex: '男',
        age: 68,
        ageMonth: 4,
        dept: '内分泌科',
        ward: '内分泌一区',
        bed: '08床',
        qty: 1,
      }),
    ],
  },
]

window.prepWoHasException = function (wo) {
  return (wo.items || []).some(function (it) {
    return it.lineStatus === 'exception'
  })
}

window.prepWoQtySum = function (wo) {
  return (wo.items || []).reduce(function (s, it) {
    return s + (Number(it.qty) || 0)
  }, 0)
}

window.prepWoExecDateText = function (wo) {
  var dates = []
  ;(wo.items || []).forEach(function (it) {
    if (it.execDate && dates.indexOf(it.execDate) < 0) dates.push(it.execDate)
  })
  dates.sort()
  if (!dates.length) return '-'
  if (dates.length === 1) return dates[0]
  return dates[0] + ' ~ ' + dates[dates.length - 1]
}

window.prepWoUnitText = function (wo) {
  var units = {}
  ;(wo.items || []).forEach(function (it) {
    var u = it.unit || '袋'
    units[u] = (units[u] || 0) + (Number(it.qty) || 0)
  })
  return Object.keys(units)
    .map(function (u) {
      return units[u] + u
    })
    .join(' / ')
}

/**
 * 执行合并：按 productKey 分组；组内按 patientId+productKey+execDate+execMeal+lineStatus 合并
 * 异常行不与正常行混并
 */
window.buildPrepWoMergeGroups = function (items) {
  var groupMap = {}
  var groupOrder = []
  ;(items || []).forEach(function (it) {
    var gk = it.productKey
    if (!groupMap[gk]) {
      groupMap[gk] = {
        productKey: gk,
        productLabel: it.productLabel,
        product: it.product,
        form: it.form,
        volume: it.volume,
        rows: [],
        rowMap: {},
      }
      groupOrder.push(gk)
    }
    var g = groupMap[gk]
    var rk =
      it.patientId +
      '|' +
      it.productKey +
      '|' +
      it.execDate +
      '|' +
      it.execMeal +
      '|' +
      (it.lineStatus || 'normal')
    if (!g.rowMap[rk]) {
      var row = {
        mergeKey: rk,
        productKey: it.productKey,
        productLabel: it.productLabel,
        product: it.product,
        form: it.form,
        volume: it.volume,
        execDate: it.execDate,
        execMeal: it.execMeal,
        patientId: it.patientId,
        name: it.name,
        sex: it.sex,
        age: it.age,
        ageMonth: it.ageMonth,
        hospNo: it.hospNo,
        dept: it.dept,
        ward: it.ward,
        bed: it.bed,
        unit: it.unit,
        lineStatus: it.lineStatus || 'normal',
        exceptionNote: it.exceptionNote || '',
        exceptionAt: it.exceptionAt || '',
        exceptionBy: it.exceptionBy || '',
        qty: 0,
        orderCount: 0,
        itemIds: [],
        items: [],
      }
      g.rowMap[rk] = row
      g.rows.push(row)
    }
    var row = g.rowMap[rk]
    row.qty += Number(it.qty) || 0
    row.orderCount += 1
    row.itemIds.push(it.id)
    row.items.push(it)
    if (it.lineStatus === 'exception' && it.exceptionNote) {
      row.exceptionNote = it.exceptionNote
      row.exceptionAt = it.exceptionAt
      row.exceptionBy = it.exceptionBy
    }
  })
  return groupOrder.map(function (gk) {
    var g = groupMap[gk]
    var qtySum = g.rows.reduce(function (s, r) {
      return s + r.qty
    }, 0)
    var unit = (g.rows[0] && g.rows[0].unit) || '袋'
    return {
      productKey: g.productKey,
      productLabel: g.productLabel,
      product: g.product,
      form: g.form,
      volume: g.volume,
      qtySum: qtySum,
      unit: unit,
      rows: g.rows,
    }
  })
}
