import Vue from 'vue'
import ElementUI from 'element-ui'
import 'element-ui/lib/theme-chalk/index.css'
import App from './App.vue'
import router from './router'
import './styles/app.css'
import { formatDate, formatDateTime } from '@/utils/datetime'

Vue.use(ElementUI, { size: 'small' })
Vue.config.productionTip = false
Vue.filter('datetime', formatDateTime)
Vue.filter('date', formatDate)

new Vue({
  router,
  render: h => h(App)
}).$mount('#app')
