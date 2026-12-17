import axios from 'axios'
import { Message } from 'element-ui'
import router from '@/router'
import { clearAuth, getToken } from '@/auth/session'
import { normalizeDateFields } from '@/utils/datetime'

const http = axios.create({
  baseURL: '/api',
  timeout: 15000
})

http.interceptors.request.use((config) => {
  const token = getToken()
  if (token) {
    config.headers.Authorization = 'Bearer ' + token
  }
  return config
})

http.interceptors.response.use(
  (resp) => {
    const body = normalizeDateFields(resp.data)
    if (body && typeof body.code === 'number' && body.code !== 200) {
      if (body.code === 401) {
        clearAuth()
        router.replace({ name: 'login' })
      }
      Message.error(body.message || '请求失败')
      return Promise.reject(body)
    }
    return body
  },
  (err) => {
    const msg = (err.response && err.response.data && err.response.data.message) || err.message || '网络错误'
    Message.error(msg)
    return Promise.reject(err)
  }
)

export default http
