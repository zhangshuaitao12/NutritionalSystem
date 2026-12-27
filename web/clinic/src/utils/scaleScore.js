export { calcScaleScore, serializeAnswersForSubmit } from '@/utils/scaleScoring'

export function riskTagType(risk) {
  if (risk === 'high') return 'danger'
  if (risk === 'mid') return 'warning'
  return 'success'
}

export function riskLabel(risk) {
  if (risk === 'high') return '高'
  if (risk === 'mid') return '中'
  return '低'
}
