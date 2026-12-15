/**
 * 侧栏菜单 → 纯 HTML 文件映射
 * href 为相对路径，保证 file:// 双击可打开
 */
window.menuGroups = [
  { key: 'workstation', title: '工作站', icon: 'home', href: 'index.html', page: 'workbench' },
  {
    key: 'query',
    title: '综合查询',
    icon: 'search',
    children: [
      { key: 'query-timeline', title: '病历总览查询', href: 'placeholder.html?title=病历总览查询', page: 'query-timeline' },
      { key: 'query-orders', title: '历次医嘱查询', href: 'placeholder.html?title=历次医嘱查询', page: 'query-orders' },
    ],
  },
  {
    key: 'inpatient',
    title: '住院医生站',
    icon: 'inpatient',
    children: [
      { key: 'inpatients', title: '在院患者', href: 'patients-in.html', page: 'patients-in' },
      { key: 'discharged', title: '出院患者', href: 'placeholder.html?title=出院患者', page: 'patients-out' },
      { key: 'workgroup', title: '工作组患者', href: 'placeholder.html?title=工作组患者', page: 'patients-group' },
      { key: 'workgroup-mgmt', title: '工作组管理', href: 'placeholder.html?title=工作组管理', page: 'patients-group-mgmt' },
      { key: 'rounds', title: '查房任务', href: 'rounds-tasks.html', page: 'tasks-rounds' },
      { key: 'consult', title: '会诊列表', href: 'consult-list.html', page: 'tasks-consult' },
      { key: 'rescreen', title: '筛评复查', href: 'placeholder.html?title=筛评复查', page: 'tasks-rescreen' },
    ],
  },
  {
    key: 'outpatient',
    title: '门诊医生站',
    icon: 'outpatient',
    children: [
      { key: 'op-patients', title: '门诊患者', href: 'placeholder.html?title=门诊患者', page: 'op-patients' },
      { key: 'op-screen', title: '门诊筛评任务', href: 'placeholder.html?title=门诊筛评任务', page: 'op-screen' },
    ],
  },
  {
    key: 'clinic',
    title: '诊疗中心',
    icon: 'medical',
    children: [
      { key: 'screen', title: '营养筛评', href: 'placeholder.html?title=营养筛评', page: 'clinic-screen' },
      { key: 'diagnosis', title: '营养诊断', href: 'placeholder.html?title=营养诊断', page: 'clinic-diagnosis' },
      { key: 'treatment', title: '营养治疗', href: 'placeholder.html?title=营养治疗', page: 'clinic-treatment' },
      { key: 'round-reg', title: '查房登记', href: 'rounds-tasks.html', page: 'tasks-rounds' },
      { key: 'educate', title: '营养宣教', href: 'patient-detail.html?id=p1&tab=edu', page: 'patients-in' },
      { key: 'monitor', title: '监测中心', href: 'patient-detail.html?id=p1&tab=monitor', page: 'patients-in' },
    ],
  },
  {
    key: 'approve',
    title: '审批中心',
    icon: 'approve',
    children: [{ key: 'order-audit', title: '医嘱审核', href: 'placeholder.html?title=医嘱审核', page: 'approve-orders' }],
  },
  {
    key: 'billing',
    title: '收费中心',
    icon: 'billing',
    children: [
      { key: 'charge', title: '收费充值', href: 'placeholder.html?title=收费充值', page: 'billing-charge' },
      { key: 'refund', title: '收退费记录', href: 'placeholder.html?title=收退费记录', page: 'billing-records' },
      { key: 'account', title: '账户管理', href: 'placeholder.html?title=账户管理', page: 'billing-accounts' },
      { key: 'daily', title: '日结单', href: 'placeholder.html?title=日结单', page: 'billing-daily' },
    ],
  },
  {
    key: 'prepare',
    title: '配制中心',
    icon: 'prepare',
    children: [
      { key: 'prep-list', title: '配制列表', href: 'prepare-list.html', page: 'prepare-list' },
      { key: 'prep-order', title: '配制工单', href: 'prepare-orders.html', page: 'prepare-orders' },
    ],
  },
  {
    key: 'delivery',
    title: '配送中心',
    icon: 'delivery',
    children: [
      { key: 'del-list', title: '配送列表', href: 'delivery-list.html', page: 'delivery-list' },
      { key: 'del-order', title: '配送工单', href: 'placeholder.html?title=配送工单', page: 'delivery-orders' },
    ],
  },
  {
    key: 'maternity',
    title: '孕产妇管理',
    icon: 'maternity',
    badge: 'P1',
    children: [
      { key: 'mat-list', title: '孕产妇列表', href: 'placeholder.html?title=孕产妇列表', page: 'maternity-list' },
      { key: 'mat-risk', title: '孕期风险筛评', href: 'placeholder.html?title=孕期风险筛评', page: 'maternity-risk' },
      { key: 'mat-report', title: '孕产妇报告', href: 'placeholder.html?title=孕产妇报告', page: 'maternity-report' },
    ],
  },
  {
    key: 'disease',
    title: '专病管理',
    icon: 'disease',
    badge: 'P1',
    children: [
      { key: 'disease-list', title: '专病患者列表', href: 'placeholder.html?title=专病患者列表', page: 'disease-list' },
      { key: 'disease-visit', title: '回访计划', href: 'placeholder.html?title=回访计划', page: 'disease-visit' },
      { key: 'disease-follow', title: '复诊计划', href: 'placeholder.html?title=复诊计划', page: 'disease-follow' },
    ],
  },
  {
    key: 'qc',
    title: '质控中心',
    icon: 'qc',
    badge: 'P1',
    children: [
      { key: 'qc-board', title: '质控看板', href: 'placeholder.html?title=质控看板', page: 'qc-board' },
      { key: 'qc-month', title: '质控月报', href: 'placeholder.html?title=质控月报', page: 'qc-month' },
      { key: 'qc-ae', title: '不良事件上报', href: 'placeholder.html?title=不良事件上报', page: 'qc-adverse' },
    ],
  },
  {
    key: 'stats',
    title: '数据统计',
    icon: 'stats',
    badge: 'P1',
    children: [
      { key: 'stats-stock', title: '库存统计', href: 'placeholder.html?title=库存统计', page: 'stats-stock' },
      { key: 'stats-finance', title: '财务统计', href: 'placeholder.html?title=财务统计', page: 'stats-finance' },
      { key: 'stats-work', title: '工作统计', href: 'placeholder.html?title=工作统计', page: 'stats-work' },
    ],
  },
  {
    key: 'goods',
    title: '商品进销存',
    icon: 'goods',
    children: [
      { key: 'goods-list', title: '商品列表', href: 'placeholder.html?title=商品列表', page: 'goods-list' },
      { key: 'stock', title: '库存管理', href: 'placeholder.html?title=库存管理', page: 'goods-stock' },
      { key: 'purchase', title: '采购申请', href: 'placeholder.html?title=采购申请', page: 'goods-purchase' },
      { key: 'supplier', title: '供应商管理', href: 'placeholder.html?title=供应商管理', page: 'goods-supplier' },
    ],
  },
  {
    key: 'settings',
    title: '基础设置',
    icon: 'settings',
    children: [
      { key: 'set-org', title: '机构信息', href: 'placeholder.html?title=机构信息', page: 'settings-org' },
      { key: 'set-user', title: '用户角色', href: 'placeholder.html?title=用户角色', page: 'settings-users' },
      { key: 'set-dict', title: '业务字典', href: 'placeholder.html?title=业务字典', page: 'settings-dict' },
      { key: 'set-tpl', title: '预制模版', href: 'placeholder.html?title=预制模版', page: 'settings-templates' },
    ],
  },
  { key: 'ui-kit', title: 'UI 组件库', icon: 'widgets', href: 'ui-kit.html', page: 'ui-kit' },
]
