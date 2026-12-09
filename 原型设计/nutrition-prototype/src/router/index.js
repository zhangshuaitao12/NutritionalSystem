import { createRouter, createWebHistory } from 'vue-router'
import AppLayout from '../layouts/AppLayout.vue'

const Placeholder = () => import('../views/PlaceholderView.vue')

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      component: AppLayout,
      redirect: '/workbench',
      children: [
        {
          path: 'workbench',
          name: 'workbench',
          component: () => import('../views/WorkbenchView.vue'),
          meta: { title: '个人工作台' },
        },
        // 综合查询
        { path: 'query/timeline', component: Placeholder, meta: { title: '病历总览查询' } },
        { path: 'query/orders', component: Placeholder, meta: { title: '历次医嘱查询' } },
        // 住院医生站（静态路径必须在 :id 之前）
        {
          path: 'patients/in',
          name: 'patients-in',
          component: () => import('../views/patients/InpatientListView.vue'),
          meta: { title: '在院患者' },
        },
        { path: 'patients/out', component: Placeholder, meta: { title: '出院患者' } },
        { path: 'patients/group', component: Placeholder, meta: { title: '工作组患者' } },
        { path: 'patients/group-mgmt', component: Placeholder, meta: { title: '工作组管理' } },
        {
          path: 'patients/:id',
          name: 'patient-detail',
          component: () => import('../views/patients/PatientDetailView.vue'),
          meta: { title: '患者详情' },
        },
        { path: 'tasks/rounds', component: Placeholder, meta: { title: '查房任务' } },
        { path: 'tasks/consult', component: Placeholder, meta: { title: '会诊列表' } },
        { path: 'tasks/rescreen', component: Placeholder, meta: { title: '筛评复查' } },
        // 门诊医生站
        { path: 'outpatient/patients', component: Placeholder, meta: { title: '门诊患者' } },
        { path: 'outpatient/screen', component: Placeholder, meta: { title: '门诊筛评任务' } },
        // 诊疗中心
        { path: 'clinic/screen', component: Placeholder, meta: { title: '营养筛评' } },
        { path: 'clinic/diagnosis', component: Placeholder, meta: { title: '营养诊断' } },
        { path: 'clinic/treatment', component: Placeholder, meta: { title: '营养治疗' } },
        { path: 'clinic/rounds', component: Placeholder, meta: { title: '查房登记' } },
        { path: 'clinic/educate', component: Placeholder, meta: { title: '营养宣教' } },
        { path: 'clinic/monitor', component: Placeholder, meta: { title: '监测中心' } },
        // 审批 / 收费 / 配制 / 配送
        { path: 'approve/orders', component: Placeholder, meta: { title: '医嘱审核' } },
        { path: 'billing/charge', component: Placeholder, meta: { title: '收费充值' } },
        { path: 'billing/records', component: Placeholder, meta: { title: '收退费记录' } },
        { path: 'billing/accounts', component: Placeholder, meta: { title: '账户管理' } },
        { path: 'billing/daily', component: Placeholder, meta: { title: '日结单' } },
        { path: 'prepare/list', component: Placeholder, meta: { title: '配制列表' } },
        { path: 'prepare/orders', component: Placeholder, meta: { title: '配制工单' } },
        { path: 'delivery/list', component: Placeholder, meta: { title: '配送列表' } },
        { path: 'delivery/orders', component: Placeholder, meta: { title: '配送工单' } },
        // P1
        { path: 'maternity/list', component: Placeholder, meta: { title: '孕产妇列表' } },
        { path: 'maternity/risk', component: Placeholder, meta: { title: '孕期风险筛评' } },
        { path: 'maternity/report', component: Placeholder, meta: { title: '孕产妇报告' } },
        { path: 'disease/list', component: Placeholder, meta: { title: '专病患者列表' } },
        { path: 'disease/visit', component: Placeholder, meta: { title: '回访计划' } },
        { path: 'disease/follow', component: Placeholder, meta: { title: '复诊计划' } },
        { path: 'qc/board', component: Placeholder, meta: { title: '质控看板' } },
        { path: 'qc/month', component: Placeholder, meta: { title: '质控月报' } },
        { path: 'qc/adverse', component: Placeholder, meta: { title: '不良事件上报' } },
        { path: 'stats/stock', component: Placeholder, meta: { title: '库存统计' } },
        { path: 'stats/finance', component: Placeholder, meta: { title: '财务统计' } },
        { path: 'stats/work', component: Placeholder, meta: { title: '工作统计' } },
        // 商品 / 设置
        { path: 'goods/list', component: Placeholder, meta: { title: '商品列表' } },
        { path: 'goods/stock', component: Placeholder, meta: { title: '库存管理' } },
        { path: 'goods/purchase', component: Placeholder, meta: { title: '采购申请' } },
        { path: 'goods/supplier', component: Placeholder, meta: { title: '供应商管理' } },
        { path: 'settings', redirect: '/settings/org' },
        { path: 'settings/org', component: Placeholder, meta: { title: '机构信息' } },
        { path: 'settings/users', component: Placeholder, meta: { title: '用户角色' } },
        { path: 'settings/dict', component: Placeholder, meta: { title: '业务字典' } },
        { path: 'settings/templates', component: Placeholder, meta: { title: '预制模版' } },
        {
          path: 'ui-kit',
          name: 'ui-kit',
          component: () => import('../views/UiKitView.vue'),
          meta: { title: 'UI 组件库' },
        },
      ],
    },
  ],
})

router.afterEach((to) => {
  document.title = to.meta.title
    ? `${to.meta.title} · 华医汇宇智能营养诊疗系统`
    : '华医汇宇智能营养诊疗系统 · 原型'
})

export default router
