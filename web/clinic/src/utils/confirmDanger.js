/** 对齐 1216 HyWidgets.confirmDanger（基于 Element MessageBox） */
export function confirmDanger(vm, opts) {
  const o = opts || {}
  const action = String(o.action || '确认').trim() || '确认'
  const target = o.target
  const message =
    o.message || (target ? '确定' + action + target + '吗？' : '确定' + action + '吗？')
  const okText = o.okText || '确认' + action
  return vm.$confirm(message, '确认' + action, {
    confirmButtonText: okText,
    cancelButtonText: '取消',
    type: 'warning'
  })
}