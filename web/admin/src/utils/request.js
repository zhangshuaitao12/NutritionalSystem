import axios from 'axios'
import { Message } from 'element-ui'
import router from '../router'
import store from '../store'

const service = axios.create({
  baseURL: '/api',
  timeout: 30000
})

service.interceptors.request.use(config => {
  const token = store.state.token
  if (token) {
    config.headers.Authorization = 'Bearer ' + token
  }
  return config
})

service.interceptors.response.use(
  response => {
    if (response.config.responseType === 'blob') {
      return response
    }
    const res = response.data
    if (res.code !== 200) {
      Message.error(res.message || '请求失败')
      if (res.code === 401) {
        store.commit('CLEAR_AUTH')
        router.push('/login')
      }
      return Promise.reject(new Error(res.message || '请求失败'))
    }
    return res
  },
  error => {
    const msg = (error.response && error.response.data && error.response.data.message) || error.message || '网络异常'
    if (error.response && error.response.status === 401) {
      store.commit('CLEAR_AUTH')
      router.push('/login')
    }
    Message.error(msg)
    return Promise.reject(error)
  }
)

export default service
