/**
 * 侧栏菜单（静态原型）
 * icon 对应 HyIcon 面性扁平图标 name
 */
export const menuGroups = [
  {
    key: 'workstation',
    title: '工作站',
    icon: 'home',
    path: '/workbench',
  },
  {
    key: 'query',
    title: '综合查询',
    icon: 'search',
    children: [
      { key: 'query-timeline', title: '病历总览查询', path: '/query/timeline' },
      { key: 'query-orders', title: '历次医嘱查询', path: '/query/orders' },
    ],
  },
  {
    key: 'inpatient',
    title: '住院医生站',
    icon: 'inpatient',
    children: [
      { key: 'inpatients', title: '在院患者', path: '/patients/in' },
      { key: 'discharged', title: '出院患者', path: '/patients/out' },
      { key: 'workgroup', title: '工作组患者', path: '/patients/group' },
      { key: 'workgroup-mgmt', title: '工作组管理', path: '/patients/group-mgmt' },
      { key: 'rounds', title: '查房任务', path: '/tasks/rounds' },
      { key: 'consult', title: '会诊列表', path: '/tasks/consult' },
      { key: 'rescreen', title: '筛评复查', path: '/tasks/rescreen' },
    ],
  },
  {
    key: 'outpatient',
    title: '门诊医生站',
    icon: 'outpatient',
    children: [
      { key: 'op-patients', title: '门诊患者', path: '/outpatient/patients' },
      { key: 'op-screen', title: '门诊筛评任务', path: '/outpatient/screen' },
    ],
  },
  {
    key: 'clinic',
    title: '诊疗中心',
    icon: 'medical',
    children: [
      { key: 'screen', title: '营养筛评', path: '/clinic/screen' },
      { key: 'diagnosis', title: '营养诊断', path: '/clinic/diagnosis' },
      { key: 'treatment', title: '营养治疗', path: '/clinic/treatment' },
      { key: 'round-reg', title: '查房登记', path: '/clinic/rounds' },
      { key: 'educate', title: '营养宣教', path: '/clinic/educate' },
      { key: 'monitor', title: '监测中心', path: '/clinic/monitor' },
    ],
  },
  {
    key: 'approve',
    title: '审批中心',
    icon: 'approve',
    children: [
      { key: 'order-audit', title: '医嘱审核', path: '/approve/orders' },
    ],
  },
  {
    key: 'billing',
    title: '收费中心',
    icon: 'billing',
    children: [
      { key: 'charge', title: '收费充值', path: '/billing/charge' },
      { key: 'refund', title: '收退费记录', path: '/billing/records' },
      { key: 'account', title: '账户管理', path: '/billing/accounts' },
      { key: 'daily', title: '日结单', path: '/billing/daily' },
    ],
  },
  {
    key: 'prepare',
    title: '配制中心',
    icon: 'prepare',
    children: [
      { key: 'prep-list', title: '配制列表', path: '/prepare/list' },
      { key: 'prep-order', title: '配制工单', path: '/prepare/orders' },
    ],
  },
  {
    key: 'delivery',
    title: '配送中心',
    icon: 'delivery',
    children: [
      { key: 'del-list', title: '配送列表', path: '/delivery/list' },
      { key: 'del-order', title: '配送工单', path: '/delivery/orders' },
    ],
  },
  {
    key: 'maternity',
    title: '孕产妇管理',
    icon: 'maternity',
    badge: 'P1',
    children: [
      { key: 'mat-list', title: '孕产妇列表', path: '/maternity/list' },
      { key: 'mat-risk', title: '孕期风险筛评', path: '/maternity/risk' },
      { key: 'mat-report', title: '孕产妇报告', path: '/maternity/report' },
    ],
  },
  {
    key: 'disease',
    title: '专病管理',
    icon: 'disease',
    badge: 'P1',
    children: [
      { key: 'disease-list', title: '专病患者列表', path: '/disease/list' },
      { key: 'disease-visit', title: '回访计划', path: '/disease/visit' },
      { key: 'disease-follow', title: '复诊计划', path: '/disease/follow' },
    ],
  },
  {
    key: 'qc',
    title: '质控中心',
    icon: 'qc',
    badge: 'P1',
    children: [
      { key: 'qc-board', title: '质控看板', path: '/qc/board' },
      { key: 'qc-month', title: '质控月报', path: '/qc/month' },
      { key: 'qc-ae', title: '不良事件上报', path: '/qc/adverse' },
    ],
  },
  {
    key: 'stats',
    title: '数据统计',
    icon: 'stats',
    badge: 'P1',
    children: [
      { key: 'stats-stock', title: '库存统计', path: '/stats/stock' },
      { key: 'stats-finance', title: '财务统计', path: '/stats/finance' },
      { key: 'stats-work', title: '工作统计', path: '/stats/work' },
    ],
  },
  {
    key: 'goods',
    title: '商品进销存',
    icon: 'goods',
    children: [
      { key: 'goods-list', title: '商品列表', path: '/goods/list' },
      { key: 'stock', title: '库存管理', path: '/goods/stock' },
      { key: 'purchase', title: '采购申请', path: '/goods/purchase' },
      { key: 'supplier', title: '供应商管理', path: '/goods/supplier' },
    ],
  },
  {
    key: 'settings',
    title: '基础设置',
    icon: 'settings',
    children: [
      { key: 'set-org', title: '机构信息', path: '/settings/org' },
      { key: 'set-user', title: '用户角色', path: '/settings/users' },
      { key: 'set-dict', title: '业务字典', path: '/settings/dict' },
      { key: 'set-tpl', title: '预制模版', path: '/settings/templates' },
    ],
  },
  {
    key: 'ui-kit',
    title: 'UI 组件库',
    icon: 'widgets',
    path: '/ui-kit',
  },
]

export function findMenuByPath(path) {
  for (const group of menuGroups) {
    if (group.path === path) {
      return { group, item: group }
    }
    if (group.children) {
      const item = group.children.find((c) => c.path === path)
      if (item) return { group, item }
    }
  }
  return null
}
