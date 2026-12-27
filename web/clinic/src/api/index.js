import http from './http'

export function loginApi(username, password) {
  return http.post('/v1/auth/login', { username, password })
}

export function meApi() {
  return http.get('/v1/me')
}

export function listInpatientsApi(params) {
  return http.get('/v1/encounters/inpatients', { params })
}

export function listDischargedApi(params) {
  return http.get('/v1/encounters/discharged', { params })
}

export function listWorkgroupsApi() {
  return http.get('/v1/workgroups')
}

export function listMyWorkgroupsApi() {
  return http.get('/v1/workgroups/mine')
}

export function listWorkgroupUsersApi() {
  return http.get('/v1/workgroups/users')
}

export function listWorkgroupPatientsApi(params) {
  return http.get('/v1/workgroups/patients', { params })
}

export function getWorkgroupApi(id) {
  return http.get('/v1/workgroups/' + id)
}

export function createWorkgroupApi(payload) {
  return http.post('/v1/workgroups', payload)
}

export function updateWorkgroupApi(id, payload) {
  return http.put('/v1/workgroups/' + id, payload)
}

export function deleteWorkgroupApi(id) {
  return http.post('/v1/workgroups/' + id + '/delete')
}

export function getEncounterApi(id) {
  return http.get('/v1/encounters/' + id)
}

export function listEncounterVisitsApi(encounterId) {
  return http.get('/v1/encounters/' + encounterId + '/visits')
}

export function readmitEncounterApi(encounterId, payload) {
  return http.post('/v1/encounters/' + encounterId + '/readmit', payload || {})
}

export function getTimelineApi(id) {
  return http.get('/v1/encounters/' + id + '/timeline')
}

export function listRoundTasksApi(params) {
  return http.get('/v1/rounds/tasks', { params })
}

export function createRoundTaskApi(payload) {
  return http.post('/v1/rounds/tasks', payload)
}

export function cancelRoundTaskApi(id) {
  return http.post('/v1/rounds/tasks/' + id + '/cancel')
}

export function listRoundRecordsApi(encounterId) {
  return http.get('/v1/encounters/' + encounterId + '/rounds')
}

export function submitRoundApi(encounterId, payload) {
  return http.post('/v1/encounters/' + encounterId + '/rounds', payload)
}

export function signRoundApi(id) {
  return http.post('/v1/rounds/' + id + '/sign')
}

export function voidRoundApi(id) {
  return http.post('/v1/rounds/' + id + '/void')
}

export function getRoundPlanApi(encounterId) {
  return http.get('/v1/encounters/' + encounterId + '/round-plan')
}

export function saveRoundPlanApi(encounterId, payload) {
  return http.put('/v1/encounters/' + encounterId + '/round-plan', payload)
}

export function stopRoundPlanApi(encounterId) {
  return http.post('/v1/encounters/' + encounterId + '/round-plan/stop')
}

export function roundTemplatesApi() {
  return http.get('/v1/rounds/templates')
}

export function roundQuickOptionsApi() {
  return http.get('/v1/rounds/quick-options')
}

export function listConsultTasksApi(params) {
  return http.get('/v1/consults/tasks', { params })
}

export function toggleConsultStarApi(id) {
  return http.post('/v1/consults/tasks/' + id + '/star')
}

export function voidConsultTaskApi(id) {
  return http.post('/v1/consults/tasks/' + id + '/void')
}

export function syncConsultApi() {
  return http.post('/v1/consults/sync')
}

export function moveConsultToDiseaseApi(ids) {
  return http.post('/v1/consults/move-to-disease', { ids })
}

export function listConsultRecordsApi(encounterId) {
  return http.get('/v1/encounters/' + encounterId + '/consults')
}

export function pendingConsultTaskApi(encounterId) {
  return http.get('/v1/encounters/' + encounterId + '/consults/pending-task')
}

export function listConsultTasksForEncounterApi(encounterId) {
  return http.get('/v1/encounters/' + encounterId + '/consults/tasks')
}

export function syncEncounterConsultsApi(encounterId) {
  return http.post('/v1/encounters/' + encounterId + '/consults/sync')
}

export function deleteConsultDraftApi(id) {
  return http.post('/v1/consults/' + id + '/delete-draft')
}

export function submitConsultApi(encounterId, payload) {
  return http.post('/v1/encounters/' + encounterId + '/consults', payload)
}

export function signConsultApi(id) {
  return http.post('/v1/consults/' + id + '/sign')
}

export function voidConsultApi(id) {
  return http.post('/v1/consults/' + id + '/void')
}

export function consultTemplatesApi() {
  return http.get('/v1/consults/templates')
}

export function listPrepareOrdersApi(params) {
  return http.get('/v1/prepare/orders', { params })
}

export function confirmPrepareOrdersApi(ids) {
  return http.post('/v1/prepare/orders/confirm', { ids })
}

export function createPrepareWorkOrderApi(ids) {
  return http.post('/v1/prepare/work-orders', { ids })
}

export function listPrepareWorkOrdersApi(params) {
  return http.get('/v1/prepare/work-orders', { params })
}

export function getPrepareWorkOrderApi(id) {
  return http.get('/v1/prepare/work-orders/' + id)
}

export function confirmPrepareWorkOrderApi(id) {
  return http.post('/v1/prepare/work-orders/' + id + '/confirm')
}

export function markPrepareExceptionApi(itemId, note) {
  return http.post('/v1/prepare/work-order-items/' + itemId + '/exception', { note })
}

export function listDeliveryOrdersApi(params) {
  return http.get('/v1/delivery/orders', { params })
}

export function confirmDeliveryOrdersApi(ids) {
  return http.post('/v1/delivery/orders/confirm', { ids })
}

export function createDeliveryWorkOrderApi(ids) {
  return http.post('/v1/delivery/work-orders', { ids })
}

export function listDeliveryWorkOrdersApi(params) {
  return http.get('/v1/delivery/work-orders', { params })
}

export function getDeliveryWorkOrderApi(id) {
  return http.get('/v1/delivery/work-orders/' + id)
}

export function confirmDeliveryWorkOrderApi(id) {
  return http.post('/v1/delivery/work-orders/' + id + '/confirm')
}

export function markDeliveryExceptionApi(itemId, note) {
  return http.post('/v1/delivery/work-order-items/' + itemId + '/exception', { note })
}

export function listEduTemplatesApi(params) {
  return http.get('/v1/edu/templates', { params })
}

export function listEduRecordsApi(encounterId) {
  return http.get('/v1/encounters/' + encounterId + '/edu')
}

export function submitEduApi(encounterId, payload) {
  return http.post('/v1/encounters/' + encounterId + '/edu', payload)
}

export function voidEduApi(id) {
  return http.post('/v1/edu/' + id + '/void')
}

export function listLabsApi(encounterId, params) {
  return http.get('/v1/encounters/' + encounterId + '/labs', { params })
}

export function getLabApi(id) {
  return http.get('/v1/labs/' + id)
}

export function getHistoryApi(encounterId) {
  return http.get('/v1/encounters/' + encounterId + '/history')
}

export function syncHistoryApi(encounterId) {
  return http.post('/v1/encounters/' + encounterId + '/history/sync')
}

export function syncLabsApi(encounterId) {
  return http.post('/v1/encounters/' + encounterId + '/labs/sync')
}

export function createLabApi(encounterId, payload) {
  return http.post('/v1/encounters/' + encounterId + '/labs', payload)
}

export function voidLabApi(reportId) {
  return http.post('/v1/labs/' + reportId + '/void')
}

export function starLabItemApi(itemId) {
  return http.post('/v1/lab-items/' + itemId + '/star')
}

export function labCurveApi(encounterId, params) {
  return http.get('/v1/encounters/' + encounterId + '/labs/curve', { params })
}

export function getMonitorApi(encounterId) {
  return http.get('/v1/encounters/' + encounterId + '/monitor')
}

export function getWorkbenchStatsApi(params) {
  return http.get('/v1/workbench/stats', { params })
}

export function listScreenReviewTasksApi(params) {
  return http.get('/v1/screen-review/tasks', { params })
}

export function toggleStarApi(id) {
  return http.post('/v1/encounters/' + id + '/star')
}

export function toggleWorkbenchApi(id) {
  return http.post('/v1/encounters/' + id + '/workbench')
}

export function updateEncounterProfileApi(id, payload) {
  return http.post('/v1/encounters/' + id + '/profile', payload)
}

export function listScalesApi(bizType) {
  return http.get('/v1/scales', { params: { bizType: bizType || 'screening' } })
}

export function getScaleApi(code) {
  return http.get('/v1/scales/' + code)
}

export function listScreeningsApi(encounterId) {
  return http.get('/v1/encounters/' + encounterId + '/screenings')
}

export function submitScreeningApi(encounterId, payload) {
  return http.post('/v1/encounters/' + encounterId + '/screenings', payload)
}

export function signScreeningApi(id) {
  return http.post('/v1/screenings/' + id + '/sign')
}

export function voidScreeningApi(id) {
  return http.post('/v1/screenings/' + id + '/void')
}

export function syncScreeningApi(encounterId) {
  return http.post('/v1/encounters/' + encounterId + '/screenings/sync')
}

export function listAssessmentsApi(encounterId) {
  return http.get('/v1/encounters/' + encounterId + '/assessments')
}

export function submitAssessmentApi(encounterId, payload) {
  return http.post('/v1/encounters/' + encounterId + '/assessments', payload)
}

export function signAssessmentApi(id) {
  return http.post('/v1/assessments/' + id + '/sign')
}

export function voidAssessmentApi(id) {
  return http.post('/v1/assessments/' + id + '/void')
}

export function syncAssessmentApi(encounterId) {
  return http.post('/v1/encounters/' + encounterId + '/assessments/sync')
}

export function listDiagnosisDictApi(params) {
  return http.get('/v1/diagnosis-dict', { params })
}

export function listDiagnosisTemplatesApi() {
  return http.get('/v1/diagnosis-templates')
}

export function listDiagnosisCategoriesApi() {
  return http.get('/v1/diagnosis-dict/categories')
}

export function listDiagnosesApi(encounterId) {
  return http.get('/v1/encounters/' + encounterId + '/diagnoses')
}

export function submitDiagnosisApi(encounterId, payload) {
  return http.post('/v1/encounters/' + encounterId + '/diagnoses', payload)
}

export function signDiagnosisApi(id) {
  return http.post('/v1/diagnoses/' + id + '/sign')
}

export function voidDiagnosisApi(id) {
  return http.post('/v1/diagnoses/' + id + '/void')
}

export function clinicalSnippetsApi(encounterId) {
  return http.get('/v1/encounters/' + encounterId + '/clinical-snippets')
}

export function listProductsApi(params) {
  return http.get('/v1/products', { params })
}

/** 开嘱库存检索：分页 + 仅有库存（§5.4） */
export function searchProductsApi(params) {
  return http.get('/v1/products/search', { params })
}

export function listSettingsApi(encounterId) {
  return http.get('/v1/encounters/' + encounterId + '/settings')
}

export function activeSettingApi(encounterId) {
  return http.get('/v1/encounters/' + encounterId + '/settings/active')
}

export function submitSettingApi(encounterId, payload) {
  return http.post('/v1/encounters/' + encounterId + '/settings', payload)
}

export function stopSettingApi(id) {
  return http.post('/v1/settings/' + id + '/stop')
}

export function voidSettingApi(id) {
  return http.post('/v1/settings/' + id + '/void')
}

export function listTherapyTemplatesApi(params) {
  return http.get('/v1/therapy-templates', { params })
}

export function saveTherapyTemplateApi(payload) {
  return http.post('/v1/therapy-templates', payload)
}

export function listOrdersApi(encounterId, params) {
  return http.get('/v1/encounters/' + encounterId + '/orders', { params })
}

export function getOrderApi(id) {
  return http.get('/v1/orders/' + id)
}

export function submitOrderApi(encounterId, payload) {
  return http.post('/v1/encounters/' + encounterId + '/orders', payload)
}

export function signOrderApi(id) {
  return http.post('/v1/orders/' + id + '/sign')
}

export function voidOrderApi(id) {
  return http.post('/v1/orders/' + id + '/void')
}

export function stopOrderApi(id) {
  return http.post('/v1/orders/' + id + '/stop')
}
