/** 1216 mock-therapy 演示基准日（当日有效筛选） */
export const THERAPY_DEMO_ORDER_DAY = '2026-11-09'

export function isOrderTodayEffective(order, calendarIsoDate) {
  if (!order) return false
  const st = order.status
  if (st !== 'active' && st !== 'submitted') return false
  const ordered = String(order.orderedAt || '').slice(0, 10)
  if (!ordered) return false
  return ordered === THERAPY_DEMO_ORDER_DAY || ordered === calendarIsoDate
}