import request from '../utils/request'

export function login(data) {
  return request.post('/auth/login', data)
}

export function getUserInfo() {
  return request.get('/auth/info')
}

export function fetchUsers(params) {
  return request.get('/users', { params })
}
export function createUser(data) {
  return request.post('/users', data)
}
export function updateUser(data) {
  return request.put('/users', data)
}
export function deleteUser(id) {
  return request.delete(`/users/${id}`)
}
export function syncUsers() {
  return request.post('/users/sync')
}

export function fetchRoles(params) {
  return request.get('/roles', { params })
}
export function fetchAllRoles() {
  return request.get('/roles/all')
}
export function createRole(data) {
  return request.post('/roles', data)
}
export function updateRole(data) {
  return request.put('/roles', data)
}
export function deleteRole(id) {
  return request.delete(`/roles/${id}`)
}

export function fetchOrgTree(params) {
  return request.get('/orgs/tree', { params })
}
export function fetchAllOrgs() {
  return request.get('/orgs/all')
}
export function createOrg(data) {
  return request.post('/orgs', data)
}
export function updateOrg(data) {
  return request.put('/orgs', data)
}
export function deleteOrg(id) {
  return request.delete(`/orgs/${id}`)
}
export function syncOrgs() {
  return request.post('/orgs/sync')
}

export function fetchWarehouses(params) {
  return request.get('/warehouses', { params })
}
export function createWarehouse(data) {
  return request.post('/warehouses', data)
}
export function updateWarehouse(data) {
  return request.put('/warehouses', data)
}
export function deleteWarehouse(id) {
  return request.delete(`/warehouses/${id}`)
}

export function fetchApprovals(params) {
  return request.get('/approvals', { params })
}
export function createApproval(data) {
  return request.post('/approvals', data)
}
export function updateApproval(data) {
  return request.put('/approvals', data)
}
export function deleteApproval(id) {
  return request.delete(`/approvals/${id}`)
}

export function fetchDictTypes(params) {
  return request.get('/dicts/types', { params })
}
export function createDictType(data) {
  return request.post('/dicts/types', data)
}
export function updateDictType(data) {
  return request.put('/dicts/types', data)
}
export function deleteDictType(id) {
  return request.delete(`/dicts/types/${id}`)
}
export function fetchDictData(params) {
  return request.get('/dicts/data', { params })
}
export function fetchDictByType(dictType) {
  return request.get(`/dicts/data/${dictType}`)
}
export function createDictData(data) {
  return request.post('/dicts/data', data)
}
export function updateDictData(data) {
  return request.put('/dicts/data', data)
}
export function deleteDictData(id) {
  return request.delete(`/dicts/data/${id}`)
}

function nutritionApi(path) {
  return {
    list: params => request.get(`/nutrition/${path}`, { params }),
    create: data => request.post(`/nutrition/${path}`, data),
    update: data => request.put(`/nutrition/${path}`, data),
    remove: id => request.delete(`/nutrition/${path}/${id}`),
    export: () => request.get(`/nutrition/${path}/export`, { responseType: 'blob' }),
    import: file => {
      const form = new FormData()
      form.append('file', file)
      return request.post(`/nutrition/${path}/import`, form)
    }
  }
}

export const screeningApi = nutritionApi('screenings')
export const diagnosisApi = nutritionApi('diagnoses')
export const settingApi = nutritionApi('settings')
export const orderApi = nutritionApi('orders')
