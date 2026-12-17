import Vue from 'vue'
import Router from 'vue-router'
import store from '../store'
import Layout from '../layout/Index.vue'

Vue.use(Router)

const router = new Router({
  mode: 'hash',
  routes: [
    {
      path: '/login',
      name: 'Login',
      component: () => import('../views/login/Index.vue')
    },
    {
      path: '/',
      component: Layout,
      redirect: '/approval',
      children: [
        { path: 'approval', name: 'Approval', component: () => import('../views/approval/Index.vue'), meta: { title: '审批管理' } },
        { path: 'data/screening', name: 'Screening', component: () => import('../views/data/Screening.vue'), meta: { title: '营养筛查' } },
        { path: 'data/diagnosis', name: 'Diagnosis', component: () => import('../views/data/Diagnosis.vue'), meta: { title: '营养诊断' } },
        { path: 'data/setting', name: 'Setting', component: () => import('../views/data/Setting.vue'), meta: { title: '营养设定' } },
        { path: 'data/order', name: 'Order', component: () => import('../views/data/Order.vue'), meta: { title: '营养医嘱' } },
        { path: 'warehouse', name: 'Warehouse', component: () => import('../views/warehouse/Index.vue'), meta: { title: '院区仓库' } },
        { path: 'org', name: 'Org', component: () => import('../views/org/Index.vue'), meta: { title: '组织机构' } },
        { path: 'user', name: 'User', component: () => import('../views/user/Index.vue'), meta: { title: '用户管理' } },
        { path: 'role', name: 'Role', component: () => import('../views/role/Index.vue'), meta: { title: '角色管理' } },
        { path: 'system/dict', name: 'Dict', component: () => import('../views/system/Dict.vue'), meta: { title: '字典表管理' } }
      ]
    }
  ]
})

router.beforeEach((to, from, next) => {
  if (to.path !== '/login' && !store.state.token) {
    next('/login')
  } else if (to.path === '/login' && store.state.token) {
    next('/')
  } else {
    next()
  }
})

export default router
