import Vue from 'vue'
import VueRouter from 'vue-router'
import { getToken } from '@/auth/session'

Vue.use(VueRouter)

const routes = [
  {
    path: '/login',
    name: 'login',
    component: () => import('@/views/Login.vue'),
    meta: { public: true }
  },
  {
    path: '/',
    component: () => import('@/layout/MainLayout.vue'),
    redirect: '/workbench',
    children: [
      {
        path: 'workbench',
        name: 'workbench',
        component: () => import('@/views/Workbench.vue'),
        meta: { title: '工作站', page: 'workbench' }
      },
      {
        path: 'patients-in',
        name: 'patients-in',
        component: () => import('@/views/PatientsIn.vue'),
        meta: { title: '在院患者', page: 'patients-in' }
      },
      {
        path: 'patients-out',
        name: 'patients-out',
        component: () => import('@/views/PatientsOut.vue'),
        meta: { title: '出院患者', page: 'patients-out' }
      },
      {
        path: 'patients-group',
        name: 'patients-group',
        component: () => import('@/views/PatientsGroup.vue'),
        meta: { title: '工作组患者', page: 'patients-group' }
      },
      {
        path: 'patients-group-mgmt',
        name: 'patients-group-mgmt',
        component: () => import('@/views/WorkgroupMgmt.vue'),
        meta: { title: '工作组管理', page: 'patients-group-mgmt' }
      },
      {
        path: 'rounds-tasks',
        name: 'rounds-tasks',
        component: () => import('@/views/RoundsTasks.vue'),
        meta: { title: '查房任务', page: 'tasks-rounds' }
      },
      {
        path: 'consult-list',
        name: 'consult-list',
        component: () => import('@/views/ConsultList.vue'),
        meta: { title: '会诊列表', page: 'tasks-consult' }
      },
      {
        path: 'rescreen-tasks',
        name: 'rescreen-tasks',
        component: () => import('@/views/RescreenTasks.vue'),
        meta: { title: '筛评复查', page: 'tasks-rescreen' }
      },
      {
        path: 'prepare-list',
        name: 'prepare-list',
        component: () => import('@/views/PrepareList.vue'),
        meta: { title: '配制列表', page: 'prepare-list' }
      },
      {
        path: 'prepare-orders',
        name: 'prepare-orders',
        component: () => import('@/views/PrepareOrders.vue'),
        meta: { title: '配制工单', page: 'prepare-orders' }
      },
      {
        path: 'delivery-list',
        name: 'delivery-list',
        component: () => import('@/views/DeliveryList.vue'),
        meta: { title: '配送列表', page: 'delivery-list' }
      },
      {
        path: 'delivery-orders',
        name: 'delivery-orders',
        component: () => import('@/views/DeliveryOrders.vue'),
        meta: { title: '配送工单', page: 'delivery-orders' }
      },
      {
        path: 'patients/:id',
        name: 'patient-detail',
        component: () => import('@/views/PatientDetail.vue'),
        meta: { title: '患者详情', page: 'patients-in' }
      },
      {
        path: 'encounters/:id',
        redirect: (to) => ({ name: 'patient-detail', params: { id: to.params.id }, query: to.query })
      },
      {
        path: 'placeholder/:page',
        name: 'placeholder',
        component: () => import('@/views/Placeholder.vue'),
        meta: { title: '功能占位' }
      }
    ]
  }
]

const router = new VueRouter({
  mode: 'history',
  routes
})

router.beforeEach((to, from, next) => {
  if (to.meta.public) {
    next()
    return
  }
  if (!getToken()) {
    next({ name: 'login', query: { redirect: to.fullPath } })
    return
  }
  next()
})

export default router
