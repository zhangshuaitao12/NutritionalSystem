/** 侧栏菜单（对齐原型 html/js/menu.js；已实现页走真实路由，其余进占位页） */
export const menuGroups = [
  { key: 'workstation', title: '工作站', icon: 'home', route: '/workbench', page: 'workbench' },
  {
    key: 'query',
    title: '综合查询',
    icon: 'search',
    children: [
      { key: 'query-timeline', title: '病历总览查询', page: 'query-timeline' },
      { key: 'query-orders', title: '历次医嘱查询', page: 'query-orders' }
    ]
  },
  {
    key: 'inpatient',
    title: '住院医生站',
    icon: 'inpatient',
    children: [
      { key: 'inpatients', title: '在院患者', route: '/patients-in', page: 'patients-in' },
      { key: 'discharged', title: '出院患者', route: '/patients-out', page: 'patients-out' },
      { key: 'workgroup', title: '工作组患者', route: '/patients-group', page: 'patients-group' },
      { key: 'workgroup-mgmt', title: '工作组管理', route: '/patients-group-mgmt', page: 'patients-group-mgmt' },
      { key: 'rounds', title: '查房任务', route: '/rounds-tasks', page: 'tasks-rounds' },
      { key: 'consult', title: '会诊列表', route: '/consult-list', page: 'tasks-consult' },
      { key: 'rescreen', title: '筛评复查', route: '/rescreen-tasks', page: 'tasks-rescreen' }
    ]
  },
  {
    key: 'outpatient',
    title: '门诊医生站',
    icon: 'outpatient',
    children: [
      { key: 'op-patients', title: '门诊患者', page: 'op-patients' },
      { key: 'op-screen', title: '门诊筛评任务', page: 'op-screen' }
    ]
  },
  {
    key: 'clinic',
    title: '诊疗中心',
    icon: 'medical',
    children: [
      { key: 'screen', title: '营养筛评', page: 'clinic-screen' },
      { key: 'diagnosis', title: '营养诊断', page: 'clinic-diagnosis' },
      { key: 'treatment', title: '营养治疗', page: 'clinic-treatment' },
      { key: 'round-reg', title: '查房登记', route: '/rounds-tasks', page: 'tasks-rounds' },
      { key: 'educate', title: '营养宣教', route: '/patients-in?hint=edu', page: 'patients-in' },
      { key: 'monitor', title: '监测中心', page: 'clinic-monitor' }
    ]
  },
  {
    key: 'approve',
    title: '审批中心',
    icon: 'approve',
    children: [{ key: 'order-audit', title: '医嘱审核', page: 'approve-orders' }]
  },
  {
    key: 'billing',
    title: '收费中心',
    icon: 'billing',
    children: [
      { key: 'charge', title: '收费充值', page: 'billing-charge' },
      { key: 'refund', title: '收退费记录', page: 'billing-records' },
      { key: 'account', title: '账户管理', page: 'billing-accounts' },
      { key: 'daily', title: '日结单', page: 'billing-daily' }
    ]
  },
  {
    key: 'prepare',
    title: '配制中心',
    icon: 'prepare',
    children: [
      { key: 'prep-list', title: '配制列表', route: '/prepare-list', page: 'prepare-list' },
      { key: 'prep-order', title: '配制工单', route: '/prepare-orders', page: 'prepare-orders' }
    ]
  },
  {
    key: 'delivery',
    title: '配送中心',
    icon: 'delivery',
    children: [
      { key: 'del-list', title: '配送列表', route: '/delivery-list', page: 'delivery-list' },
      { key: 'del-order', title: '配送工单', route: '/delivery-orders', page: 'delivery-orders' }
    ]
  },
  {
    key: 'maternity',
    title: '孕产妇管理',
    icon: 'maternity',
    children: [
      { key: 'mat-list', title: '孕产妇列表', page: 'maternity-list' },
      { key: 'mat-risk', title: '孕期风险筛评', page: 'maternity-risk' },
      { key: 'mat-report', title: '孕产妇报告', page: 'maternity-report' }
    ]
  },
  {
    key: 'disease',
    title: '专病管理',
    icon: 'disease',
    children: [
      { key: 'disease-list', title: '专病患者列表', page: 'disease-list' },
      { key: 'disease-visit', title: '回访计划', page: 'disease-visit' },
      { key: 'disease-follow', title: '复诊计划', page: 'disease-follow' }
    ]
  },
  {
    key: 'qc',
    title: '质控中心',
    icon: 'qc',
    children: [
      { key: 'qc-board', title: '质控看板', page: 'qc-board' },
      { key: 'qc-month', title: '质控月报', page: 'qc-month' },
      { key: 'qc-ae', title: '不良事件上报', page: 'qc-adverse' }
    ]
  },
  {
    key: 'stats',
    title: '数据统计',
    icon: 'stats',
    children: [
      { key: 'stats-stock', title: '库存统计', page: 'stats-stock' },
      { key: 'stats-finance', title: '财务统计', page: 'stats-finance' },
      { key: 'stats-work', title: '工作统计', page: 'stats-work' }
    ]
  },
  {
    key: 'goods',
    title: '商品进销存',
    icon: 'goods',
    children: [
      { key: 'goods-list', title: '商品列表', page: 'goods-list' },
      { key: 'stock', title: '库存管理', page: 'goods-stock' },
      { key: 'purchase', title: '采购申请', page: 'goods-purchase' },
      { key: 'supplier', title: '供应商管理', page: 'goods-supplier' }
    ]
  },
  {
    key: 'settings',
    title: '基础设置',
    icon: 'settings',
    children: [
      { key: 'set-org', title: '机构信息', page: 'settings-org' },
      { key: 'set-user', title: '用户角色', page: 'settings-users' },
      { key: 'set-dict', title: '业务字典', page: 'settings-dict' },
      { key: 'set-tpl', title: '预制模版', page: 'settings-templates' }
    ]
  }
]

export function findMenuByPage(page) {
  for (let i = 0; i < menuGroups.length; i++) {
    const g = menuGroups[i]
    if (g.page === page) return { group: g, item: g }
    const children = g.children || []
    for (let j = 0; j < children.length; j++) {
      if (children[j].page === page) return { group: g, item: children[j] }
    }
  }
  return null
}

export function routeForItem(item) {
  if (item.route) return item.route
  return { path: '/placeholder/' + item.page, query: { title: item.title } }
}
